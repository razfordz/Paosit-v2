export interface DocumentQualityReport {
  fileName: string;
  characterCount: number;
  thaiCharacterCount: number;
  thaiCharacterRatio: number;
  hasLegalAnchors: boolean;
  detectedAnchors: string[];
  documentType?: "law" | "benefit-reference" | "unknown";
  classificationConfidence?: number;
  classificationMatchedRules?: string[];
  classificationMetrics?: {
    articleCount: number;
    detectedArticleNumbers: string[];
    definitionCount: number;
    lawKeywordCount: number;
    benefitHeadingCount: number;
    benefitCategoryCount: number;
  };
  canParse: boolean;
  warnings: string[];
}

const LEGAL_ANCHORS = [
  "มาตรา",
  "พระราชบัญญัติ",
  "ระเบียบ",
  "ประกาศ",
  "ราชกิจจานุเบกษา",
  "สิทธิ",
  "ผู้สูงอายุ",
  "เบี้ยยังชีพ",
  "บัตรทอง",
];

function normalizeTextForDetection(text: string): string {
  return (text || "")
    .normalize("NFC")
    .replace(/([ก-๛])\s+([ก-๛])/g, "$1$2");
}

const countThaiCharacters = (text: string) =>
  Array.from(text.matchAll(/[ก-๛]/gu)).length;

const detectAnchors = (text: string) =>
  LEGAL_ANCHORS.filter((anchor) => text.includes(anchor));

const buildWarnings = ({
  characterCount,
  thaiCharacterRatio,
  hasLegalAnchors,
}: {
  characterCount: number;
  thaiCharacterRatio: number;
  hasLegalAnchors: boolean;
}) => {
  const warnings: string[] = [];

  if (characterCount < 500) {
    warnings.push("TEXT_TOO_SHORT");
  }

  if (thaiCharacterRatio < 0.3) {
    warnings.push("LOW_THAI_RATIO");
  }

  if (!hasLegalAnchors) {
    warnings.push("NO_LEGAL_ANCHORS");
  }

  return warnings;
};

const printQualityReport = (
  report: DocumentQualityReport,
  detectionDetails: {
    detectionText: string;
  },
) => {
  console.log("========================");
  console.log("M0 DOCUMENT QUALITY CHECK");
  console.log("========================");
  console.log(`File: ${report.fileName}`);
  console.log(`Characters: ${report.characterCount}`);
  console.log(`Thai Characters: ${report.thaiCharacterCount}`);
  console.log(`Thai Ratio: ${(report.thaiCharacterRatio * 100).toFixed(2)}%`);
  console.log(`Detected Anchors: ${report.detectedAnchors.join(", ") || "None"}`);
  console.log(`Can Parse: ${report.canParse}`);
  console.log(`Warnings: ${report.warnings.join(", ") || "None"}`);
  console.log(`Detection Text Sample: ${detectionDetails.detectionText.slice(0, 300)}`);
};

export function checkDocumentQuality(
  rawText?: string | null,
  fileName?: string | null,
): DocumentQualityReport {
  const originalText = (rawText || "").trim();
  const detectionText = normalizeTextForDetection(originalText);
  const safeFileName = fileName || "";
  const characterCount = originalText.length;
  const thaiCharacterCount = countThaiCharacters(originalText);
  const thaiCharacterRatio = characterCount
    ? thaiCharacterCount / characterCount
    : 0;
  const detectedAnchors = detectAnchors(detectionText);
  const hasLegalAnchors = detectedAnchors.length > 0;
  const warnings = buildWarnings({
    characterCount,
    thaiCharacterRatio,
    hasLegalAnchors,
  });
  const canParse = warnings.length === 0;
  const report = {
    fileName: safeFileName,
    characterCount,
    thaiCharacterCount,
    thaiCharacterRatio,
    hasLegalAnchors,
    detectedAnchors,
    canParse,
    warnings,
  };

  printQualityReport(report, {
    detectionText,
  });

  return report;
}
