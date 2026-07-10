import {
  fixThaiEncodingErrorsWithStats,
} from "./thaiEncodingFix";
import {
  removeWatermarkOccurrences,
  removeDuplicatedWatermarkLines,
  removePageNumbers,
} from "./watermarkCleaner";

const PAGE_SEPARATOR_PATTERNS = [
  /^\s*-{3,}\s*$/u,
  /^\s*={3,}\s*$/u,
  /^\s*_{3,}\s*$/u,
  /^\s*หน้า\s*\d+\s*[-–—]\s*$/u,
  /^\s*page\s+\d+\s*$/iu,
];

const SECTION_PATTERNS = {
  title: /(พระราชบัญญัติ|ประกาศ|ระเบียบ|ข้อบัญญัติ|กฎกระทรวง)/u,
  preamble: /(โดยที่|เนื่องจาก|ด้วย|เรียน|อาศัยอำนาจ)/u,
  articles: /มาตรา\s*[0-9๐-๙]+/u,
  definitions: /(บทนิยาม|นิยาม|หมายความว่า)/u,
};

const ARTICLE_PATTERN = /มาตรา\s*[0-9๐-๙]+/gu;

const normalizeLineEndings = (text: string) => (text || "").replace(/\r\n?/g, "\n");

const removeInvisibleControlCharacters = (text: string) =>
  text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "");

const removePageSeparators = (text: string) =>
  text
    .split("\n")
    .filter(
      (line) =>
        !PAGE_SEPARATOR_PATTERNS.some((pattern) => pattern.test(line.trim())),
    )
    .join("\n");

const getNow = () =>
  typeof performance === "undefined" ? Date.now() : performance.now();

const countBlankLines = (text: string) =>
  (text || "").split("\n").filter((line) => !line.trim()).length;

const countLines = (text: string) => (text || "").split("\n").length;

const detectSections = (text: string) => ({
  title: SECTION_PATTERNS.title.test(text),
  preamble: SECTION_PATTERNS.preamble.test(text),
  articles: SECTION_PATTERNS.articles.test(text),
  definitions: SECTION_PATTERNS.definitions.test(text),
});

const detectArticles = (text: string) =>
  Array.from(new Set(Array.from(text.matchAll(ARTICLE_PATTERN), ([match]) => match)));

const formatDetectedSection = (label: string, isDetected: boolean) =>
  `- ${label}: ${isDetected ? "Detected" : "Not detected"}`;

const printPreprocessReport = ({
  rawText,
  cleanedText,
  encodingFixed,
  watermarkRemoved,
  blankLinesRemoved,
  duplicateLinesRemoved,
  executionTimeMs,
}: {
  rawText: string;
  cleanedText: string;
  encodingFixed: number;
  watermarkRemoved: number;
  blankLinesRemoved: number;
  duplicateLinesRemoved: number;
  executionTimeMs: number;
}) => {
  const detectedSections = detectSections(cleanedText);
  const detectedArticles = detectArticles(cleanedText);

  console.log("========================");
  console.log("PDF PREPROCESS REPORT");
  console.log("========================");
  console.log(`Characters Before: ${rawText.length}`);
  console.log(`Characters After: ${cleanedText.length}`);
  console.log("");
  console.log(`Watermark Removed: ${watermarkRemoved}`);
  console.log(`Encoding Fixed: ${encodingFixed}`);
  console.log(`Blank Lines Removed: ${blankLinesRemoved}`);
  console.log(`Duplicate Lines Removed: ${duplicateLinesRemoved}`);
  console.log("");
  console.log("Detected Sections:");
  console.log(formatDetectedSection("Title", detectedSections.title));
  console.log(formatDetectedSection("Preamble", detectedSections.preamble));
  console.log(formatDetectedSection("Articles", detectedSections.articles));
  console.log(formatDetectedSection("Definitions", detectedSections.definitions));
  console.log("");
  console.log("Detected Articles:");
  if (detectedArticles.length) {
    detectedArticles.forEach((article) => console.log(article));
  } else {
    console.log("None");
  }
  console.log("");
  console.log(`Execution Time: ${executionTimeMs.toFixed(2)} ms`);
};

export function normalizeWhitespace(text: string): string {
  return (text || "")
    .split("\n")
    .map((line) => line.replace(/[^\S\r\n]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function cleanExtractedText(rawText: string): string {
  const startedAt = getNow();
  const normalizedLineEndings = normalizeLineEndings(rawText);
  const withoutControlCharacters =
    removeInvisibleControlCharacters(normalizedLineEndings);
  const withoutPageSeparators = removePageSeparators(withoutControlCharacters);
  const withoutPageNumbers = removePageNumbers(withoutPageSeparators);
  const watermarkResult = removeWatermarkOccurrences(withoutPageNumbers);
  const thaiEncodingResult = fixThaiEncodingErrorsWithStats(watermarkResult.text);
  const lineCountBeforeWatermarkCleanup = countLines(thaiEncodingResult.text);
  const withoutWatermarks =
    removeDuplicatedWatermarkLines(thaiEncodingResult.text);
  const lineCountAfterWatermarkCleanup = countLines(withoutWatermarks);
  const duplicateLinesRemoved = Math.max(
    0,
    lineCountBeforeWatermarkCleanup -
      lineCountAfterWatermarkCleanup,
  );
  const blankLinesBefore = countBlankLines(withoutWatermarks);
  const cleanedText = normalizeWhitespace(withoutWatermarks).normalize("NFC");
  const blankLinesAfter = countBlankLines(cleanedText);

  printPreprocessReport({
    rawText: rawText || "",
    cleanedText,
    encodingFixed: thaiEncodingResult.replacementCount,
    watermarkRemoved: watermarkResult.removedCount,
    blankLinesRemoved: Math.max(0, blankLinesBefore - blankLinesAfter),
    duplicateLinesRemoved,
    executionTimeMs: getNow() - startedAt,
  });

  return cleanedText;
}
