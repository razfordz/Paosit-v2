import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const LOW_CONFIDENCE_THRESHOLD = 0.6;
const HIGH_MISC_THRESHOLD = 10;

const loadJiti = () => {
  try {
    return require("jiti")(__filename);
  } catch {
    const pnpmDir = path.join(rootDir, "node_modules", ".pnpm");
    const jitiPackageDir = fs
      .readdirSync(pnpmDir)
      .find((entry) => entry.startsWith("jiti@"));

    if (!jitiPackageDir) {
      throw new Error("Unable to load jiti. Run npm install before validation.");
    }

    return require(
      path.join(pnpmDir, jitiPackageDir, "node_modules", "jiti"),
    )(__filename);
  }
};

const jiti = loadJiti();
const { cleanExtractedText } = jiti("../src/utils/textCleaner.ts");
const { normalizeLegalText } = jiti("../src/utils/legalTextNormalizer.ts");
const { splitUnifiedArticles } = jiti("../src/utils/unifiedArticleSplitter.ts");
const { classifyArticles } = jiti("../src/utils/articleClassifier.ts");
const { classifyDocument } = jiti("../src/utils/documentClassifier.ts");
const { extractLegalIntents } = jiti("../src/utils/legalIntentExtractor/extractor.ts");
const { extractConditionCandidates } = jiti(
  "../src/utils/conditionCandidateExtractor/extractor.ts",
);
const { buildRuleDrafts } = jiti("../src/utils/ruleDraftGenerator/draftBuilder.ts");

const isPdfPath = (filePath) => filePath.toLowerCase().endsWith(".pdf");

