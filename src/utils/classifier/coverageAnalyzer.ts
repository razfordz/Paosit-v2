import {
  ARTICLE_TYPE_ORDER,
  CLASSIFIER_REPORT_ORDER,
  type ArticleType,
  type ClassifiableArticleType,
} from "./categoryRules";
import { KEYWORD_WEIGHTS } from "./keywordWeights";

interface CoverageArticle {
  articleNumber: string;
  articleLabel: string;
  content: string;
  articleType: ArticleType;
  confidence: number;
  matchedKeywords: string[];
}

interface CategorySuggestion {
  suggestedCategory: ArticleType;
  confidence: number;
  matchedKeywords: string[];
}

const LOW_CONFIDENCE_THRESHOLD = 0.6;

const summarizeArticleText = (content: string) =>
  (content || "").replace(/\s+/g, " ").trim().slice(0, 300);

const scoreCategoryForSuggestion = (
  articleText: string,
  articleType: ClassifiableArticleType,
) => {
  const matchedKeywords: string[] = [];
  const weight = KEYWORD_WEIGHTS[articleType].reduce((total, keywordRule) => {
    if (!articleText.includes(keywordRule.keyword)) {
      return total;
    }

    matchedKeywords.push(keywordRule.keyword);
    return total + keywordRule.weight;
  }, 0);

  return {
    articleType,
    weight,
    matchedKeywords,
  };
};

export function suggestCategoryForMisc(articleText: string): CategorySuggestion {
  const scoredTypes = ARTICLE_TYPE_ORDER.map((articleType) =>
    scoreCategoryForSuggestion(articleText || "", articleType),
  );
  const totalWeightedScore = scoredTypes.reduce(
    (total, scoredType) => total + scoredType.weight,
    0,
  );
  const winner = [...scoredTypes].sort(
    (first, second) => second.weight - first.weight,
  )[0];

  if (!totalWeightedScore || !winner?.weight) {
    return {
      suggestedCategory: "misc",
      confidence: 0,
      matchedKeywords: [],
    };
  }

  return {
    suggestedCategory: winner.articleType,
    confidence: Number((winner.weight / totalWeightedScore).toFixed(2)),
    matchedKeywords: winner.matchedKeywords,
  };
}

const getMiscReason = (article: CoverageArticle) => {
  const suggestion = suggestCategoryForMisc(article.content || "");

  if (!article.matchedKeywords.length) {
    return "No supported category keywords were detected in this article.";
  }

  if (suggestion.suggestedCategory === "misc") {
    return "Matched keywords were too weak or too generic for a supported legal category.";
  }

  const missingSignals =
    KEYWORD_WEIGHTS[suggestion.suggestedCategory as ClassifiableArticleType]
      ?.map((keywordRule) => keywordRule.keyword)
      .filter((keyword) => !suggestion.matchedKeywords.includes(keyword))
      .slice(0, 3) || [];

  return [
    `No ${suggestion.suggestedCategory} rule matched strongly enough to classify this article.`,
    missingSignals.length
      ? `Missing stronger supporting signals: ${missingSignals.join(", ")}.`
      : "Only low-weight diagnostic signals were found.",
  ].join(" ");
};

export function printClassifierCoverageReport(
  articles: readonly CoverageArticle[],
) {
  const totalArticles = articles.length;
  const categoryCounts = CLASSIFIER_REPORT_ORDER.reduce(
    (counts, articleType) => ({
      ...counts,
      [articleType]: articles.filter((article) => article.articleType === articleType)
        .length,
    }),
    {} as Record<ArticleType, number>,
  );
  const miscArticles = articles.filter((article) => article.articleType === "misc");
  const lowConfidenceArticles = articles.filter(
    (article) => article.confidence < LOW_CONFIDENCE_THRESHOLD,
  );

  miscArticles.forEach((article) => {
    const suggestion = suggestCategoryForMisc(article.content || "");

    console.log("==========================");
    console.log("MISC ARTICLE COVERAGE");
    console.log("==========================");
    console.log(article.articleLabel || article.articleNumber);
    console.log("");
    console.log("Current Category: misc");
    console.log("Confidence:");
    console.log(article.confidence.toFixed(2));
    console.log("");
    console.log("Matched Keywords:");
    if (article.matchedKeywords.length) {
      article.matchedKeywords.forEach((keyword) => console.log(`- ${keyword}`));
    } else {
      console.log("- none");
    }
    console.log("");
    console.log("First 300 Characters:");
    console.log(summarizeArticleText(article.content || ""));
    console.log("");
    console.log("Suggested Category:");
    console.log(suggestion.suggestedCategory);
    console.log("");
    console.log("Suggestion Confidence:");
    console.log(suggestion.confidence.toFixed(2));
    console.log("");
    console.log("Suggestion Keywords:");
    if (suggestion.matchedKeywords.length) {
      suggestion.matchedKeywords.forEach((keyword) => console.log(`- ${keyword}`));
    } else {
      console.log("- none");
    }
    console.log("");
    console.log("Reason:");
    console.log(getMiscReason(article));
    console.log("==========================");
  });

  const miscPercentage = totalArticles
    ? Number(((categoryCounts.misc / totalArticles) * 100).toFixed(2))
    : 0;

  console.log("==========================");
  console.log("CLASSIFIER REPORT");
  console.log("==========================");
  console.log(`Total Articles: ${totalArticles}`);
  console.log("");
  CLASSIFIER_REPORT_ORDER.forEach((articleType) => {
    console.log(`${articleType}: ${categoryCounts[articleType]}`);
  });
  console.log("");
  console.log(`Misc Percentage: ${miscPercentage}%`);
  console.log("");
  console.log("Low Confidence Articles:");
  if (lowConfidenceArticles.length) {
    lowConfidenceArticles.forEach((article) =>
      console.log(`- ${article.articleLabel || article.articleNumber}`),
    );
  } else {
    console.log("- none");
  }
  console.log("==========================");
}
