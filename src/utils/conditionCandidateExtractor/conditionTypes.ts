export type ConditionCandidateType =
  | "AGE"
  | "NATIONALITY"
  | "HOUSE_REGISTRATION"
  | "DISABILITY_STATUS"
  | "EMPLOYMENT_STATUS"
  | "STUDENT_STATUS"
  | "PREGNANCY_STATUS"
  | "CHILD_COUNT"
  | "INCOME_REFERENCE"
  | "RESIDENCE"
  | "DOCUMENT_REQUIREMENT"
  | "APPLICATION_DEADLINE"
  | "APPLICATION_CHANNEL"
  | "AUTHORITY_REFERENCE"
  | "PAYMENT_REFERENCE"
  | "FUND_REFERENCE"
  | "TIME_REQUIREMENT"
  | "LEGAL_REFERENCE"
  | "UNKNOWN";

export type CandidateOperator =
  | "="
  | ">="
  | ">"
  | "<="
  | "REFERENCE"
  | "REQUIRES"
  | "UNKNOWN";

export interface ConditionCandidate {
  candidateType: ConditionCandidateType;
  field: string;
  operator: CandidateOperator;
  value: string | number | boolean | null;
  unit?: string;
  confidence: number;
  reviewRequired: boolean;
  reviewReason?: string;
  evidence: string;
  sourceArticle: string;
  sourceLaw: string;
  matchedPattern: string;
  referencedArticle?: string;
}

export interface ArticleConditionCandidateResult {
  article: string;
  law: string;
  conditionCandidates: ConditionCandidate[];
}

export interface ConditionPattern {
  candidateType: ConditionCandidateType;
  field: string;
  operator: CandidateOperator;
  value: string | number | boolean | null;
  confidence: number;
  matchedPattern: string;
  patterns: RegExp[];
  unit?: string;
  reviewRequired?: boolean;
  reviewReason?: string;
}
