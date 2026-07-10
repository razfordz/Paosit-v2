import type { ApprovedRule } from "../approvedRuleRepository/approvedRuleTypes";
import type { LawLinkedBenefit } from "../benefitDatabase/benefitTypes";
import type { DraftCondition } from "../ruleDraftGenerator/ruleTypes";

export type MatchStatus =
  | "ELIGIBLE"
  | "NOT_ELIGIBLE"
  | "NEEDS_MANUAL_REVIEW"
  | "MISSING_PROFILE_DATA";

export interface MockCitizenProfile {
  citizenId: string;
  name: string;
  age: number | null;
  nationality: string | null;
  disabilityStatus: boolean | null;
  houseRegistration: boolean | null;
  incomeLevel: string | null;
  employmentStatus: string | null;
  hasChildren: boolean | null;
  childCount: number | null;
  district: string | null;
}

export interface ConditionMatchDetail {
  field: string;
  operator: DraftCondition["operator"];
  expectedValue: DraftCondition["value"];
  actualValue: unknown;
  evidence: string;
  sourceRuleId: string;
  sourceArticle: string;
}

export interface CitizenBenefitMatchResult {
  benefitId: string;
  citizenId: string;
  status: MatchStatus;
  matchedConditions: ConditionMatchDetail[];
  failedConditions: ConditionMatchDetail[];
  reviewReasons: string[];
  evidence: string[];
}

export interface RunMockCitizenMatchingInput {
  citizens: readonly MockCitizenProfile[];
  benefits: readonly LawLinkedBenefit[];
  approvedRules: readonly ApprovedRule[];
}

export interface MatchingEngineResult {
  results: CitizenBenefitMatchResult[];
}
