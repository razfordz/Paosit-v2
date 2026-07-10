import type { EligibilityRule } from "./eligibilityExtractor";

export interface RuleBasedJsonLogicCondition {
  field: string;
  operator: string;
  value: number | string;
}

export interface RuleBasedJsonLogic {
  and: RuleBasedJsonLogicCondition[];
}

export function buildJsonLogic(
  eligibilityRules: readonly EligibilityRule[],
): RuleBasedJsonLogic {
  return {
    and: eligibilityRules.flatMap((rule) =>
      rule.conditions.map((condition) => ({
        field: condition.field,
        operator: condition.operator,
        value: condition.value,
      })),
    ),
  };
}
