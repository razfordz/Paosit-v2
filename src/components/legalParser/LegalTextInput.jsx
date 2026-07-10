import { useState } from "react";
import {
  extractTextFromPdf,
  extractTextFromScannedPdf,
} from "../../utils/pdfTextExtractor";
import OcrTextPanel from "./OcrTextPanel";
import { buildOcrTextVersions } from "../../utils/ocrTextPipeline";
import { checkDocumentQuality } from "../../utils/documentQualityCheck";
import { classifyDocument } from "../../utils/documentClassifier";
import { cleanExtractedText } from "../../utils/textCleaner";
import { normalizeLegalText } from "../../utils/legalTextNormalizer";
import { splitUnifiedArticles } from "../../utils/unifiedArticleSplitter";
import { classifyArticles } from "../../utils/articleClassifier";
import { extractLegalIntents } from "../../utils/legalIntentExtractor/extractor";
import { extractConditionCandidates } from "../../utils/conditionCandidateExtractor/extractor";
import { buildRuleDrafts } from "../../utils/ruleDraftGenerator/draftBuilder";
import { extractDefinitions } from "../../utils/definitionExtractor";
import { extractEligibilityRules } from "../../utils/eligibilityExtractor";
import { filterRightsCandidateArticles } from "../../utils/rightsCandidateFilter";
import {
  MVP_ELIGIBILITY_USERS,
  matchEligibility,
} from "../../utils/eligibilityMatcher.ts";
import { buildJsonLogic } from "../../utils/jsonLogicBuilder";
import { buildLawJson } from "../../utils/lawJsonBuilder";
import { extractRights } from "../../utils/rightsExtractor";
import { extractBenefitDataFromText } from "../../utils/benefitDataExtractor";
import { buildStructuredBenefits } from "../../utils/benefitBuilder";
import { segmentDocumentZones } from "../../utils/documentZoneSegmenter";
import { runOcrBenchmark } from "../../utils/ocrBenchmark";

const PDF_READING_MESSAGE = "กำลังอ่านข้อความจาก PDF...";
const OCR_READING_MESSAGE =
  "ตรวจพบว่า PDF นี้เป็นไฟล์สแกน กำลังใช้ OCR อ่านข้อความ...";
const OCR_EMPTY_MESSAGE =
  "ยังไม่ได้เปิดใช้งาน OCR กรุณาคัดลอกข้อความจาก PDF มาวางก่อน";
const PDF_EXTRACTION_ERROR_MESSAGE =
  "ไม่สามารถอ่านข้อความจาก PDF ได้ กรุณาวางข้อความกฎหมายด้วยตนเอง";
const OCR_READY_BADGE = "OCR พร้อมตรวจสอบ";
const EMPTY_OCR_TEXT_VERSIONS = {
  originalOcrText: "",
  cleanedOcrText: "",
  relevantOcrText: "",
  paragraphScores: [],
  relevantParagraphCount: 0,
  totalParagraphCount: 0,
  usedCleanedFallback: false,
};
const getTextSample = (text) => (text || "").slice(0, 1200);

const formatRuleSummary = (eligibilityRules) => {
  const rule = eligibilityRules[0];

  if (!rule) {
    return "";
  }

  return rule.conditions
    .map((condition) => `${condition.field} ${condition.operator} ${condition.value}`)
    .join("\n");
};

const formatConditionLabel = (condition) => {
  if (condition.field === "age") {
    return `อายุ ${condition.operator} ${condition.value}`;
  }

  if (condition.field === "nationality") {
    return `สัญชาติ ${condition.operator} ${condition.value}`;
  }

  return `${condition.field} ${condition.operator} ${condition.value}`;
};

const buildRuleDisplay = ({
  eligibilityRules,
  jsonLogic,
  matchResults,
  sourceText,
}) => {
  const primaryRule = eligibilityRules[0];
  const name = primaryRule?.entity || "ไม่พบเงื่อนไข";

  return {
    id: `rule-based-${Date.now()}`,
    name,
    title: name,
    entity: primaryRule?.entity || "",
    sourceArticle: primaryRule?.sourceArticle || "",
    sourceText,
    summary: formatRuleSummary(eligibilityRules),
    eligibilityConditions: primaryRule?.conditions || [],
    conditions: (primaryRule?.conditions || []).map(formatConditionLabel),
    missingInformation: [],
    jsonLogic,
    confidence: eligibilityRules.length ? 90 : 20,
    matchResults,
    parsedAt: new Date().toISOString(),
  };
};

