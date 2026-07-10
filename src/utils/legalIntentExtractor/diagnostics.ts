import type { LegalIntentExtraction, LegalIntentType } from "./intentTypes";

const REPORT_TYPES: LegalIntentType[] = [
  "LEGAL_DEFINITION",
  "ELIGIBILITY",
  "RIGHT",
  "BENEFIT",
  "AUTHORITY",
  "PROCEDURE",
  "FUNDING",
  "PENALTY",
  "UNKNOWN",
];

const formatReportType = (type: LegalIntentType) =>
  type
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export function printLegalIntentReport(
  extractions: readonly LegalIntentExtraction[],
) {
  const intentCounts = REPORT_TYPES.reduce(
    (counts, type) => ({
      ...counts,
      [type]: extractions.filter((extraction) =>
        extraction.intents.some((intent) => intent.type === type),
      ).length,
    }),
    {} as Record<LegalIntentType, number>,
  );
  const articlesWithMultipleIntents = extractions.filter(
    (extraction) => extraction.intents.length > 1,
  );
  const articlesRequiringReview = extractions.filter(
    (extraction) => extraction.reviewRequired,
  );

  console.log("========================");
  console.log("LEGAL INTENT REPORT");
  console.log("========================");
  REPORT_TYPES.forEach((type) => {
    console.log(`${formatReportType(type)}: ${intentCounts[type]}`);
  });
  console.log(`Review Required: ${articlesRequiringReview.length}`);
  console.log("");
  console.log("Articles With Multiple Intents:");
  if (articlesWithMultipleIntents.length) {
    articlesWithMultipleIntents.forEach((extraction) =>
      console.log(
        `- ${extraction.article}: ${extraction.intents
          .map((intent) => intent.type)
          .join(", ")}`,
      ),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Articles Requiring Manual Review:");
  if (articlesRequiringReview.length) {
    articlesRequiringReview.forEach((extraction) =>
      console.log(
        `- ${extraction.article}: ${extraction.reviewReason || "Manual review"}`,
      ),
    );
  } else {
    console.log("- none");
  }
  console.log("========================");
}
