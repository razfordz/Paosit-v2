import type { ApprovedRule } from "../approvedRuleRepository/approvedRuleTypes";
import type { LawLinkedBenefit } from "../benefitDatabase/benefitTypes";
import type { DraftCondition } from "../ruleDraftGenerator/ruleTypes";
import { printMatchingEngineReport } from "./diagnostics";
import type {
  CitizenBenefitMatchResult,
  ConditionMatchDetail,
  MatchStatus,
  MockCitizenProfile,
  RunMockCitizenMatchingInput,
  MatchingEngineResult,
} from "./matchingTypes";

const PROFILE_FIELD_MAP: Record<string, keyof MockCitizenProfile> = {
  age: "age",
  nationality: "nationality",
  disabilityStatus: "disabilityStatus",
  disability_status: "disabilityStatus",
  houseRegistration: "houseRegistration",
  house_registration: "houseRegistration",
  income: "incomeLevel",
  incomeLevel: "incomeLevel",
  income_level: "incomeLevel",
  employmentStatus: "employmentStatus",
  employment_status: "employmentStatus",
  hasChildren: "hasChildren",
  has_children: "hasChildren",
  childCount: "childCount",
  child_count: "childCount",
  district: "district",
  residence: "district",
};

const REVIEW_ONLY_OPERATORS = new Set<DraftCondition["operator"]>([
  "REFERENCE",
  "REQUIRES",
  "UNKNOWN",
]);

const isMissingValue = (value: unknown) =>
  value === null || value === undefined || value === "";

const normalizeComparableValue = (value: unknown) => {
  if (value === "ไทย") {
    return "TH";
  }

  return typeof value === "string" ? value.trim().toUpperCase() : value;
};

const compareValues = (
  actualValue: unknown,
  operator: DraftCondition["operator"],
  expectedValue: DraftCondition["value"],
) => {
  const actual = normalizeComparableValue(actualValue);
  const expected = normalizeComparableValue(expectedValue);

  if (operator === "=") {
    return actual === expected;
  }

  if (typeof actual !== "number" || typeof expected !== "number") {
    return false;
  }

  if (operator === ">=") {
    return actual >= expected;
  }

  if (operator === ">") {
    return actual > expected;
  }

  if (operator === "<=") {
    return actual <= expected;
  }

  return false;
};

const toConditionDetail = (
  condition: DraftCondition,
  approvedRule: ApprovedRule,
  actualValue: unknown,
): ConditionMatchDetail => ({
  field: condition.field,
  operator: condition.operator,
  expectedValue: condition.value,
  actualValue,
  evidence: condition.evidence,
  sourceRuleId: approvedRule.ruleId,
  sourceArticle: condition.sourceArticle,
});

const getLinkedApprovedRules = (
  benefit: LawLinkedBenefit,
  approvedRuleById: ReadonlyMap<string, ApprovedRule>,
) =>
  benefit.linkedApprovedRuleIds
    .map((ruleId) => approvedRuleById.get(ruleId))
    .filter((rule): rule is ApprovedRule => Boolean(rule));

const evaluateCondition = (
  citizen: MockCitizenProfile,
  condition: DraftCondition,
  approvedRule: ApprovedRule,
) => {
  const profileField = PROFILE_FIELD_MAP[condition.field];
  const actualValue = profileField ? citizen[profileField] : undefined;
  const detail = toConditionDetail(condition, approvedRule, actualValue);

  if (!profileField) {
    return {
      detail,
      status: "NEEDS_MANUAL_REVIEW" as MatchStatus,
      reviewReason: `Unsupported profile field: ${condition.field}`,
    };
  }

  if (REVIEW_ONLY_OPERATORS.has(condition.operator)) {
    return {
      detail,
      status: "NEEDS_MANUAL_REVIEW" as MatchStatus,
      reviewReason: `Condition requires manual review: ${condition.field}`,
    };
  }

  if (isMissingValue(actualValue)) {
    return {
      detail,
      status: "MISSING_PROFILE_DATA" as MatchStatus,
      reviewReason: `Missing profile data: ${profileField}`,
    };
  }

  return {
    detail,
    status: compareValues(actualValue, condition.operator, condition.value)
      ? ("ELIGIBLE" as MatchStatus)
      : ("NOT_ELIGIBLE" as MatchStatus),
    reviewReason: null,
  };
};

const resolveMatchStatus = (
  missingDataCount: number,
  manualReviewCount: number,
  failedConditionCount: number,
) => {
  if (missingDataCount > 0) {
    return "MISSING_PROFILE_DATA" as MatchStatus;
  }

  if (manualReviewCount > 0) {
    return "NEEDS_MANUAL_REVIEW" as MatchStatus;
  }

  if (failedConditionCount > 0) {
    return "NOT_ELIGIBLE" as MatchStatus;
  }

  return "ELIGIBLE" as MatchStatus;
};

const matchCitizenToBenefit = (
  citizen: MockCitizenProfile,
  benefit: LawLinkedBenefit,
  linkedApprovedRules: readonly ApprovedRule[],
): CitizenBenefitMatchResult => {
  const matchedConditions: ConditionMatchDetail[] = [];
  const failedConditions: ConditionMatchDetail[] = [];
  const reviewReasons: string[] = [];
  const evidence = new Set<string>(benefit.evidence);
  let missingDataCount = 0;
  let manualReviewCount = 0;

  if (!linkedApprovedRules.length) {
    reviewReasons.push("No linked approved rule was found for this benefit.");
    manualReviewCount += 1;
  }

  linkedApprovedRules.forEach((approvedRule) => {
    approvedRule.evidence.forEach((item) => evidence.add(item));

    approvedRule.conditions.forEach((condition) => {
      const evaluation = evaluateCondition(citizen, condition, approvedRule);

      if (condition.evidence) {
        evidence.add(condition.evidence);
      }

      if (evaluation.reviewReason) {
        reviewReasons.push(evaluation.reviewReason);
      }

      if (evaluation.status === "ELIGIBLE") {
        matchedConditions.push(evaluation.detail);
        return;
      }

      if (evaluation.status === "MISSING_PROFILE_DATA") {
        missingDataCount += 1;
        return;
      }

      if (evaluation.status === "NEEDS_MANUAL_REVIEW") {
        manualReviewCount += 1;
        return;
      }

      failedConditions.push(evaluation.detail);
    });
  });

  return {
    benefitId: benefit.benefitId,
    citizenId: citizen.citizenId,
    status: resolveMatchStatus(
      missingDataCount,
      manualReviewCount,
      failedConditions.length,
    ),
    matchedConditions,
    failedConditions,
    reviewReasons,
    evidence: [...evidence],
  };
};

export function runMockCitizenMatching({
  citizens,
  benefits,
  approvedRules,
}: RunMockCitizenMatchingInput): MatchingEngineResult {
  const approvedRuleById = new Map(
    approvedRules.map((rule) => [rule.ruleId, rule]),
  );
  const readyBenefits = benefits.filter(
    (benefit) => benefit.status === "READY_FOR_MATCHING",
  );

  const results = readyBenefits.flatMap((benefit) => {
    const linkedApprovedRules = getLinkedApprovedRules(benefit, approvedRuleById);

    return citizens.map((citizen) =>
      matchCitizenToBenefit(citizen, benefit, linkedApprovedRules),
    );
  });

  printMatchingEngineReport(citizens, readyBenefits, results);

  return {
    results,
  };
}
