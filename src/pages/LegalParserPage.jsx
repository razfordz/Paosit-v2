import { useState } from "react";
import AiReviewSummary from "../components/legalParser/AiReviewSummary";
import DocumentAnalysisCard from "../components/legalParser/DocumentAnalysisCard";
import JsonLogicViewer from "../components/legalParser/JsonLogicViewer";
import LawIngestionResult from "../components/legalParser/LawIngestionResult";
import LegalTextInput from "../components/legalParser/LegalTextInput";
import ParserLoading from "../components/legalParser/ParserLoading";
import RuleSummary from "../components/legalParser/RuleSummary";
import SaveRulePanel from "../components/legalParser/SaveRulePanel";
import PageLayout from "../components/layout/PageLayout";
import { parseLegalText } from "../services/legalParserApi";
import { saveRule } from "../utils/ruleStorage";

const INITIAL_REVIEW_CHECKS = {
  summary: true,
  conditions: true,
  jsonLogic: true,
};

const EMPTY_OCR_TEXT_VERSIONS = {
  originalOcrText: "",
  cleanedOcrText: "",
  relevantOcrText: "",
  paragraphScores: [],
  relevantParagraphCount: 0,
  totalParagraphCount: 0,
  usedCleanedFallback: false,
};

function LegalParserPage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [legalText, setLegalText] = useState("");
  const [ocrTextVersions, setOcrTextVersions] = useState(EMPTY_OCR_TEXT_VERSIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [parsedRule, setParsedRule] = useState(null);
  const [lawIngestionResult, setLawIngestionResult] = useState(null);
  const [qualityReport, setQualityReport] = useState(null);
  const [isApproved, setIsApproved] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [reviewChecks, setReviewChecks] = useState(INITIAL_REVIEW_CHECKS);

  const canApprove =
    Boolean(parsedRule) && Object.values(reviewChecks).every(Boolean) && !isLoading;

  const handleAnalyze = async () => {
    if (!legalText.trim()) {
      setErrorMessage("กรุณาวางข้อความกฎหมายก่อนวิเคราะห์");
      return;
    }

    const sourceText =
      ocrTextVersions.relevantOcrText.trim() ||
      legalText.trim() ||
      `เอกสาร ${selectedFile?.name || "กฎหมายสวัสดิการ"} ระบุหลักเกณฑ์สำหรับผู้มีอายุ 60 ปีขึ้นไป มีภูมิลำเนาในกรุงเทพมหานคร และมีรายได้ต่ำกว่าเกณฑ์`;

    setIsLoading(true);
    setIsApproved(false);
    setErrorMessage("");
    setParsedRule(null);

    try {
      const nextRule = await parseLegalText(sourceText);
      setParsedRule(nextRule);
      setReviewChecks(INITIAL_REVIEW_CHECKS);
    } catch (error) {
      setErrorMessage(error.message || "ไม่สามารถวิเคราะห์กฎหมายได้ในขณะนี้");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReviewChange = (key, value) => {
    setReviewChecks((currentChecks) => ({
      ...currentChecks,
      [key]: value,
    }));
  };

  const handleRuleParsed = (rule) => {
    setParsedRule(rule);
    setReviewChecks(INITIAL_REVIEW_CHECKS);
    setIsApproved(false);
    setErrorMessage("");
  };

  const handleBenefitsExtracted = (result) => {
    setLawIngestionResult(result);
  };

  const handleApprove = () => {
    if (!parsedRule) {
      return;
    }

    saveRule(parsedRule);
    setIsApproved(true);
  };

  return (
    <PageLayout>
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fcff_0%,#eef9ff_48%,#ffffff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(34,211,238,0.20),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(59,130,246,0.13),transparent_30%)]" />
      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-10 sm:px-8 lg:px-12">
        <header className="max-w-4xl">
          <p className="text-badge font-semibold uppercase text-cyan-700">
            AI Legal Parser
          </p>
          <h1 className="mt-4 font-thai text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">
            แปลงกฎหมายเป็นเงื่อนไขอัตโนมัติด้วย AI
          </h1>
          <p className="mt-5 whitespace-pre-line font-thai text-body-copy text-slate-600">
            {`อัปโหลดเอกสารหรือวางข้อความกฎหมาย
AI จะวิเคราะห์และแปลงเป็นเงื่อนไขที่ระบบสามารถใช้จับคู่กับข้อมูลประชาชนได้`}
          </p>
        </header>

        <div className="mt-10 grid flex-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {isLoading ? (
            <ParserLoading />
          ) : (
            <LegalTextInput
              errorMessage={errorMessage}
              fileName={selectedFile?.name}
              legalText={legalText}
              ocrTextVersions={ocrTextVersions}
              onAnalyze={handleAnalyze}
              onBenefitsExtracted={handleBenefitsExtracted}
              onFileChange={setSelectedFile}
              onOcrTextVersionsChange={setOcrTextVersions}
              onQualityReport={setQualityReport}
              onRuleParsed={handleRuleParsed}
              onTextChange={setLegalText}
            />
          )}

          <div className="flex flex-col gap-6">
            <section className="rounded-[2rem] border border-white/80 bg-white/55 p-6 shadow-glass backdrop-blur-2xl">
              <p className="text-sm font-semibold text-cyan-700">AI Results</p>
              <h2 className="mt-2 font-thai text-2xl font-bold leading-tight text-slate-950">
                ผลลัพธ์จากการวิเคราะห์
              </h2>
              <p className="mt-3 font-thai text-sm leading-6 text-slate-600">
                เจ้าหน้าที่ตรวจสอบผลลัพธ์ที่ AI สร้างขึ้นก่อนอนุมัติและบันทึกเป็นกฎสำหรับระบบจับคู่ประชาชน
              </p>
            </section>

            <RuleSummary rule={parsedRule} />

            <DocumentAnalysisCard qualityReport={qualityReport} />

            <LawIngestionResult result={lawIngestionResult} />

            {parsedRule ? (
              <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
                <p className="text-sm font-semibold text-cyan-700">
                  Extracted Conditions
                </p>
                <div className="mt-4 grid gap-3">
                  {parsedRule.conditions.map((condition) => (
                    <p
                      className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 font-thai text-sm font-semibold text-emerald-800"
                      key={condition}
                    >
                      ✓ {condition}
                    </p>
                  ))}
                </div>
              </section>
            ) : null}

            {parsedRule?.missingInformation?.length ? (
              <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
                <p className="text-sm font-semibold text-cyan-700">
                  Missing Information
                </p>
                <div className="mt-4 grid gap-3">
                  {parsedRule.missingInformation.map((item) => (
                    <p
                      className="rounded-2xl border border-cyan-100 bg-cyan-50/60 px-4 py-3 font-thai text-sm font-semibold text-slate-700"
                      key={item}
                    >
                      {item}
                    </p>
                  ))}
                </div>
              </section>
            ) : null}

            <JsonLogicViewer jsonLogic={parsedRule?.jsonLogic} />

            {parsedRule?.confidence ? (
              <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
                <p className="text-sm font-semibold text-cyan-700">AI Confidence</p>
                <p className="mt-2 text-5xl font-bold text-slate-950">
                  {parsedRule.confidence}%
                </p>
              </section>
            ) : null}

            <AiReviewSummary rule={parsedRule} />

            {parsedRule ? (
              <SaveRulePanel
                canApprove={canApprove}
                isApproved={isApproved}
                onApprove={handleApprove}
                onReviewChange={handleReviewChange}
                reviewChecks={reviewChecks}
              />
            ) : null}
          </div>
        </div>
      </main>
    </PageLayout>
  );
}

export default LegalParserPage;
