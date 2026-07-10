export type ArticleType =
  | "definition"
  | "citizen-right"
  | "eligibility"
  | "administration"
  | "funding"
  | "procedure"
  | "penalty"
  | "misc";

export type ClassifiableArticleType = Exclude<ArticleType, "misc">;

export interface CategoryRule {
  id: ArticleType;
  displayName: string;
  description: string;
  priority: number;
  minimumConfidenceThreshold: number;
}

export const CATEGORY_RULES: Record<ArticleType, CategoryRule> = {
  definition: {
    id: "definition",
    displayName: "Definition",
    description: "Legal definitions and meaning clauses.",
    priority: 100,
    minimumConfidenceThreshold: 0.01,
  },
  "citizen-right": {
    id: "citizen-right",
    displayName: "Citizen Right",
    description: "Citizen entitlements, benefits, services, and protections.",
    priority: 90,
    minimumConfidenceThreshold: 0.01,
  },
  eligibility: {
    id: "eligibility",
    displayName: "Eligibility",
    description: "Conditions, qualifications, and application eligibility.",
    priority: 80,
    minimumConfidenceThreshold: 0.01,
  },
  procedure: {
    id: "procedure",
    displayName: "Procedure",
    description: "Administrative steps, submissions, notices, and operations.",
    priority: 70,
    minimumConfidenceThreshold: 0.01,
  },
  administration: {
    id: "administration",
    displayName: "Administration",
    description: "Committees, offices, appointments, meetings, and authority.",
    priority: 60,
    minimumConfidenceThreshold: 0.01,
  },
  funding: {
    id: "funding",
    displayName: "Funding",
    description: "Funds, budgets, expenses, payments, and contributions.",
    priority: 50,
    minimumConfidenceThreshold: 0.01,
  },
  penalty: {
    id: "penalty",
    displayName: "Penalty",
    description: "Offences, penalties, fines, imprisonment, and violations.",
    priority: 40,
    minimumConfidenceThreshold: 0.01,
  },
  misc: {
    id: "misc",
    displayName: "Misc",
    description: "Articles without enough deterministic evidence.",
    priority: 0,
    minimumConfidenceThreshold: 0,
  },
};

export const ARTICLE_TYPE_ORDER: ClassifiableArticleType[] = [
  "definition",
  "citizen-right",
  "eligibility",
  "administration",
  "funding",
  "procedure",
  "penalty",
];

export const CLASSIFIER_REPORT_ORDER: ArticleType[] = [
  "definition",
  "citizen-right",
  "eligibility",
  "procedure",
  "administration",
  "funding",
  "penalty",
  "misc",
];
