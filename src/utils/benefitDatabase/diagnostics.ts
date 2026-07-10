import type { LawLinkedBenefit } from "./benefitTypes";

const countBy = (
  benefits: readonly LawLinkedBenefit[],
  getKey: (benefit: LawLinkedBenefit) => string,
) =>
  benefits.reduce<Record<string, number>>((counts, benefit) => {
    const key = getKey(benefit) || "unknown";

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

export function printBenefitDatabaseReport(
  benefits: readonly LawLinkedBenefit[],
) {
  const readyForMatching = benefits.filter(
    (benefit) => benefit.status === "READY_FOR_MATCHING",
  );
  const needsReview = benefits.filter(
    (benefit) => benefit.status === "NEEDS_REVIEW",
  );
  const missingRules = benefits.filter(
    (benefit) => !benefit.linkedApprovedRuleIds.length,
  );
  const missingEvidence = benefits.filter(
    (benefit) => !benefit.evidence.length,
  );
  const byCategory = countBy(benefits, (benefit) => benefit.category);

  console.log("========================");
  console.log("BENEFIT DATABASE REPORT");
  console.log("========================");
  console.log(`Total Benefits: ${benefits.length}`);
  console.log(`Ready For Matching: ${readyForMatching.length}`);
  console.log(`Needs Review: ${needsReview.length}`);
  console.log("");
  console.log("Missing Rules:");
  if (missingRules.length) {
    missingRules.forEach((benefit) => console.log(`- ${benefit.benefitId}`));
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Missing Evidence:");
  if (missingEvidence.length) {
    missingEvidence.forEach((benefit) => console.log(`- ${benefit.benefitId}`));
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("By Category:");
  printCounts(byCategory);
  console.log("========================");
}
