import { RULE_DRAFT_TYPES, validateRuleDraft } from "./validation";
import type { ArticleRuleDraftResult } from "./ruleTypes";

export function printRuleDraftReport(
  results: readonly ArticleRuleDraftResult[],
) {
  const allDrafts = results.flatMap((result) => result.ruleDrafts);
  const draftsRequiringHumanReview = allDrafts.filter(
    (draft) => draft.requiresHumanReview,
  );
  const articlesWithMultipleDrafts = results.filter(
    (result) => result.ruleDrafts.length > 1,
  );
  const draftsWithMissingValues = results.flatMap((result) =>
    result.ruleDrafts
      .filter((draft) => validateRuleDraft(draft).hasMissingValues)
      .map((draft) => `${result.article} / ${draft.ruleDraftType}`),
  );
  const confidenceDistribution = {
    high: allDrafts.filter((draft) => draft.confidence >= 0.8).length,
    medium: allDrafts.filter(
      (draft) => draft.confidence >= 0.6 && draft.confidence < 0.8,
    ).length,
    low: allDrafts.filter((draft) => draft.confidence < 0.6).length,
  };

  console.log("========================");
  console.log("RULE DRAFT REPORT");
  console.log("========================");
  console.log(`Total Articles: ${results.length}`);
  console.log(`Total Rule Drafts: ${allDrafts.length}`);
  console.log("");
  console.log("Draft Types:");
  RULE_DRAFT_TYPES.forEach((ruleDraftType) => {
    console.log(
      `${ruleDraftType}: ${
        allDrafts.filter((draft) => draft.ruleDraftType === ruleDraftType).length
      }`,
    );
  });
  console.log("");
  console.log(`Drafts Requiring Human Review: ${draftsRequiringHumanReview.length}`);
  console.log("");
  console.log("Articles With Multiple Drafts:");
  if (articlesWithMultipleDrafts.length) {
    articlesWithMultipleDrafts.forEach((result) =>
      console.log(`- ${result.article}`),
    );
  } else {
    console.log("- none");
  }
  console.log("");
  console.log("Draft Confidence Distribution:");
  console.log(`- High (>= 0.80): ${confidenceDistribution.high}`);
  console.log(`- Medium (0.60-0.79): ${confidenceDistribution.medium}`);
  console.log(`- Low (< 0.60): ${confidenceDistribution.low}`);
  console.log("");
  console.log("Drafts With Missing Values:");
  if (draftsWithMissingValues.length) {
    draftsWithMissingValues.forEach((value) => console.log(`- ${value}`));
  } else {
    console.log("- none");
  }
  console.log("========================");
}