function LegalTextInput({
  errorMessage,
  fileName,
  legalText,
  ocrTextVersions = EMPTY_OCR_TEXT_VERSIONS,
  onFileChange,
  onBenefitsExtracted,
  onOcrTextVersionsChange,
  onQualityReport,
  onRuleParsed,
  onTextChange,
  onAnalyze,
}) {
  const canAnalyze = legalText.trim().length > 0;
  const isDevMode = import.meta.env.DEV;
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [extractionError, setExtractionError] = useState("");
  const [extractionStatus, setExtractionStatus] = useState("");
  const [ocrStatusBadge, setOcrStatusBadge] = useState("");
  const [benchmarkFile, setBenchmarkFile] = useState(null);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [benchmarkError, setBenchmarkError] = useState("");
  const [benchmarkSummary, setBenchmarkSummary] = useState(null);
  const [isExtractedTextCollapsed, setIsExtractedTextCollapsed] =
    useState(false);
  const [textSource, setTextSource] = useState("manual");

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0] ?? null;

    onFileChange(file);
    setExtractionError("");
    setExtractionStatus("");
    setOcrStatusBadge("");
    setBenchmarkFile(null);
    setBenchmarkError("");
    setBenchmarkSummary(null);
    setIsExtractedTextCollapsed(false);
    setTextSource("manual");
    onOcrTextVersionsChange?.(EMPTY_OCR_TEXT_VERSIONS);

    if (!file) {
      return;
    }

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return;
    }

    setBenchmarkFile(file);
    setIsExtractingPdf(true);
    setExtractionStatus(PDF_READING_MESSAGE);

    try {
      const rawText = await extractTextFromPdf(file);
      const qualityReport = checkDocumentQuality(rawText, file.name);
      const cleanedText = cleanExtractedText(rawText);
      const { normalizedText } = normalizeLegalText(cleanedText);
      const unifiedArticles = splitUnifiedArticles(normalizedText);
      const classifiedArticles = classifyArticles(unifiedArticles);
      const legalIntentExtractions = extractLegalIntents(classifiedArticles);
      const conditionCandidateExtractions = extractConditionCandidates(
        classifiedArticles,
        { lawName: file.name },
      );
      const ruleDrafts = buildRuleDrafts(conditionCandidateExtractions);
      console.log("========================");
      console.log("DOCUMENT CLASSIFIER INPUT");
      console.log("========================");
      console.log(
        "Using normalizedText after textCleaner + normalizeLegalText",
      );
      console.log(`Normalized Text Characters: ${normalizedText.length}`);
      console.log("Normalized Text Sample:", getTextSample(normalizedText));
      const classification = classifyDocument(normalizedText, classifiedArticles);
      const enrichedQualityReport = {
        ...qualityReport,
        documentType: classification.documentType,
        classificationConfidence: classification.confidence,
        classificationMatchedRules: classification.matchedRules,
        classificationMetrics: classification.metrics,
      };
      onQualityReport?.(enrichedQualityReport);

      if (!enrichedQualityReport.canParse) {
        console.warn(
          "M0 warning: document may not be suitable for parsing",
          enrichedQualityReport,
        );
      }

      console.log("RAW TEXT SAMPLE:", getTextSample(rawText));
      console.log("CLEANED TEXT SAMPLE:", getTextSample(cleanedText));
      console.log("Extracted PDF text:", normalizedText);

      if (enrichedQualityReport.documentType === "law") {
        const definitions = extractDefinitions(classifiedArticles);
        const eligibilityRules = extractEligibilityRules(definitions);
        const jsonLogic = buildJsonLogic(eligibilityRules);
        const { candidateArticles } =
          filterRightsCandidateArticles(classifiedArticles);
        const rights = extractRights(candidateArticles);
        const lawJson = buildLawJson({
          fileName: file.name,
          qualityReport: enrichedQualityReport,
          normalizedText,
          articles: classifiedArticles,
          definitions,
          rights,
          eligibilityRules,
          jsonLogic,
        });
        console.log("Legal Intent Extractions:", legalIntentExtractions);
        console.log(
          "Condition Candidate Extractions:",
          conditionCandidateExtractions,
        );
        console.log("Rule Drafts:", ruleDrafts);
        console.log("========================");
        console.log("LEGAL PARSER PIPELINE");
        console.log("========================");
        console.log("Quality Check");
        console.log("✓");
        console.log("Cleaner");
        console.log("✓");
        console.log("Normalizer");
        console.log("✓");
        console.log("Unified Splitter");
        console.log("✓");
        console.log("Article Classifier");
        console.log("✓");
        console.log("Legal Intent Extraction");
        console.log("✓");
        console.log("Condition Candidate Extraction");
        console.log("✓");
        console.log("Rule Draft Generation");
        console.log("✓");
        console.log("Definition Extractor");
        console.log("✓");
        console.log("Rights Filter");
        console.log("✓");
        console.log("Rights Extractor");
        console.log("✓");
        console.log("Eligibility Extractor");
        console.log("✓");
        console.log("Law JSON Builder");
        console.log("✓");
        console.log("Legacy Pipeline");
        console.log("DISABLED");
        console.log("========================");
        console.log("Law JSON:", lawJson);
        console.log("Generated JSON Logic:", jsonLogic);
        console.log("Eligibility Match Test");
        const matchResults = MVP_ELIGIBILITY_USERS.map((userProfile) =>
          matchEligibility(userProfile, eligibilityRules),
        );
        matchResults.forEach((result) => console.log(result));
        onRuleParsed?.(
          buildRuleDisplay({
            eligibilityRules,
            jsonLogic,
            matchResults,
            sourceText: normalizedText,
          }),
        );
        onBenefitsExtracted?.({
          fileName: file.name,
          structuredBenefits: [],
        });
        console.log(
          "Document zone segmentation:",
          segmentDocumentZones(normalizedText),
        );
      } else if (enrichedQualityReport.documentType === "benefit-reference") {
        const extractedBenefits = extractBenefitDataFromText(normalizedText);
        const structuredBenefits = buildStructuredBenefits(extractedBenefits);
        console.log("Law Ingestion Result:", {
          fileName: file.name,
          structuredBenefits,
        });
        onRuleParsed?.(null);
        onBenefitsExtracted?.({
          fileName: file.name,
          structuredBenefits,
        });
      } else {
        console.warn("Unknown document type, needs manual review");
        onRuleParsed?.(null);
        onBenefitsExtracted?.({
          fileName: file.name,
          structuredBenefits: [],
        });
      }

      if (normalizedText.trim()) {
        setTextSource("pdf");
        setIsExtractedTextCollapsed(true);
        onTextChange(normalizedText);
        return;
      }

      onTextChange("");
      setExtractionStatus(OCR_READING_MESSAGE);

      try {
        const rawOcrText = await extractTextFromScannedPdf(file);
        const nextOcrTextVersions = buildOcrTextVersions(rawOcrText);

        console.log("Extracted OCR text:", rawOcrText);
        console.log(
          "raw OCR character count",
          nextOcrTextVersions.originalOcrText.length,
        );
        console.log(
          "cleaned OCR character count",
          nextOcrTextVersions.cleanedOcrText.length,
        );
        console.log(
          "relevant OCR character count",
          nextOcrTextVersions.relevantOcrText.length,
        );
        console.log(
          "Document zone segmentation:",
          segmentDocumentZones(
            nextOcrTextVersions.cleanedOcrText ||
              nextOcrTextVersions.originalOcrText,
          ),
        );

        if (!rawOcrText.trim()) {
          setExtractionError(OCR_EMPTY_MESSAGE);
          return;
        }

        onOcrTextVersionsChange?.(nextOcrTextVersions);
        setTextSource("pdf");
        setIsExtractedTextCollapsed(true);
        onTextChange(
          nextOcrTextVersions.cleanedOcrText ||
            nextOcrTextVersions.originalOcrText,
        );
        console.log(
          "final textarea character count",
          (
            nextOcrTextVersions.cleanedOcrText ||
            nextOcrTextVersions.originalOcrText
          ).length,
        );
        setOcrStatusBadge(OCR_READY_BADGE);
      } catch {
        setExtractionError(OCR_EMPTY_MESSAGE);
      }
    } catch {
      onTextChange("");
      setExtractionError(PDF_EXTRACTION_ERROR_MESSAGE);
    } finally {
      setIsExtractingPdf(false);
      setExtractionStatus("");
    }
  };

  const handleRunBenchmark = async () => {
    if (!benchmarkFile) {
      return;
    }

    setIsBenchmarking(true);
    setBenchmarkError("");
    setBenchmarkSummary(null);

    try {
      const results = await runOcrBenchmark(benchmarkFile);
      console.table(results);
      setBenchmarkSummary(results[0] ?? null);
    } catch (error) {
      console.error("OCR benchmark failed", error);
      setBenchmarkError("ไม่สามารถทดสอบ OCR ได้ในขณะนี้");
    } finally {
      setIsBenchmarking(false);
    }
  };

  return (
    <section className="rounded-[2rem] border border-white/80 bg-white/60 p-6 shadow-glass backdrop-blur-2xl">
      <div>
        <p className="text-sm font-semibold text-cyan-700">Upload PDF</p>
        <h2 className="mt-2 font-thai text-2xl font-bold leading-tight text-slate-950">
          อัปโหลดเอกสารกฎหมาย
        </h2>
      </div>

      <label className="mt-5 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-cyan-200 bg-cyan-50/45 px-6 text-center transition duration-300 hover:scale-[1.01] hover:bg-cyan-50/75">
        <input
          accept=".pdf,.docx,.txt"
          className="sr-only"
          onChange={handleFileChange}
          type="file"
        />
        <span className="rounded-full border border-cyan-100 bg-white/80 px-4 py-2 text-sm font-semibold text-cyan-700">
          PDF · DOCX · TXT
        </span>
        <p className="mt-4 font-thai text-lg font-semibold text-slate-950">
          ลากไฟล์มาวาง หรือเลือกไฟล์จากเครื่อง
        </p>
        <p className="mt-2 font-thai text-sm leading-6 text-slate-600">
          {isExtractingPdf
            ? extractionStatus || PDF_READING_MESSAGE
            : fileName || "รองรับเอกสารกฎหมายและข้อบัญญัติ"}
        </p>
        <span className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-slate-950 px-5 font-thai text-sm font-semibold text-white shadow-soft">
          เลือกไฟล์
        </span>
      </label>

      {isDevMode && benchmarkFile ? (
        <div className="mt-4 rounded-2xl border border-cyan-100 bg-white/70 p-4 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700">
                Dev OCR Benchmark
              </p>
              <p className="mt-1 font-thai text-sm leading-6 text-slate-500">
                ทดสอบคุณภาพ OCR หลายรูปแบบสำหรับไฟล์ที่เลือก
              </p>
            </div>
            <button
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-cyan-200 bg-white px-4 text-sm font-semibold text-cyan-700 shadow-soft transition duration-300 hover:scale-[1.02] hover:border-cyan-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              disabled={isBenchmarking || isExtractingPdf}
              onClick={handleRunBenchmark}
              type="button"
            >
              Run OCR Benchmark
            </button>
          </div>

          {isBenchmarking ? (
            <p className="mt-3 font-thai text-sm font-semibold text-cyan-700">
              กำลังทดสอบ OCR หลายรูปแบบ...
            </p>
          ) : null}

          {benchmarkSummary ? (
            <div className="mt-4 grid gap-3 rounded-2xl border border-cyan-50 bg-cyan-50/45 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-semibold text-slate-500">Best Variant</p>
                <p className="mt-1 font-semibold text-slate-950">
                  {benchmarkSummary.variantName}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-500">Quality Score</p>
                <p className="mt-1 font-semibold text-slate-950">
                  {benchmarkSummary.qualityScore}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-500">Character Count</p>
                <p className="mt-1 font-semibold text-slate-950">
                  {benchmarkSummary.characterCount.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-500">Keyword Hits</p>
                <p className="mt-1 font-semibold text-slate-950">
                  {benchmarkSummary.keywordHits}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-500">
                  Suspicious Tokens
                </p>
                <p className="mt-1 font-semibold text-slate-950">
                  {benchmarkSummary.suspiciousTokenCount}
                </p>
              </div>
            </div>
          ) : null}

          {benchmarkError ? (
            <p className="mt-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 font-thai text-sm font-semibold text-rose-700">
              {benchmarkError}
            </p>
          ) : null}
        </div>
      ) : null}

      {extractionError ? (
        <p className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 font-thai text-sm font-semibold text-rose-700">
          {extractionError}
        </p>
      ) : null}

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-cyan-100" />
        <span className="text-xs font-semibold uppercase text-slate-400">OR</span>
        <span className="h-px flex-1 bg-cyan-100" />
      </div>

      <div>
        <p className="text-sm font-semibold text-cyan-700">
          Extracted Legal Text
        </p>
        <p className="mt-1 font-thai text-sm leading-6 text-slate-500">
          ข้อความกฎหมายที่ระบบถอดและทำความสะอาดแล้ว
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
            Source: {textSource === "pdf" ? "Uploaded PDF" : "Manual Input"}
          </span>
          <span className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
            Status: {textSource === "pdf" ? "Cleaned Text" : "Editable Text"}
          </span>
          <span className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
            Characters: {legalText.length.toLocaleString()}
          </span>
        </div>
        {legalText ? (
          <button
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full border border-cyan-200 bg-white px-4 font-thai text-sm font-semibold text-cyan-700 shadow-soft transition duration-300 hover:scale-[1.02]"
            onClick={() =>
              setIsExtractedTextCollapsed((currentValue) => !currentValue)
            }
            type="button"
          >
            {isExtractedTextCollapsed ? "ดูข้อความที่ถอดได้" : "ซ่อนข้อความ"}
          </button>
        ) : (
          <p className="mt-4 rounded-2xl border border-cyan-100 bg-cyan-50/60 px-4 py-3 font-thai text-sm font-semibold text-slate-600">
            ยังไม่มีข้อความที่ถอดจากเอกสาร
          </p>
        )}
        {!isExtractedTextCollapsed ? (
          <textarea
          className="mt-3 min-h-56 w-full resize-none rounded-2xl border border-cyan-100 bg-white/85 p-4 font-thai text-base leading-8 text-slate-800 outline-none transition duration-300 placeholder:text-slate-400 focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
          onChange={(event) => {
            setOcrStatusBadge("");
            setTextSource("manual");
            setIsExtractedTextCollapsed(false);
            onOcrTextVersionsChange?.(EMPTY_OCR_TEXT_VERSIONS);
            onTextChange(event.target.value);
          }}
          placeholder="วางข้อความข้อบัญญัติหรือกฎหมายที่นี่..."
          value={legalText}
          />
        ) : null}
        {ocrStatusBadge ? (
          <span className="mt-3 inline-flex w-fit rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 font-thai text-xs font-semibold text-emerald-700">
            {ocrStatusBadge}
          </span>
        ) : null}
        <p className="mt-3 font-thai text-sm leading-6 text-slate-500">
          ข้อความ OCR อาจมีความคลาดเคลื่อน เจ้าหน้าที่ควรตรวจสอบก่อนวิเคราะห์
        </p>
        <p className="mt-1 font-thai text-sm leading-6 text-slate-500">
          จำนวนตัวอักษร: {legalText.length}
        </p>
        <OcrTextPanel ocrTextVersions={ocrTextVersions} />
      </div>

      <button
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-cyan-600 px-6 font-thai text-button text-white shadow-soft transition duration-300 hover:scale-[1.02] hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
        disabled={!canAnalyze}
        onClick={onAnalyze}
        type="button"
      >
        วิเคราะห์ด้วย AI
      </button>

      {errorMessage ? (
        <p className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 font-thai text-sm font-semibold text-rose-700">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}

export default LegalTextInput;
