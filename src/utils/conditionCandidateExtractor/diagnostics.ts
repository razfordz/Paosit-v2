import { CONDITION_CANDIDATE_TYPES } from "./conditionPatterns";
import type { ArticleConditionCandidateResult } from "./conditionTypes";

export function printConditionCandidateReport(
  results: readonly ArticleConditionCandidateResult[],
) {
  const allCandidates = results.flatMap((result) => result.conditionCandidates);
  const reviewRequiredCandidates = allCandidates.filter(
    (candidate) => candidate.reviewRequired,
  );
  const articlesWithMultipleCandidates = results.filter(
    (result) => result.conditionCandidates.length > 1,
  );
  const articlesRequiringReview = results.filter((result) =>
    result.conditionCandidates.some((candidate) => candidate.reviewRequired),
  );
  const unknownCandidateArticles = results.filter((result) =>
    result.conditionCandidates.some(
      (candidate) => candidate.candidateType === "UNKNOWN",
    ),
  );

  console.log("========================");
  console.log("CONDITION CANDIDATE REPORT");
  console.log("========================");
  console.log(`Total Articles: ${results.length}`);
  console.log(`Total Candidates: ${allCandidates.length}`);
  console.log("");
  CONDITION_CANDIDATE_TYPES.forEach((candidateType) => {
    console.log(
      `${candidateType}: ${
        allCandidates.filter((candidate) => candidate.candidateType === candidateType)
          .length
      }`,
    );
  });
  console.log("");
  console.log(`Review Required: ${reviewRequiredCandidates.length}`);
  console.log("");
  console.log("Articles With Multiple Candidates:");
  if (articlesWithMultipleCandidates.length) {
    articlesWithMultipleCandidates.forEach((result) =>
      console.log(`- ${result.article}`),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Articles Requiring Manual Review:");
  if (articlesRequiringReview.length) {
    articlesRequiringReview.forEach((result) =>
      console.log(`- ${result.article}`),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Unknown Candidates:");
  if (unknownCandidateArticles.length) {
    unknownCandidateArticles.forEach((result) =>
      console.log(`- ${result.article}`),
    );
  } else {
    console.log("- none");
  }
  console.log("========================");
}
