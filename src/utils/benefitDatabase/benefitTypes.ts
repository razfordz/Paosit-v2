export type BenefitStatus = "DRAFT" | "READY_FOR_MATCHING" | "NEEDS_REVIEW";

export interface LawLinkedBenefitInput {
  benefitId: string;
  title: string;
  category: string;
  description: string;
  sourceLaw: string | null;
  sourceArticles: string[];
  linkedApprovedRuleIds: string[];
  agency: string | null;
  status?: BenefitStatus;
  evidence: string[];
}

export interface LawLinkedBenefit {
  benefitId: string;
  title: string;
  category: string;
  description: string;
  sourceLaw: string | null;
  sourceArticles: string[];
  linkedApprovedRuleIds: string[];
  agency: string | null;
  status: BenefitStatus;
  evidence: string[];
}

export interface BenefitDatabaseResult {
  benefits: LawLinkedBenefit[];
}
