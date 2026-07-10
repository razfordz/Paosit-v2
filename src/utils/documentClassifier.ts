export interface DocumentClassificationResult {
  documentType: "law" | "benefit-reference" | "unknown";
  confidence: number;
  matchedRules: string[];
  metrics: {
    articleCount: number;
    detectedArticleNumbers: string[];
    definitionCount: number;
    lawKeywordCount: number;
    benefitHeadingCount: number;
    benefitCategoryCount: number;
  };
}

interface DocumentArticleMetricInput {
  articleNumber?: string;
}

const DEFINITION_PATTERN = /หมายความว่า/gu;

const LAW_KEYWORDS = [
  "พระราชบัญญัติ",
  "พระบรมราชโองการ",
  "ราชกิจจานุเบกษา",
  "โดยที่เป็นการสมควร",
  "ให้ไว้ ณ วันที่",
];

const BENEFIT_HEADINGS = [
  "เบี้ยยังชีพ",
  "บัตรทอง",
  "เงินอุดหนุน",
  "เบี้ยความพิการ",
  "บัตรสวัสดิการแห่งรัฐ",
  "ประกันสังคม",
  "ผู้ป่วยเอดส์",
];

const BENEFIT_CATEGORIES = [
  "เบี้ยยังชีพผู้สูงอายุ",
  "บัตรทอง",
  "หลักประกันสุขภาพ",
  "การตรวจสุขภาพ",
  "การช่วยเหลือผู้ประสบภัยพิบัติ",
  "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด",
  "เบี้ยความพิการ",
  "ประกันสังคม",
  "บัตรสวัสดิการแห่งรัฐ",
  "ผู้ป่วยเอดส์",
  "คนไร้ที่พึ่ง",
  "คนไร้บ้าน",
  "ผู้มีรายได้น้อย",
  "สวัสดิการ",
];

const countPatternMatches = (text: string, pattern: RegExp) =>
  Array.from((text || "").matchAll(pattern)).length;

const countIncludedTerms = (text: string, terms: readonly string[]) =>
  terms.filter((term) => text.includes(term)).length;

const buildMetrics = (
  text: string,
  articles: readonly DocumentArticleMetricInput[],
): DocumentClassificationResult["metrics"] => ({
  articleCount: articles.length,
  detectedArticleNumbers: articles
    .map((article) => article.articleNumber || "")
    .filter(Boolean),
  definitionCount: countPatternMatches(text, DEFINITION_PATTERN),
  lawKeywordCount: countIncludedTerms(text, LAW_KEYWORDS),
  benefitHeadingCount: countIncludedTerms(text, BENEFIT_HEADINGS),
  benefitCategoryCount: countIncludedTerms(text, BENEFIT_CATEGORIES),
});

const printClassifierReport = (result: DocumentClassificationResult) => {
  console.log("========================");
  console.log("DOCUMENT CLASSIFIER");
  console.log("========================");
  console.log(`Article Count: ${result.metrics.articleCount}`);
  console.log(
    `Detected Article Numbers: ${
      result.metrics.detectedArticleNumbers.join(", ") || "None"
    }`,
  );
  console.log(`Definition Count: ${result.metrics.definitionCount}`);
  console.log(`Law Keywords: ${result.metrics.lawKeywordCount}`);
  console.log(`Benefit Headings: ${result.metrics.benefitHeadingCount}`);
  console.log(`Benefit Categories: ${result.metrics.benefitCategoryCount}`);
  console.log(`Matched Rules: ${result.matchedRules.join(", ") || "None"}`);
  console.log(`Document Type: ${result.documentType}`);
  console.log(`Confidence: ${result.confidence}`);
  console.log("========================");
};

export function classifyDocument(
  normalizedText?: string | null,
  articles: readonly DocumentArticleMetricInput[] = [],
): DocumentClassificationResult {
  const text = normalizedText || "";
  const metrics = buildMetrics(text, articles);
  let result: DocumentClassificationResult;

  if (metrics.articleCount >= 5 && metrics.lawKeywordCount >= 2) {
    result = {
      documentType: "law",
      confidence: 95,
      matchedRules: [
        `Detected ${metrics.articleCount} articles`,
        metrics.definitionCount
          ? "Detected legal definitions"
          : "Detected continuous legal article structure",
        "Detected law preamble",
      ],
      metrics,
    };
  } else if (metrics.articleCount < 5 && metrics.benefitCategoryCount >= 3) {
    result = {
      documentType: "benefit-reference",
      confidence: 90,
      matchedRules: [
        "Detected multiple benefit categories",
        "No continuous legal article structure",
      ],
      metrics,
    };
  } else {
    result = {
      documentType: "unknown",
      confidence: 50,
      matchedRules: ["Insufficient structure for law or benefit-reference"],
      metrics,
    };
  }

  printClassifierReport(result);

  return result;
}
