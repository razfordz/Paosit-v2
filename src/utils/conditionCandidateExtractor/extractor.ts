import { printConditionCandidateReport } from "./diagnostics";
import {
  AGE_PATTERN,
  APPLICATION_CONTEXT_PATTERN,
  CHILD_COUNT_PATTERNS,
  GENERIC_CONDITION_PATTERNS,
  NUMBER_PATTERN,
  TIME_REQUIREMENT_PATTERNS,
} from "./conditionPatterns";
import type {
  ArticleConditionCandidateResult,
  CandidateOperator,
  ConditionCandidate,
  ConditionPattern,
} from "./conditionTypes";

interface ArticleInput {
  articleNumber?: string;
  articleLabel?: string;
  content?: string;
  [key: string]: unknown;
}

interface ExtractConditionCandidateOptions {
  lawName?: string;
}

const THAI_DIGIT_MAP: Record<string, string> = {
  "๐": "0",
  "๑": "1",
  "๒": "2",
  "๓": "3",
  "๔": "4",
  "๕": "5",
  "๖": "6",
  "๗": "7",
  "๘": "8",
  "๙": "9",
};

const THAI_NUMBER_WORDS: Record<string, number> = {
  หกสิบ: 60,
  เจ็ดสิบ: 70,
  แปดสิบ: 80,
  เก้าสิบ: 90,
  สามสิบ: 30,
  เจ็ด: 7,
  สิบห้า: 15,
};

const compactWhitespace = (value: string) =>
  (value || "").replace(/\s+/g, " ").trim();

const normalizeThaiDigits = (value: string) =>
  (value || "").replace(/[๐-๙]/g, (digit) => THAI_DIGIT_MAP[digit] || digit);

const parseSimpleThaiNumber = (value: string) => {
  const normalized = normalizeThaiDigits(value || "");
  const digitMatch = normalized.match(/[0-9]+/u);

  if (digitMatch) {
    return Number.parseInt(digitMatch[0], 10);
  }

  const word = Object.keys(THAI_NUMBER_WORDS).find((thaiNumber) =>
    normalized.includes(thaiNumber),
  );

  return word ? THAI_NUMBER_WORDS[word] : null;
};

const getArticleLabel = (article: ArticleInput) =>
  article.articleLabel || article.articleNumber || "unknown";

const getSourceArticle = (article: ArticleInput) =>
  article.articleNumber || article.articleLabel || "unknown";

const isPureTitleArticle = (article: ArticleInput) => {
  const content = article.content || "";

  return (
    (article.articleNumber === "๑" || article.articleNumber === "1") &&
    content.includes("เรียกว่า") &&
    !content.includes("หมายความว่า")
  );
};

const buildCandidate = ({
  article,
  lawName,
  evidence,
  candidate,
}: {
  article: ArticleInput;
  lawName: string;
  evidence: string;
  candidate: Omit<ConditionCandidate, "evidence" | "sourceArticle" | "sourceLaw">;
}): ConditionCandidate | null => {
  const normalizedEvidence = compactWhitespace(evidence);

  if (!normalizedEvidence) {
    return null;
  }

  return {
    ...candidate,
    evidence: normalizedEvidence,
    sourceArticle: getSourceArticle(article),
    sourceLaw: lawName,
  };
};

const extractGenericCandidates = (
  article: ArticleInput,
  lawName: string,
): ConditionCandidate[] => {
  const content = article.content || "";

  return GENERIC_CONDITION_PATTERNS.flatMap((conditionPattern) => {
    if (
      conditionPattern.candidateType === "DISABILITY_STATUS" &&
      isPureTitleArticle(article)
    ) {
      return [];
    }

    return conditionPattern.patterns.flatMap((pattern) =>
      Array.from(content.matchAll(pattern), (match) =>
        buildCandidate({
          article,
          lawName,
          evidence: match[0],
          candidate: {
            candidateType: conditionPattern.candidateType,
            field: conditionPattern.field,
            operator: conditionPattern.operator,
            value: conditionPattern.value,
            unit: conditionPattern.unit,
            confidence: conditionPattern.confidence,
            reviewRequired: Boolean(conditionPattern.reviewRequired),
            reviewReason: conditionPattern.reviewReason,
            matchedPattern: conditionPattern.matchedPattern,
            referencedArticle:
              conditionPattern.candidateType === "LEGAL_REFERENCE"
                ? match[0].match(/มาตรา\s*([0-9๐-๙]+(?:\/[0-9๐-๙]+)?)/u)?.[1]
                : undefined,
          },
        }),
      ).filter((candidate): candidate is ConditionCandidate => Boolean(candidate)),
    );
  });
};

const detectAgeOperator = (evidence: string): {
  operator: CandidateOperator;
  reviewRequired: boolean;
  reviewReason?: string;
} => {
  if (evidence.includes("ไม่เกิน")) {
    return { operator: "<=", reviewRequired: false };
  }

  if (evidence.includes("เกิน")) {
    return { operator: ">", reviewRequired: false };
  }

  if (
    evidence.includes("ขึ้นไป") ||
    evidence.includes("ตั้งแต่") ||
    evidence.includes("ไม่น้อยกว่า")
  ) {
    return { operator: ">=", reviewRequired: false };
  }

  return {
    operator: "UNKNOWN",
    reviewRequired: true,
    reviewReason: "Age operator is not explicit",
  };
};

