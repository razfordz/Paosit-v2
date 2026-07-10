import type {
  ArticleRuleDraftResult,
  RuleDraft,
} from "../ruleDraftGenerator/ruleTypes";
import { printApprovedRuleRepositoryReport } from "./diagnostics";
import type {
  ApprovedRule,
  ApprovedRuleRepositoryResult,
} from "./approvedRuleTypes";

const slugify = (value: string) =>
  (value || "unknown")
    .toLocaleLowerCase("th-TH")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const flattenDrafts = (
  input: readonly ArticleRuleDraftResult[] | readonly RuleDraft[],
) => {
  if (!input.length) {
    return [];
  }

  const first = input[0] as ArticleRuleDraftResult | RuleDraft;

  if ("ruleDrafts" in first) {
    return (input as readonly ArticleRuleDraftResult[]).flatMap(
      (result) => result.ruleDrafts,
    );
  }

  return input as readonly RuleDraft[];
};

const isApprovedLockedDraft = (draft: RuleDraft) =>
  draft.status === "APPROVED" &&
  draft.reviewStatus === "APPROVED" &&
  draft.approvalLocked === true;

const toApprovedRule = (draft: RuleDraft): ApprovedRule => ({
  ruleId: `approved-${slugify(draft.draftId)}`,
  sourceDraftId: draft.draftId,
  law: draft.derivedFrom.law,
  article: draft.derivedFrom.article,
  ruleType: draft.ruleDraftType,
  conditions: draft.conditions,
  evidence: draft.derivedFrom.evidence,
  reviewer: draft.reviewer,
  reviewedAt: draft.reviewedAt,
  reviewComment: draft.reviewComment,
  confidence: draft.confidence,
});

export function collectApprovedRules(
  input: readonly ArticleRuleDraftResult[] | readonly RuleDraft[],
): ApprovedRuleRepositoryResult {
  const approvedRules = flattenDrafts(input)
    .filter(isApprovedLockedDraft)
    .map(toApprovedRule);

  printApprovedRuleRepositoryReport(approvedRules);

  return {
    approvedRules,
  };
}
