import type { EligibilityRule, EligibilityCondition } from "./eligibilityExtractor";

export interface MockUserProfile {
  name: string;
  age: number;
  nationality: string;
}

export interface EligibilityMatchResult {
  userName: string;
  entity: string;
  eligible: boolean;
  passedConditions: EligibilityCondition[];
  failedConditions: EligibilityCondition[];
}

export const MVP_ELIGIBILITY_USERS: readonly MockUserProfile[] = [
  { name: "ต้น", age: 65, nationality: "ไทย" },
  { name: "อาร์ม", age: 45, nationality: "ไทย" },
  { name: "John", age: 70, nationality: "USA" },
];

const isConditionPassed = (
  userProfile: MockUserProfile,
  condition: EligibilityCondition,
) => {
  if (condition.field === "age" && condition.operator === ">=") {
    return userProfile.age >= Number(condition.value);
  }

  if (condition.field === "nationality" && condition.operator === "=") {
    return userProfile.nationality === condition.value;
  }

  return false;
};

export function matchEligibility(
  userProfile: MockUserProfile,
  eligibilityRules: readonly EligibilityRule[],
): EligibilityMatchResult {
  const rule = eligibilityRules[0];

  if (!rule) {
    return {
      userName: userProfile.name,
      entity: "",
      eligible: false,
      passedConditions: [],
      failedConditions: [],
    };
  }

  const passedConditions = rule.conditions.filter((condition) =>
    isConditionPassed(userProfile, condition),
  );
  const failedConditions = rule.conditions.filter(
    (condition) => !isConditionPassed(userProfile, condition),
  );

  return {
    userName: userProfile.name,
    entity: rule.entity,
    eligible: failedConditions.length === 0,
    passedConditions,
    failedConditions,
  };
}
