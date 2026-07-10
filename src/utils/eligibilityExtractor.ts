import type { LegalDefinition } from "./definitionExtractor";

export interface EligibilityCondition {
  field: string;
  operator: string;
  value: number | string;
}

export interface EligibilityRule {
  entity: string;
  sourceArticle: string;
  conditions: EligibilityCondition[];
}

const ELDERLY_ENTITY = "ผู้สูงอายุ";

const hasAgeOverSixtyCondition = (meaning: string) =>
  /อายุเกินหกสิบปี/u.test(meaning) || /อายุ\s*(?:>=|≥|เกิน)\s*60/u.test(meaning);

const hasThaiNationalityCondition = (meaning: string) =>
  /มีสัญชาติไทย/u.test(meaning) || /สัญชาติ\s*ไทย/u.test(meaning);

const printEligibilityRulesReport = (rules: readonly EligibilityRule[]) => {
  console.log("========================");
  console.log("Eligibility Rules");
  console.log("========================");

  if (!rules.length) {
    console.log("None");
    return;
  }

  rules.forEach((rule) => {
    console.log("");
    console.log("Entity:");
    console.log(rule.entity);
    console.log("");
    console.log("Conditions:");
    rule.conditions.forEach((condition) =>
      console.log(
        `✓ ${condition.field} ${condition.operator} ${condition.value}`,
      ),
    );
  });
};

export function extractEligibilityRules(
  definitions: readonly LegalDefinition[],
): EligibilityRule[] {
  const elderlyDefinition = definitions.find(
    (definition) => definition.term === ELDERLY_ENTITY,
  );

  if (!elderlyDefinition) {
    printEligibilityRulesReport([]);
    return [];
  }

  const conditions: EligibilityCondition[] = [];

  if (hasAgeOverSixtyCondition(elderlyDefinition.meaning)) {
    conditions.push({
      field: "age",
      operator: ">=",
      value: 60,
    });
  }

  if (hasThaiNationalityCondition(elderlyDefinition.meaning)) {
    conditions.push({
      field: "nationality",
      operator: "=",
      value: "ไทย",
    });
  }

  const rules = conditions.length
    ? [
        {
          entity: ELDERLY_ENTITY,
          sourceArticle: elderlyDefinition.sourceArticle,
          conditions,
        },
      ]
    : [];

  printEligibilityRulesReport(rules);

  return rules;
}
