import type { DocumentQualityReport } from "./documentQualityCheck";
import type { LegalDefinition } from "./definitionExtractor";
import type { EligibilityRule } from "./eligibilityExtractor";
import type { RuleBasedJsonLogic } from "./jsonLogicBuilder";
import type { LegalRight } from "./rightsExtractor";

export interface BuildLawJsonInput {
  fileName: string;
  qualityReport: DocumentQualityReport;
  normalizedText: string;
  articles: Array<Record<string, unknown>>;
  definitions: LegalDefinition[];
  rights: LegalRight[];
  eligibilityRules: EligibilityRule[];
  jsonLogic: RuleBasedJsonLogic;
}

export interface LawJson {
  id: string;
  fileName: string;
  lawName: string;
  documentType: DocumentQualityReport["documentType"];
  sourceType: string | null;
  definitions: LegalDefinition[];
  rights: LegalRight[];
  eligibilityRules: EligibilityRule[];
  jsonLogic: RuleBasedJsonLogic;
  sourceArticles: string[];
  rawEvidence: string;
  status: "parsed-from-law-pdf";
}

const LAW_NAME_PATTERN = /(พระราชบัญญัติ[\s\S]{0,120}?พ\.?\s*ศ\.?\s*[0-9๐-๙]+)/u;
const ARTICLE_LABEL_PATTERN = /มาตรา\s+[0-9๐-๙]+(?:\/[0-9๐-๙]+)?/u;

const createId = (value: string) =>
  (value || "law-document")
    .toLocaleLowerCase("th-TH")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const detectLawName = (normalizedText: string, fileName: string) => {
  const match = (normalizedText || "").match(LAW_NAME_PATTERN);

  return match?.[1]?.replace(/\s+/g, " ").trim() || fileName;
};

const detectSourceType = (lawName: string) => {
  if (lawName.includes("พระราชบัญญัติ")) {
    return "พระราชบัญญัติ";
  }

  if (lawName.includes("ระเบียบ")) {
    return "ระเบียบ";
  }

  if (lawName.includes("ประกาศ")) {
    return "ประกาศ";
  }

  return null;
};

const getArticleLabel = (article: Record<string, unknown>) => {
  if (typeof article.articleLabel === "string" && article.articleLabel) {
    return article.articleLabel;
  }

  if (typeof article.title === "string" && article.title) {
    return article.title;
  }

  if (typeof article.sourceArticle === "string" && article.sourceArticle) {
    return article.sourceArticle;
  }

  if (typeof article.article === "string" && article.article) {
    return article.article;
  }

  if (typeof article.articleNumber === "string" && article.articleNumber) {
    return `มาตรา ${article.articleNumber}`;
  }

  if (typeof article.content === "string") {
    return article.content.match(ARTICLE_LABEL_PATTERN)?.[0] || "";
  }

  return "";
};

const printLawJsonReport = (lawJson: LawJson) => {
  console.log("========================");
  console.log("LAW JSON BUILDER");
  console.log("========================");
  console.log(`Law Name: ${lawJson.lawName}`);
  console.log(`Document Type: ${lawJson.documentType}`);
  console.log(`Source Type: ${lawJson.sourceType ?? "null"}`);
  console.log(`Definitions: ${lawJson.definitions.length}`);
  console.log(`Rights: ${lawJson.rights.length}`);
  console.log(`Eligibility Rules: ${lawJson.eligibilityRules.length}`);
  console.log(`Articles: ${lawJson.sourceArticles.length}`);
  console.log(`Status: ${lawJson.status}`);
};

export function buildLawJson(input: BuildLawJsonInput): LawJson {
  const lawName = detectLawName(input.normalizedText, input.fileName);
  const lawJson = {
    id: createId(lawName || input.fileName),
    fileName: input.fileName,
    lawName,
    documentType: input.qualityReport.documentType,
    sourceType: detectSourceType(lawName),
    definitions: input.definitions,
    rights: input.rights,
    eligibilityRules: input.eligibilityRules,
    jsonLogic: input.jsonLogic,
    sourceArticles: input.articles.map(getArticleLabel).filter(Boolean),
    rawEvidence: (input.normalizedText || "").slice(0, 1000),
    status: "parsed-from-law-pdf" as const,
  };

  printLawJsonReport(lawJson);

  return lawJson;
}
