import type { DraftCondition, RuleDraftType } from "../ruleDraftGenerator/ruleTypes";

export interface ApprovedRule {
  ruleId: string;
  sourceDraftId: string;
  law: string;
  article: string;
  ruleType: RuleDraftType;
  conditions: DraftCondition[];
  evidence: string[];
  reviewer: string | null;
  reviewedAt: string | null;
  reviewComment: string | null;
  confidence: number;
}

export interface ApprovedRuleRepositoryResult {
  approvedRules: ApprovedRule[];
}
