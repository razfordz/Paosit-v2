import type {
  ArticleConditionCandidateResult,
  ConditionCandidate,
} from "../conditionCandidateExtractor/conditionTypes";
import { printRuleDraftReport } from "./diagnostics";
import type {
  ArticleRuleDraftResult,
  DraftCondition,
  RuleDraft,
  RuleDraftType,
} from "./ruleTypes";
import {
  APPLICATION_PROCESS_CANDIDATE_TYPES,
  ELIGIBILITY_CANDIDATE_TYPES,
  ONLY_REFERENCE_CANDIDATE_TYPES,
  hasMissingValue,
  requiresManualAssessment,
} from "./validation";
import { registerRuleDraftsForReview } from "./review";

const CANDIDATE_GROUPS: Array<{
  ruleDraftType: RuleDraftType;
  candidateTypes: Set<string>;
}> = [
  {
    ruleDraftType: "ELIGIBILITY_RULE_DRAFT",
    candidateTypes: ELIGIBILITY_CANDIDATE_TYPES,
  },
  {
    ruleDraftType: "APPLICATION_PROCESS_RULE_DRAFT",
    candidateTypes: APPLICATION_PROCESS_CANDIDATE_TYPES,
  },
  {
    ruleDraftType: "DOCUMENT_REQUIREMENT_RULE_DRAFT",
    candidateTypes: new Set(["DOCUMENT_REQUIREMENT"]),
  },
  {
    ruleDraftType: "PAYMENT_RULE_DRAFT",
    candidateTypes: new Set(["PAYMENT_REFERENCE"]),
  },
  {
    ruleDraftType: "FUNDING_RULE_DRAFT",
    candidateTypes: new Set(["FUND_REFERENCE"]),
  },
  {
    ruleDraftType: "AUTHORITY_REFERENCE_RULE_DRAFT",
    candidateTypes: new Set(["AUTHORITY_REFERENCE"]),
  },
  {
    ruleDraftType: "LEGAL_REFERENCE_RULE_DRAFT",
    candidateTypes: new Set(["LEGAL_REFERENCE"]),
  },
];

const slugify = (value: string) =>
  (value || "unknown")
    .toLocaleLowerCase("th-TH")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const draftTypeSlug = (ruleDraftType: RuleDraftType) =>
  ruleDraftType.toLowerCase().replace(/_/g, "-");

const buildDraftId = ({
  law,
  article,
  ruleDraftType,
  index,
}: {
  law: string;
  article: string;
  ruleDraftType: RuleDraftType;
  index: number;
}) =>
  [
    "draft",
    slugify(law).slice(0, 48) || "law",
    slugify(article) || "article",
    draftTypeSlug(ruleDraftType),
    String(index + 1).padStart(3, "0"),
  ].join("-");

const toDraftCondition = (candidate: ConditionCandidate): DraftCondition => ({
  field: candidate.field,
  operator: candidate.operator,
  value: candidate.value,
  unit: candidate.unit,
  sourceCandidateType: candidate.candidateType,
  evidence: candidate.evidence,
  sourceArticle: candidate.sourceArticle,
  sourceLaw: candidate.sourceLaw,
  matchedPattern: candidate.matchedPattern,
});

const uniqueValues = (values: string[]) =>
  Array.from(new Set(values.filter(Boolean)));

const getReviewReasons = (candidates: readonly ConditionCandidate[]) => {
  const candidateReasons = candidates.flatMap((candidate) => [
    candidate.reviewReason || "",
    candidate.reviewRequired ? "Source candidate requires manual review" : "",
    hasMissingValue(candidate) ? "Candidate value is missing or unknown" : "",
  ]);

  return uniqueValues([
    "Draft rule requires legal verification before use",
    ...candidateReasons,
  ]);
};

const calculateDraftConfidence = (candidates: readonly ConditionCandidate[]) => {
  if (!candidates.length) {
    return {
      confidence: 0,
      confidenceReason: "No source candidates available",
    };
  }

  const averageConfidence =
    candidates.reduce((total, candidate) => total + candidate.confidence, 0) /
    candidates.length;
  let confidence = averageConfidence;
  const caps: string[] = [];

  if (candidates.some((candidate) => candidate.reviewRequired)) {
    confidence = Math.min(confidence, 0.75);
    caps.push("manual review is required");
  }

  if (candidates.some((candidate) => candidate.value === null)) {
    confidence = Math.min(confidence, 0.65);
    caps.push("one or more values are missing");
  }

  if (candidates.some((candidate) => candidate.candidateType === "UNKNOWN")) {
    confidence = Math.min(confidence, 0.5);
    caps.push("unknown candidate is present");
  }

  if (
    candidates.every((candidate) =>
      ONLY_REFERENCE_CANDIDATE_TYPES.has(candidate.candidateType),
    )
  ) {
    confidence = Math.min(confidence, 0.6);
    caps.push("draft is based only on references");
  }

  return {
    confidence: Number(confidence.toFixed(2)),
    confidenceReason: caps.length
      ? `Average source candidate confidence capped because ${caps.join(", ")}`
      : "Average source candidate confidence",
  };
};

const buildRuleDraft = ({
  law,
  article,
  candidates,
  ruleDraftType,
  index,
}: {
  law: string;
  article: string;
  candidates: ConditionCandidate[];
  ruleDraftType: RuleDraftType;
  index: number;
}): RuleDraft => {
  const confidence = calculateDraftConfidence(candidates);

  return {
    draftId: buildDraftId({ law, article, ruleDraftType, index }),
    ruleDraftType,
    status: "DRAFT",
    requiresHumanReview: true,
    reviewStatus: "PENDING",
    reviewer: null,
    reviewedAt: null,
    reviewComment: null,
    approvalLocked: false,
    reviewReasons: getReviewReasons(candidates),
    conditions: candidates.map(toDraftCondition),
    derivedFrom: {
      law,
      article,
      evidence: uniqueValues(candidates.map((candidate) => candidate.evidence)),
    },
    confidence: confidence.confidence,
    confidenceReason: confidence.confidenceReason,
  };
};

const buildArticleRuleDrafts = (
  result: ArticleConditionCandidateResult,
): ArticleRuleDraftResult => {
  const ruleDrafts: RuleDraft[] = [];

  CANDIDATE_GROUPS.forEach((group) => {
    const candidates = result.conditionCandidates.filter((candidate) =>
      group.candidateTypes.has(candidate.candidateType),
    );

    if (!candidates.length) {
      return;
    }

    ruleDrafts.push(
      buildRuleDraft({
        law: result.law,
        article: result.article,
        candidates,
        ruleDraftType: group.ruleDraftType,
        index: ruleDrafts.length,
      }),
    );
  });

  const manualAssessmentCandidates = result.conditionCandidates.filter(
    requiresManualAssessment,
  );

  if (manualAssessmentCandidates.length) {
    ruleDrafts.push(
      buildRuleDraft({
        law: result.law,
        article: result.article,
        candidates: manualAssessmentCandidates,
        ruleDraftType: "MANUAL_ASSESSMENT_RULE_DRAFT",
        index: ruleDrafts.length,
      }),
    );
  }

  return {
    law: result.law,
    article: result.article,
    ruleDrafts,
  };
};

export function buildRuleDrafts(
  conditionResults: readonly ArticleConditionCandidateResult[],
): ArticleRuleDraftResult[] {
  const results = conditionResults.map(buildArticleRuleDrafts);

  registerRuleDraftsForReview(results);
  printRuleDraftReport(results);

  return results;
}
