import type { MatchingExplanation } from "./explanationTypes";

const countByStatus = (
  explanations: readonly MatchingExplanation[],
  status: MatchingExplanation["status"],
) => explanations.filter((explanation) => explanation.status === status).length;

export function printExplainabilityReport(
  explanations: readonly MatchingExplanation[],
) {
  const missingEvidence = explanations.filter(
    (explanation) => explanation.evidenceStatus === "MISSING_EVIDENCE",
  );
  const withEvidence = explanations.filter(
    (explanation) => explanation.evidenceStatus === "HAS_LEGAL_EVIDENCE",
  );

  console.log("========================");
  console.log("EXPLAINABILITY REPORT");
  console.log("========================");
  console.log(`Total Explanations: ${explanations.length}`);
  console.log("");
  console.log(
    `Eligible Explanations: ${countByStatus(
      explanations,
      "ELIGIBLE_EXPLANATION",
    )}`,
  );
  console.log(
    `Not Eligible Explanations: ${countByStatus(
      explanations,
      "NOT_ELIGIBLE_EXPLANATION",
    )}`,
  );
  console.log(
    `Needs Manual Review: ${countByStatus(
      explanations,
      "NEEDS_MANUAL_REVIEW_EXPLANATION",
    )}`,
  );
  console.log(
    `Missing Data: ${countByStatus(explanations, "MISSING_DATA_EXPLANATION")}`,
  );
  console.log("");
  console.log(`Explanations Missing Evidence: ${missingEvidence.length}`);
  console.log(`Explanations With Legal Evidence: ${withEvidence.length}`);
  console.log("========================");
}
