import type { MatchStatus } from "../mockCitizenMatching/matchingTypes";

export type ExplanationStatusType =
  | "ELIGIBLE_EXPLANATION"
  | "NOT_ELIGIBLE_EXPLANATION"
  | "NEEDS_MANUAL_REVIEW_EXPLANATION"
  | "MISSING_DATA_EXPLANATION";

export type ExplanationReasonType =
  | "MATCHED_CONDITION"
  | "FAILED_CONDITION"
  | "MANUAL_REVIEW_REASON"
  | "MISSING_PROFILE_DATA";

export type EvidenceStatus = "HAS_LEGAL_EVIDENCE" | "MISSING_EVIDENCE";

export interface ExplanationReason {
  type: ExplanationReasonType;
  message: string;
  citizenValue: unknown;
  requiredCondition: string | null;
  evidence: string | null;
  sourceLaw: string | null;
  sourceArticle: string | null;
  approvedRuleId: string | null;
}

export interface MatchingExplanation {
  explanationId: string;
  citizenId: string;
  benefitId: string;
  status: ExplanationStatusType;
  originalMatchStatus: MatchStatus;
  headline: string;
  summary: string;
  reasons: ExplanationReason[];
  nextAction: string;
  confidence: number;
  evidenceStatus: EvidenceStatus;
}

export interface ExplainabilityResult {
  explanations: MatchingExplanation[];
}