const collectPdfFiles = (inputPath) => {
  const absolutePath = path.resolve(process.cwd(), inputPath);

  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Path not found: ${inputPath}`);
  }

  const stats = fs.statSync(absolutePath);

  if (stats.isFile()) {
    return isPdfPath(absolutePath) ? [absolutePath] : [];
  }

  if (!stats.isDirectory()) {
    return [];
  }

  return fs.readdirSync(absolutePath).flatMap((entry) => {
    const childPath = path.join(absolutePath, entry);
    const childStats = fs.statSync(childPath);

    if (childStats.isDirectory()) {
      return collectPdfFiles(childPath);
    }

    return isPdfPath(childPath) ? [childPath] : [];
  });
};

const extractPdfText = async (filePath) => {
  const data = new Uint8Array(fs.readFileSync(filePath));
  const pdf = await pdfjsLib.getDocument({
    data,
    disableWorker: true,
  }).promise;
  const pageTexts = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const text = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .trim();

    if (text) {
      pageTexts.push(text);
    }
  }

  return pageTexts.join("\n\n").trim();
};

const summarizeClassification = ({ filePath, classifiedArticles, documentType }) => {
  const articleCount = classifiedArticles.length;
  const miscArticles = classifiedArticles.filter(
    (article) => article.articleType === "misc",
  );
  const lowConfidenceArticles = classifiedArticles.filter(
    (article) => article.confidence < LOW_CONFIDENCE_THRESHOLD,
  );
  const miscPercentage = articleCount
    ? Number(((miscArticles.length / articleCount) * 100).toFixed(2))
    : 0;

  return {
    filename: path.basename(filePath),
    filePath,
    documentType,
    articleCount,
    miscCount: miscArticles.length,
    miscPercentage,
    lowConfidenceArticles: lowConfidenceArticles.map((article) => ({
      article: article.articleLabel || article.articleNumber,
      confidence: article.confidence,
      category: article.articleType,
    })),
    miscArticles: miscArticles.map((article) => article.articleLabel || article.articleNumber),
  };
};

const runPipelineForPdf = async (filePath) => {
  const rawText = await extractPdfText(filePath);
  const cleanedText = cleanExtractedText(rawText);
  const { normalizedText } = normalizeLegalText(cleanedText);
  const unifiedArticles = splitUnifiedArticles(normalizedText);
  const classifiedArticles = classifyArticles(unifiedArticles);
  extractLegalIntents(classifiedArticles);
  const conditionCandidateExtractions = extractConditionCandidates(
    classifiedArticles,
    { lawName: path.basename(filePath) },
  );
  buildRuleDrafts(conditionCandidateExtractions);
  const documentClassification = classifyDocument(normalizedText, classifiedArticles);

  return summarizeClassification({
    filePath,
    classifiedArticles,
    documentType: documentClassification.documentType,
  });
};

const printFileSummary = (summary) => {
  console.log("==========================");
  console.log("LEGAL PIPELINE FILE RESULT");
  console.log("==========================");
  console.log(`File: ${summary.filename}`);
  console.log(`Document Type: ${summary.documentType}`);
  console.log(`Article Count: ${summary.articleCount}`);
  console.log(`Misc Count: ${summary.miscCount}`);
  console.log(`Misc Percentage: ${summary.miscPercentage}%`);
  console.log("Low Confidence Articles:");
  if (summary.lowConfidenceArticles.length) {
    summary.lowConfidenceArticles.forEach((article) => {
      console.log(
        `- ${article.article} | ${article.category} | confidence ${article.confidence}`,
      );
    });
  } else {
    console.log("- none");
  }
  console.log("Misc Articles:");
  if (summary.miscArticles.length) {
    summary.miscArticles.forEach((article) => console.log(`- ${article}`));
  } else {
    console.log("- none");
  }
  console.log("==========================");
};

const printOverallSummary = ({ summaries, failures }) => {
  const averageMiscPercentage = summaries.length
    ? Number(
        (
          summaries.reduce((total, summary) => total + summary.miscPercentage, 0) /
          summaries.length
        ).toFixed(2),
      )
    : 0;
  const highMiscFiles = summaries.filter(
    (summary) => summary.miscPercentage > HIGH_MISC_THRESHOLD,
  );

  console.log("==========================");
  console.log("LEGAL PIPELINE VALIDATION SUMMARY");
  console.log("==========================");
  console.log(`Total Files Tested: ${summaries.length + failures.length}`);
  console.log(`Successful Files: ${summaries.length}`);
  console.log(`Failed Files: ${failures.length}`);
  console.log(`Average Misc Percentage: ${averageMiscPercentage}%`);
  console.log("");
  console.log(`Files With Misc > ${HIGH_MISC_THRESHOLD}%:`);
  if (highMiscFiles.length) {
    highMiscFiles.forEach((summary) =>
      console.log(`- ${summary.filename}: ${summary.miscPercentage}%`),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Files That Failed Parsing:");
  if (failures.length) {
    failures.forEach((failure) =>
      console.log(`- ${path.basename(failure.filePath)}: ${failure.error}`),
    );
  } else {
    console.log("- none");
  }
  console.log("==========================");
};

const printUsage = () => {
  console.log("Usage:");
  console.log("  npm run validate:legal-pipeline -- <pdf-file-or-folder> [...]");
  console.log("");
  console.log("Example:");
  console.log("  npm run validate:legal-pipeline -- C:\\Users\\me\\Downloads\\laws");
};

const main = async () => {
  const inputPaths = process.argv.slice(2);

  if (!inputPaths.length) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  const pdfFiles = Array.from(new Set(inputPaths.flatMap(collectPdfFiles)));

  if (!pdfFiles.length) {
    console.log("No PDF files found.");
    process.exitCode = 1;
    return;
  }

  const summaries = [];
  const failures = [];

  for (const filePath of pdfFiles) {
    try {
      console.log("");
      console.log(`Running legal parser pipeline: ${filePath}`);
      const summary = await runPipelineForPdf(filePath);
      summaries.push(summary);
      printFileSummary(summary);
    } catch (error) {
      const failure = {
        filePath,
        error: error?.message || "Unknown parsing error",
      };

      failures.push(failure);
      console.error(`Failed parsing ${filePath}`);
      console.error(failure.error);
    }
  }

  printOverallSummary({ summaries, failures });
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
