export type LegalIntentType =
  | "LEGAL_DEFINITION"
  | "ELIGIBILITY"
  | "RIGHT"
  | "BENEFIT"
  | "OBLIGATION"
  | "PROCEDURE"
  | "AUTHORITY"
  | "FUNDING"
  | "PENALTY"
  | "EXCEPTION"
  | "DOCUMENT_REQUIREMENT"
  | "APPLICATION_PROCESS"
  | "TIME_REQUIREMENT"
  | "MANUAL_REVIEW"
  | "UNKNOWN";

export type ConditionCandidateType =
  | "AGE"
  | "NATIONALITY"
  | "HOUSE_REGISTRATION";

export interface LegalIntent {
  type: LegalIntentType;
  confidence: number;
  matchedKeywords: string[];
  evidence: string[];
}

export interface ConditionCandidate {
  candidateType: ConditionCandidateType;
  operator?: ">=" | "=";
  value?: number | string | boolean;
  confidence: number;
  evidence: string;
}

export interface LegalIntentExtraction {
  article: string;
  articleType?: string;
  intents: LegalIntent[];
  conditionCandidates: ConditionCandidate[];
  reviewRequired: boolean;
  reviewReason: string | null;
}

export interface IntentPattern {
  type: Exclude<LegalIntentType, "UNKNOWN">;
  keywords: string[];
  confidence: number;
}

export interface ManualReviewPattern {
  keyword: string;
  reason: string;
}
