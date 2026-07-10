import type { ArticleRuleDraftResult, ReviewStatus, RuleDraft } from "./ruleTypes";

const draftReviewRegistry = new Map<string, RuleDraft>();

const getAllRegisteredDrafts = () => Array.from(draftReviewRegistry.values());

export function registerRuleDraftsForReview(
  results: readonly ArticleRuleDraftResult[],
) {
  draftReviewRegistry.clear();
  results
    .flatMap((result) => result.ruleDrafts)
    .forEach((draft) => {
      draftReviewRegistry.set(draft.draftId, draft);
    });

  printHumanReviewReport(getAllRegisteredDrafts());
}

const applyReviewStatus = ({
  draftId,
  reviewer,
  comment,
  reviewStatus,
}: {
  draftId: string;
  reviewer: string;
  comment: string;
  reviewStatus: ReviewStatus;
}) => {
  const draft = draftReviewRegistry.get(draftId);

  if (!draft) {
    console.warn(`Rule draft not found for review: ${draftId}`);
    return null;
  }

  if (draft.approvalLocked) {
    console.warn(`Rule draft is approval locked: ${draftId}`);
    return draft;
  }

  draft.reviewStatus = reviewStatus;
  draft.reviewer = reviewer;
  draft.reviewedAt = new Date().toISOString();
  draft.reviewComment = comment;

  if (reviewStatus === "APPROVED") {
    draft.status = "APPROVED";
    draft.approvalLocked = true;
  }

  printHumanReviewReport(getAllRegisteredDrafts());

  return draft;
};

export function approveDraft(draftId: string, reviewer: string, comment: string) {
  return applyReviewStatus({
    draftId,
    reviewer,
    comment,
    reviewStatus: "APPROVED",
  });
}

export function rejectDraft(draftId: string, reviewer: string, comment: string) {
  return applyReviewStatus({
    draftId,
    reviewer,
    comment,
    reviewStatus: "REJECTED",
  });
}

export function requestRevision(
  draftId: string,
  reviewer: string,
  comment: string,
) {
  return applyReviewStatus({
    draftId,
    reviewer,
    comment,
    reviewStatus: "NEEDS_REVISION",
  });
}

export function printHumanReviewReport(drafts: readonly RuleDraft[]) {
  const pending = drafts.filter((draft) => draft.reviewStatus === "PENDING");
  const approved = drafts.filter((draft) => draft.reviewStatus === "APPROVED");
  const needsRevision = drafts.filter(
    (draft) => draft.reviewStatus === "NEEDS_REVISION",
  );
  const rejected = drafts.filter((draft) => draft.reviewStatus === "REJECTED");
  const lockedApprovedRules = drafts.filter(
    (draft) => draft.reviewStatus === "APPROVED" && draft.approvalLocked,
  );

  console.log("========================");
  console.log("HUMAN REVIEW REPORT");
  console.log("========================");
  console.log(`Total Drafts: ${drafts.length}`);
  console.log(`Pending: ${pending.length}`);
  console.log(`Approved: ${approved.length}`);
  console.log(`Needs Revision: ${needsRevision.length}`);
  console.log(`Rejected: ${rejected.length}`);
  console.log(`Locked Approved Rules: ${lockedApprovedRules.length}`);
  console.log("========================");
}
