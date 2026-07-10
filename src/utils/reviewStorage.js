const STORAGE_KEY = "paosit.reviewCases";

export function getReviewCases() {
  const rawCases = window.localStorage.getItem(STORAGE_KEY);

  if (!rawCases) {
    return [];
  }

  try {
    return JSON.parse(rawCases);
  } catch {
    return [];
  }
}

export function saveReviewCases(cases) {
  const currentCases = getReviewCases();
  const incomingCases = cases.map((reviewCase) => ({
    ...reviewCase,
    id: reviewCase.id || `review-${Date.now()}-${reviewCase.citizen.id}`,
    status: reviewCase.status || "pending_review",
    createdAt: reviewCase.createdAt || new Date().toISOString(),
  }));
  const incomingIds = new Set(incomingCases.map((reviewCase) => reviewCase.id));

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(
      [...incomingCases, ...currentCases.filter((reviewCase) => !incomingIds.has(reviewCase.id))],
      null,
      2,
    ),
  );

  return incomingCases;
}

export function createReviewCases(citizens, rule) {
  return citizens.map((citizen) => ({
    id: `${rule.id}-${citizen.id}`,
    citizen,
    rule,
    matchedReasons: citizen.matchedReasons || [],
    eligibilityScore: rule.confidence || 95,
    status: "pending_review",
    createdAt: new Date().toISOString(),
  }));
}

export function updateReviewCaseStatus(id, status) {
  const updatedCases = getReviewCases().map((reviewCase) =>
    reviewCase.id === id
      ? { ...reviewCase, status, reviewedAt: new Date().toISOString() }
      : reviewCase,
  );

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCases, null, 2));

  return updatedCases.find((reviewCase) => reviewCase.id === id) || null;
}
