import type { ApprovedRule } from "./approvedRuleTypes";

const countBy = (rules: readonly ApprovedRule[], getKey: (rule: ApprovedRule) => string) =>
  rules.reduce<Record<string, number>>((counts, rule) => {
    const key = getKey(rule) || "unknown";

    return {
      ...counts,
      [key]: (counts[key] || 0) + 1,
    };
  }, {});

const printCounts = (counts: Record<string, number>) => {
  const entries = Object.entries(counts);

  if (!entries.length) {
    console.log("- none");
    return;
  }

  entries.forEach(([key, count]) => console.log(`- ${key}: ${count}`));
};

export function printApprovedRuleRepositoryReport(
  approvedRules: readonly ApprovedRule[],
) {
  const byRuleType = countBy(approvedRules, (rule) => rule.ruleType);
  const byLaw = countBy(approvedRules, (rule) => rule.law);
  const missingEvidence = approvedRules.filter((rule) => !rule.evidence.length);
  const missingReviewer = approvedRules.filter((rule) => !rule.reviewer);

  console.log("========================");
  console.log("APPROVED RULE REPOSITORY REPORT");
  console.log("========================");
  console.log(`Total Approved Rules: ${approvedRules.length}`);
  console.log("");
  console.log("By Rule Type:");
  printCounts(byRuleType);
  console.log("");
  console.log("By Law:");
  printCounts(byLaw);
  console.log("");
  console.log("Missing Evidence:");
  if (missingEvidence.length) {
    missingEvidence.forEach((rule) => console.log(`- ${rule.ruleId}`));
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Missing Reviewer:");
  if (missingReviewer.length) {
    missingReviewer.forEach((rule) => console.log(`- ${rule.ruleId}`));
  } else {
    console.log("- none");
  }
  console.log("========================");
}