const extractAgeCandidates = (
  article: ArticleInput,
  lawName: string,
): ConditionCandidate[] => {
  const content = article.content || "";

  return Array.from(content.matchAll(AGE_PATTERN), (match) => {
    const evidence = match[0];
    const numberText = evidence.match(NUMBER_PATTERN)?.[0] || "";
    const value = parseSimpleThaiNumber(numberText);
    const operatorResult = detectAgeOperator(evidence);

    return buildCandidate({
      article,
      lawName,
      evidence,
      candidate: {
        candidateType: "AGE",
        field: "age",
        operator: operatorResult.operator,
        value,
        unit: "years",
        confidence: value ? 0.95 : 0.65,
        reviewRequired: operatorResult.reviewRequired || value === null,
        reviewReason:
          operatorResult.reviewReason ||
          (value === null ? "Age value is not explicit" : undefined),
        matchedPattern: "AGE_GTE_THAI_TEXT",
      },
    });
  }).filter((candidate): candidate is ConditionCandidate => Boolean(candidate));
};

const extractChildCountCandidates = (
  article: ArticleInput,
  lawName: string,
): ConditionCandidate[] => {
  const content = article.content || "";

  return CHILD_COUNT_PATTERNS.flatMap((pattern) =>
    Array.from(content.matchAll(pattern), (match) => {
      const surroundingText = content.slice(
        Math.max(0, (match.index || 0) - 20),
        Math.min(content.length, (match.index || 0) + match[0].length + 40),
      );
      const value = parseSimpleThaiNumber(surroundingText);

      return buildCandidate({
        article,
        lawName,
        evidence: match[0],
        candidate: {
          candidateType: "CHILD_COUNT",
          field: "childCount",
          operator: value === null ? "UNKNOWN" : ">=",
          value,
          confidence: value === null ? 0.65 : 0.8,
          reviewRequired: value === null,
          reviewReason:
            value === null ? "Child count value is not explicit" : undefined,
          matchedPattern: "CHILD_COUNT_REFERENCE",
        },
      });
    }).filter((candidate): candidate is ConditionCandidate => Boolean(candidate)),
  );
};

const detectTimeOperator = (evidence: string): CandidateOperator => {
  if (evidence.includes("ไม่น้อยกว่า")) {
    return ">=";
  }

  if (evidence.includes("ไม่เกิน") || evidence.includes("ภายใน")) {
    return "<=";
  }

  return "REFERENCE";
};

const extractTimeCandidates = (
  article: ArticleInput,
  lawName: string,
): ConditionCandidate[] => {
  const content = article.content || "";

  return TIME_REQUIREMENT_PATTERNS.flatMap((pattern) =>
    Array.from(content.matchAll(pattern), (match) => {
      const evidence = match[0];
      const value = parseSimpleThaiNumber(evidence);
      const baseCandidate = buildCandidate({
        article,
        lawName,
        evidence,
        candidate: {
          candidateType: "TIME_REQUIREMENT",
          field: "timeRequirement",
          operator: detectTimeOperator(evidence),
          value,
          unit: value ? "days" : undefined,
          confidence: value ? 0.9 : 0.7,
          reviewRequired: value === null,
          reviewReason:
            value === null ? "Time value is not explicit" : undefined,
          matchedPattern: "TIME_REQUIREMENT",
        },
      });
      const applicationCandidate =
        APPLICATION_CONTEXT_PATTERN.test(content) && value
          ? buildCandidate({
              article,
              lawName,
              evidence,
              candidate: {
                candidateType: "APPLICATION_DEADLINE",
                field: "applicationDeadline",
                operator: detectTimeOperator(evidence),
                value,
                unit: "days",
                confidence: 0.88,
                reviewRequired: false,
                matchedPattern: "APPLICATION_DEADLINE",
              },
            })
          : null;

      return [baseCandidate, applicationCandidate].filter(
        (candidate): candidate is ConditionCandidate => Boolean(candidate),
      );
    }),
  ).flat();
};

const dedupeCandidates = (candidates: ConditionCandidate[]) => {
  const candidateMap = new Map<string, ConditionCandidate>();

  candidates.forEach((candidate) => {
    const key = [
      candidate.candidateType,
      candidate.field,
      candidate.operator,
      candidate.value,
    ].join("|");
    const existingCandidate = candidateMap.get(key);

    if (
      !existingCandidate ||
      candidate.evidence.length > existingCandidate.evidence.length
    ) {
      candidateMap.set(key, candidate);
    }
  });

  return Array.from(candidateMap.values());
};

const extractArticleCandidates = (
  article: ArticleInput,
  lawName: string,
): ArticleConditionCandidateResult => ({
  article: getArticleLabel(article),
  law: lawName,
  conditionCandidates: dedupeCandidates([
    ...extractAgeCandidates(article, lawName),
    ...extractGenericCandidates(article, lawName),
    ...extractChildCountCandidates(article, lawName),
    ...extractTimeCandidates(article, lawName),
  ]),
});

export function extractConditionCandidates(
  articles: readonly ArticleInput[],
  options: ExtractConditionCandidateOptions = {},
): ArticleConditionCandidateResult[] {
  const lawName = options.lawName || "unknown";
  const results = articles.map((article) => extractArticleCandidates(article, lawName));

  printConditionCandidateReport(results);

  return results;
}
