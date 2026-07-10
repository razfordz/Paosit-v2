import { printLegalIntentReport } from "./diagnostics";
import {
  AGE_PATTERNS,
  HOUSE_REGISTRATION_PATTERNS,
  INTENT_PATTERNS,
  MANUAL_REVIEW_PATTERNS,
  NATIONALITY_PATTERNS,
} from "./intentPatterns";
import type {
  ConditionCandidate,
  IntentPattern,
  LegalIntent,
  LegalIntentExtraction,
} from "./intentTypes";

interface ClassifiedArticleInput {
  articleNumber?: string;
  articleLabel?: string;
  articleType?: string;
  content?: string;
  [key: string]: unknown;
}

const compactWhitespace = (value: string) =>
  (value || "").replace(/\s+/g, " ").trim();

const getArticleLabel = (article: ClassifiedArticleInput) =>
  article.articleLabel || article.articleNumber || "unknown";

const getEvidenceForKeyword = (content: string, keyword: string) => {
  const index = content.indexOf(keyword);

  if (index === -1) {
    return "";
  }

  const start = Math.max(0, index - 45);
  const end = Math.min(content.length, index + keyword.length + 90);

  return compactWhitespace(content.slice(start, end));
};

const uniqueValues = (values: string[]) =>
  Array.from(new Set(values.filter(Boolean)));

const extractIntentFromPattern = (
  content: string,
  pattern: IntentPattern,
): LegalIntent | null => {
  const matchedKeywords = pattern.keywords.filter((keyword) =>
    content.includes(keyword),
  );

  if (!matchedKeywords.length) {
    return null;
  }

  return {
    type: pattern.type,
    confidence: pattern.confidence,
    matchedKeywords,
    evidence: uniqueValues(
      matchedKeywords.map((keyword) => getEvidenceForKeyword(content, keyword)),
    ),
  };
};

const hasAnyPattern = (content: string, patterns: RegExp[]) =>
  patterns.some((pattern) => pattern.test(content));

const extractConditionCandidates = (content: string): ConditionCandidate[] => {
  const candidates: ConditionCandidate[] = [];

  if (hasAnyPattern(content, AGE_PATTERNS)) {
    candidates.push({
      candidateType: "AGE",
      operator: ">=",
      value: 60,
      confidence: 0.9,
      evidence:
        getEvidenceForKeyword(content, "อายุ") ||
        compactWhitespace(content.slice(0, 140)),
    });
  }

  if (hasAnyPattern(content, NATIONALITY_PATTERNS)) {
    candidates.push({
      candidateType: "NATIONALITY",
      operator: "=",
      value: "TH",
      confidence: 0.9,
      evidence:
        getEvidenceForKeyword(content, "สัญชาติไทย") ||
        getEvidenceForKeyword(content, "สัญชาติ") ||
        compactWhitespace(content.slice(0, 140)),
    });
  }

  if (hasAnyPattern(content, HOUSE_REGISTRATION_PATTERNS)) {
    candidates.push({
      candidateType: "HOUSE_REGISTRATION",
      confidence: 0.8,
      evidence:
        getEvidenceForKeyword(content, "ทะเบียนบ้าน") ||
        getEvidenceForKeyword(content, "ภูมิลำเนา") ||
        compactWhitespace(content.slice(0, 140)),
    });
  }

  return candidates;
};

const detectManualReview = (content: string) => {
  const matchedPattern = MANUAL_REVIEW_PATTERNS.find((pattern) =>
    content.includes(pattern.keyword),
  );

  if (!matchedPattern) {
    return {
      reviewRequired: false,
      reviewReason: null,
    };
  }

  return {
    reviewRequired: true,
    reviewReason: matchedPattern.reason,
  };
};

const extractArticleIntents = (
  article: ClassifiedArticleInput,
): LegalIntentExtraction => {
  const content = article.content || "";
  const intents = INTENT_PATTERNS.map((pattern) =>
    extractIntentFromPattern(content, pattern),
  ).filter((intent): intent is LegalIntent => Boolean(intent));
  const { reviewRequired, reviewReason } = detectManualReview(content);

  if (reviewRequired) {
    intents.push({
      type: "MANUAL_REVIEW",
      confidence: 0.95,
      matchedKeywords: MANUAL_REVIEW_PATTERNS.filter((pattern) =>
        content.includes(pattern.keyword),
      ).map((pattern) => pattern.keyword),
      evidence: uniqueValues(
        MANUAL_REVIEW_PATTERNS.map((pattern) =>
          getEvidenceForKeyword(content, pattern.keyword),
        ),
      ),
    });
  }

  if (!intents.length) {
    intents.push({
      type: "UNKNOWN",
      confidence: 0,
      matchedKeywords: [],
      evidence: [compactWhitespace(content.slice(0, 180))].filter(Boolean),
    });
  }

  return {
    article: getArticleLabel(article),
    articleType: article.articleType,
    intents,
    conditionCandidates: extractConditionCandidates(content),
    reviewRequired,
    reviewReason,
  };
};

export function extractLegalIntents(
  articles: readonly ClassifiedArticleInput[],
): LegalIntentExtraction[] {
  const extractions = articles.map(extractArticleIntents);

  printLegalIntentReport(extractions);

  return extractions;
}
