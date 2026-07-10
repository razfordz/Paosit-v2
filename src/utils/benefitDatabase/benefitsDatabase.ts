import type { ApprovedRule } from "../approvedRuleRepository/approvedRuleTypes";
import type {
  BenefitDatabaseResult,
  BenefitStatus,
  LawLinkedBenefit,
  LawLinkedBenefitInput,
} from "./benefitTypes";
import { printBenefitDatabaseReport } from "./diagnostics";

const toArray = (value: readonly string[] | undefined) =>
  Array.isArray(value) ? [...value] : [];

const hasText = (value: string | null | undefined) =>
  Boolean(value && value.trim());

const hasApprovedRuleLink = (
  benefit: LawLinkedBenefitInput,
  approvedRuleIds: ReadonlySet<string>,
) => {
  if (!benefit.linkedApprovedRuleIds.length) {
    return false;
  }

  if (!approvedRuleIds.size) {
    return benefit.linkedApprovedRuleIds.length > 0;
  }

  return benefit.linkedApprovedRuleIds.some((ruleId) =>
    approvedRuleIds.has(ruleId),
  );
};

const isReadyForMatching = (
  benefit: LawLinkedBenefitInput,
  approvedRuleIds: ReadonlySet<string>,
) =>
  hasApprovedRuleLink(benefit, approvedRuleIds) &&
  benefit.evidence.length > 0 &&
  hasText(benefit.sourceLaw) &&
  benefit.sourceArticles.length > 0;

const resolveBenefitStatus = (
  benefit: LawLinkedBenefitInput,
  approvedRuleIds: ReadonlySet<string>,
): BenefitStatus => {
  if (isReadyForMatching(benefit, approvedRuleIds)) {
    return "READY_FOR_MATCHING";
  }

  return benefit.status === "DRAFT" ? "DRAFT" : "NEEDS_REVIEW";
};

const normalizeBenefit = (
  benefit: LawLinkedBenefitInput,
  approvedRuleIds: ReadonlySet<string>,
): LawLinkedBenefit => {
  const normalizedBenefit: LawLinkedBenefitInput = {
    ...benefit,
    sourceLaw: hasText(benefit.sourceLaw) ? benefit.sourceLaw : null,
    sourceArticles: toArray(benefit.sourceArticles),
    linkedApprovedRuleIds: toArray(benefit.linkedApprovedRuleIds),
    agency: hasText(benefit.agency) ? benefit.agency : null,
    evidence: toArray(benefit.evidence),
  };

  return {
    benefitId: normalizedBenefit.benefitId,
    title: normalizedBenefit.title,
    category: normalizedBenefit.category,
    description: normalizedBenefit.description,
    sourceLaw: normalizedBenefit.sourceLaw,
    sourceArticles: normalizedBenefit.sourceArticles,
    linkedApprovedRuleIds: normalizedBenefit.linkedApprovedRuleIds,
    agency: normalizedBenefit.agency,
    status: resolveBenefitStatus(normalizedBenefit, approvedRuleIds),
    evidence: normalizedBenefit.evidence,
  };
};

export function buildBenefitsDatabase(
  benefits: readonly LawLinkedBenefitInput[],
  approvedRules: readonly ApprovedRule[] = [],
): BenefitDatabaseResult {
  const approvedRuleIds = new Set(approvedRules.map((rule) => rule.ruleId));
  const normalizedBenefits = benefits.map((benefit) =>
    normalizeBenefit(benefit, approvedRuleIds),
  );

  printBenefitDatabaseReport(normalizedBenefits);

  return {
    benefits: normalizedBenefits,
  };
}
