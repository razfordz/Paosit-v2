import type { ConditionCandidate } from "../conditionCandidateExtractor/conditionTypes";
import type { RuleDraft, RuleDraftType } from "./ruleTypes";

export const RULE_DRAFT_TYPES: RuleDraftType[] = [
  "ELIGIBILITY_RULE_DRAFT",
  "APPLICATION_PROCESS_RULE_DRAFT",
  "DOCUMENT_REQUIREMENT_RULE_DRAFT",
  "PAYMENT_RULE_DRAFT",
  "FUNDING_RULE_DRAFT",
  "AUTHORITY_REFERENCE_RULE_DRAFT",
  "LEGAL_REFERENCE_RULE_DRAFT",
  "MANUAL_ASSESSMENT_RULE_DRAFT",
  "UNKNOWN_RULE_DRAFT",
];

export const ELIGIBILITY_CANDIDATE_TYPES = new Set([
  "AGE",
  "NATIONALITY",
  "HOUSE_REGISTRATION",
  "DISABILITY_STATUS",
  "EMPLOYMENT_STATUS",
  "STUDENT_STATUS",
  "PREGNANCY_STATUS",
  "CHILD_COUNT",
  "INCOME_REFERENCE",
  "RESIDENCE",
]);

export const APPLICATION_PROCESS_CANDIDATE_TYPES = new Set([
  "APPLICATION_CHANNEL",
  "APPLICATION_DEADLINE",
  "TIME_REQUIREMENT",
]);

export const ONLY_REFERENCE_CANDIDATE_TYPES = new Set([
  "AUTHORITY_REFERENCE",
  "LEGAL_REFERENCE",
  "PAYMENT_REFERENCE",
  "FUND_REFERENCE",
]);

export const hasMissingValue = (candidate: ConditionCandidate) =>
  candidate.value === null || candidate.operator === "UNKNOWN";

export const requiresManualAssessment = (candidate: ConditionCandidate) =>
  candidate.reviewRequired ||
  candidate.candidateType === "INCOME_REFERENCE" ||
  candidate.candidateType === "UNKNOWN";

export const validateRuleDraft = (draft: RuleDraft) => ({
  hasMissingValues: draft.conditions.some((condition) => condition.value === null),
  isDraft: draft.status === "DRAFT",
  requiresHumanReview: draft.requiresHumanReview === true,
});
