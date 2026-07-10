import type { ConditionCandidate } from "../conditionCandidateExtractor/conditionTypes";

export type RuleDraftType =
  | "ELIGIBILITY_RULE_DRAFT"
  | "APPLICATION_PROCESS_RULE_DRAFT"
  | "DOCUMENT_REQUIREMENT_RULE_DRAFT"
  | "PAYMENT_RULE_DRAFT"
  | "FUNDING_RULE_DRAFT"
  | "AUTHORITY_REFERENCE_RULE_DRAFT"
  | "LEGAL_REFERENCE_RULE_DRAFT"
  | "MANUAL_ASSESSMENT_RULE_DRAFT"
  | "UNKNOWN_RULE_DRAFT";

export type RuleDraftStatus = "DRAFT" | "APPROVED";

export type ReviewStatus =
  | "PENDING"
  | "APPROVED"
  | "NEEDS_REVISION"
  | "REJECTED";

export interface DraftCondition {
  field: string;
  operator: ConditionCandidate["operator"];
  value: ConditionCandidate["value"];
  unit?: string;
  sourceCandidateType: ConditionCandidate["candidateType"];
  evidence: string;
  sourceArticle: string;
  sourceLaw: string;
  matchedPattern: string;
}

export interface RuleDraft {
  draftId: string;
  ruleDraftType: RuleDraftType;
  status: RuleDraftStatus;
  requiresHumanReview: true;
  reviewStatus: ReviewStatus;
  reviewer: string | null;
  reviewedAt: string | null;
  reviewComment: string | null;
  approvalLocked: boolean;
  reviewReasons: string[];
  conditions: DraftCondition[];
  derivedFrom: {
    law: string;
    article: string;
    evidence: string[];
  };
  confidence: number;
  confidenceReason: string;
}

export interface ArticleRuleDraftResult {
  law: string;
  article: string;
  ruleDrafts: RuleDraft[];
}
