import {
  ARTICLE_TYPE_ORDER,
  CATEGORY_RULES,
  type ArticleType,
  type ClassifiableArticleType,
} from "./categoryRules";
import { printClassifierCoverageReport, suggestCategoryForMisc } from "./coverageAnalyzer";
import { KEYWORD_WEIGHTS } from "./keywordWeights";

export type { ArticleType } from "./categoryRules";
export { suggestCategoryForMisc } from "./coverageAnalyzer";

export type ClassificationMethod =
  | "structure-rule"
  | "pattern-rule"
  | "weighted-score"
  | "fallback";

interface ClassifiableArticle {
  articleNumber: string;
  articleLabel: string;
  content: string;
  startIndex: number;
  endIndex: number;
  [key: string]: unknown;
}

export interface ClassifiedArticle extends ClassifiableArticle {
  articleType: ArticleType;
  confidence: number;
  matchedSignals: string[];
  matchedKeywords: string[];
  matchedRules: string[];
  weightedScore: number;
  classificationMethod: ClassificationMethod;
  confidenceDiagnostics?: ConfidenceDiagnostics;
  diagnostics?: {
    suggestedCategory: ArticleType;
    suggestedConfidence: number;
    matchedKeywords: string[];
  };
}

interface ScoredArticleType {
  articleType: ClassifiableArticleType;
  weight: number;
  matchedSignals: string[];
  matchedKeywords: string[];
}

interface RuleMatch {
  articleType: ArticleType;
  confidence: number;
  matchedRule: string;
  matchedSignals: string[];
  classificationMethod: ClassificationMethod;
  confidenceDiagnostics?: ConfidenceDiagnostics;
}

interface ConfidenceDiagnostics {
  winnerScore: number;
  secondScore: number;
  totalScore: number;
  dominance: number;
  margin: number;
  strength: number;
  calibratedConfidence: number;
}

const countOccurrences = (content: string, signal: string) =>
  content.split(signal).length - 1;

const normalizeDefinitionQuotes = (content: string) =>
  (content || "").replace(/[“”]/g, "\"");

const hasQuotedLegalDefinitionPattern = (content: string) =>
  /"[^"]+"\s*หมายความว่า/u.test(normalizeDefinitionQuotes(content));

const countQuotedLegalDefinitions = (content: string) =>
  Array.from(
    normalizeDefinitionQuotes(content).matchAll(/"[^"]+"\s*หมายความว่า/gu),
  ).length;

const detectDefinitionStructure = (articleText: string) => {
  const normalizedText = normalizeDefinitionQuotes(articleText || "");
  const compactText = normalizeArticleContent(normalizedText);
  const definitionCount = countOccurrences(normalizedText, "หมายความว่า");
  const quotedDefinitionCount = countQuotedLegalDefinitions(normalizedText);
  const hasDefinitionScope = compactText.includes("ในพระราชบัญญัตินี้");

  return {
    isDefinition:
      hasDefinitionScope || quotedDefinitionCount >= 1 || definitionCount >= 2,
    matchedSignals: [
      hasDefinitionScope ? "ในพระราชบัญญัตินี้" : "",
      definitionCount ? "หมายความว่า" : "",
      quotedDefinitionCount ? "quoted-term-meaning-pattern" : "",
      definitionCount >= 2 ? "multiple-meaning-patterns" : "",
    ].filter(Boolean),
  };
};

const normalizeArticleContent = (content: string) =>
  (content || "").replace(/\s+/g, "");

const contentBody = (article: ClassifiableArticle) =>
  (article.content || "").replace(article.articleLabel, "").trimStart();

const structureRule = (article: ClassifiableArticle): RuleMatch | null => {
  const body = contentBody(article);
  const compactBody = normalizeArticleContent(body);
  const definitionStructure = detectDefinitionStructure(article.content || body);

  if (definitionStructure.isDefinition) {
    return {
      articleType: "definition",
      confidence: 1,
      matchedRule: "definition-structure",
      matchedSignals: [
        "definition-structure",
        ...definitionStructure.matchedSignals,
      ],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.startsWith("ให้มีคณะกรรมการ")) {
    return {
      articleType: "administration",
      confidence: 1,
      matchedRule: "administration-committee",
      matchedSignals: ["administration-committee"],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.startsWith("คณะกรรมการมีอำนาจหน้าที่")) {
    return {
      articleType: "administration",
      confidence: 1,
      matchedRule: "administration-authority",
      matchedSignals: ["administration-authority"],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.includes("ผู้สูงอายุมีสิทธิ")) {
    return {
      articleType: "citizen-right",
      confidence: 1,
      matchedRule: "citizen-right-elderly",
      matchedSignals: ["citizen-right-elderly"],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.includes("มีสิทธิได้รับ")) {
    return {
      articleType: "citizen-right",
      confidence: 1,
      matchedRule: "citizen-right-entitlement",
      matchedSignals: ["citizen-right-entitlement"],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.includes("ผู้มีสิทธิ") && compactBody.includes("ต้อง")) {
    return {
      articleType: "eligibility",
      confidence: 1,
      matchedRule: "eligibility-requirement",
      matchedSignals: ["eligibility-requirement"],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.startsWith("ให้จัดตั้งกองทุน")) {
    return {
      articleType: "funding",
      confidence: 1,
      matchedRule: "funding-establish-fund",
      matchedSignals: ["funding-establish-fund"],
      classificationMethod: "structure-rule",
    };
  }

  if (compactBody.includes("ผู้ใด") && compactBody.includes("ต้องระวางโทษ")) {
    return {
      articleType: "penalty",
      confidence: 1,
      matchedRule: "penalty-liability",
      matchedSignals: ["penalty-liability"],
      classificationMethod: "structure-rule",
    };
  }

  return null;
};

const patternRule = (article: ClassifiableArticle): RuleMatch | null => {
  const compactBody = normalizeArticleContent(contentBody(article));
  const patternRules: Array<{
    pattern: string;
    articleType: ArticleType;
    matchedRule: string;
  }> = [
    {
      pattern: "มีสิทธิได้รับ",
      articleType: "citizen-right",
      matchedRule: "citizen-right-benefits",
    },
    {
      pattern: "ได้รับการช่วยเหลือ",
      articleType: "citizen-right",
      matchedRule: "citizen-right-assistance",
    },
    {
      pattern: "มีคุณสมบัติ",
      articleType: "eligibility",
      matchedRule: "eligibility-qualification",
    },
    {
      pattern: "ให้ยื่นคำขอ",
      articleType: "procedure",
      matchedRule: "procedure-application",
    },
    {
      pattern: "ให้ดำเนินการ",
      articleType: "procedure",
      matchedRule: "procedure-operation",
    },
    {
      pattern: "แต่งตั้งคณะกรรมการ",
      articleType: "administration",
      matchedRule: "administration-appointment",
    },
  ];
  const matchedPattern = patternRules.find((rule) =>
    compactBody.includes(rule.pattern),
  );

  if (!matchedPattern) {
    return null;
  }

  return {
    articleType: matchedPattern.articleType,
    confidence: 0.9,
    matchedRule: matchedPattern.matchedRule,
    matchedSignals: [matchedPattern.matchedRule],
    classificationMethod: "pattern-rule",
  };
};

const scoreArticleType = (
  content: string,
  articleType: ClassifiableArticleType,
): ScoredArticleType => {
  const matchedSignals: string[] = [];
  const matchedKeywords: string[] = [];
  const weight = KEYWORD_WEIGHTS[articleType].reduce((total, keywordRule) => {
    if (!content.includes(keywordRule.keyword)) {
      return total;
    }

    matchedKeywords.push(keywordRule.keyword);
    matchedSignals.push(`✓ ${keywordRule.keyword} (+${keywordRule.weight})`);

    return total + keywordRule.weight;
  }, 0);

  if (articleType !== "definition") {
    return {
      articleType,
      weight,
      matchedSignals,
      matchedKeywords,
    };
  }

  let definitionWeight = weight;

  if (countOccurrences(content, "หมายความว่า") >= 2) {
    definitionWeight += 15;
    matchedSignals.push("✓ repeated definition pattern (+15)");
  }

  if (hasQuotedLegalDefinitionPattern(content)) {
    definitionWeight += 10;
    matchedSignals.push("✓ quoted legal definitions (+10)");
  }

  return {
    articleType,
    weight: definitionWeight,
    matchedSignals,
    matchedKeywords,
  };
};

const scoreAllArticleTypes = (content: string) =>
  ARTICLE_TYPE_ORDER.map((articleType) => scoreArticleType(content, articleType));

const getWinningScore = (scoredTypes: ScoredArticleType[]) =>
  [...scoredTypes].sort((first, second) => {
    if (second.weight !== first.weight) {
      return second.weight - first.weight;
    }

    return (
      CATEGORY_RULES[second.articleType].priority -
      CATEGORY_RULES[first.articleType].priority
    );
  })[0];

const clampConfidence = (value: number) =>
  Number(Math.min(Math.max(value, 0), 1).toFixed(2));

const calculateCalibratedConfidence = ({
  winnerScore,
  secondScore,
  totalScore,
  method,
  existingConfidence = 0,
}: {
  winnerScore: number;
  secondScore: number;
  totalScore: number;
  method: ClassificationMethod;
  category: ArticleType;
  matchedKeywords: string[];
  matchedRule: string;
  existingConfidence?: number;
}): ConfidenceDiagnostics => {
  if (method === "structure-rule") {
    return {
      winnerScore,
      secondScore,
      totalScore,
      dominance: 1,
      margin: 1,
      strength: 1,
      calibratedConfidence: 1,
    };
  }

  if (method === "pattern-rule") {
    const calibratedConfidence = clampConfidence(Math.max(existingConfidence, 0.85));

    return {
      winnerScore,
      secondScore,
      totalScore,
      dominance: calibratedConfidence,
      margin: calibratedConfidence,
      strength: calibratedConfidence,
      calibratedConfidence,
    };
  }

  if (method === "fallback" || winnerScore <= 0) {
    return {
      winnerScore,
      secondScore,
      totalScore,
      dominance: 0,
      margin: 0,
      strength: 0,
      calibratedConfidence: 0,
    };
  }

  const dominance = winnerScore / Math.max(totalScore, 1);
  const margin = (winnerScore - secondScore) / Math.max(winnerScore, 1);
  const strength = Math.min(winnerScore / 20, 1);
  let confidence = 0.35 * dominance + 0.4 * margin + 0.25 * strength;

  if (winnerScore >= 20 && margin >= 0.35) {
    confidence = Math.max(confidence, 0.7);
  } else if (winnerScore >= 20 && margin >= 0.3) {
    confidence = Math.max(confidence, 0.65);
  } else if (winnerScore >= 15 && margin >= 0.2) {
    confidence = Math.max(confidence, 0.6);
  } else if (winnerScore >= 10 && margin >= 0.15) {
    confidence = Math.max(confidence, 0.5);
  }

  if (winnerScore < 5) {
    confidence = Math.min(confidence, 0.35);
  } else if (winnerScore < 10) {
    confidence = Math.min(confidence, 0.55);
  }

  return {
    winnerScore,
    secondScore,
    totalScore,
    dominance: clampConfidence(dominance),
    margin: clampConfidence(margin),
    strength: clampConfidence(strength),
    calibratedConfidence: clampConfidence(confidence),
  };
};

const getMatchedKeywords = (scoredTypes: ScoredArticleType[]) =>
  Array.from(
    new Set(scoredTypes.flatMap((scoredType) => scoredType.matchedKeywords)),
  );

const weightedScoreRule = (article: ClassifiableArticle): RuleMatch & {
  classificationScores: ScoredArticleType[];
} => {
  const content = article.content || "";
  const scoredTypes = scoreAllArticleTypes(content);
  const totalWeightedScore = scoredTypes.reduce(
    (total, scoredType) => total + scoredType.weight,
    0,
  );
  const winner = getWinningScore(scoredTypes);

  if (!totalWeightedScore || !winner?.weight) {
    return {
      articleType: "misc",
      confidence: 0,
      matchedRule: "fallback",
      matchedSignals: [],
      classificationMethod: "fallback",
      classificationScores: scoredTypes,
    };
  }

  const sortedScores = [...scoredTypes].sort(
    (first, second) => second.weight - first.weight,
  );
  const secondScore = sortedScores[1]?.weight || 0;
  const confidenceDiagnostics = calculateCalibratedConfidence({
    winnerScore: winner.weight,
    secondScore,
    totalScore: totalWeightedScore,
    matchedRule: "weighted-score",
    method: "weighted-score",
    category: winner.articleType,
    matchedKeywords: winner.matchedKeywords,
  });
  const confidence = confidenceDiagnostics.calibratedConfidence;
  const minimumConfidenceThreshold =
    CATEGORY_RULES[winner.articleType].minimumConfidenceThreshold;

  if (confidence < minimumConfidenceThreshold) {
    return {
      articleType: "misc",
      confidence,
      matchedRule: "below-confidence-threshold",
      matchedSignals: scoredTypes.flatMap((scoredType) => scoredType.matchedSignals),
      classificationMethod: "fallback",
      confidenceDiagnostics,
      classificationScores: scoredTypes,
    };
  }

  return {
    articleType: winner.articleType,
    confidence,
    matchedRule: "weighted-score",
    matchedSignals: scoredTypes.flatMap((scoredType) => scoredType.matchedSignals),
    classificationMethod: "weighted-score",
    confidenceDiagnostics,
    classificationScores: scoredTypes,
  };
};

const classifyArticle = <TArticle extends ClassifiableArticle>(
  article: TArticle,
): ClassifiedArticle & TArticle => {
  const structureMatch = structureRule(article);
  const patternMatch = structureMatch ? null : patternRule(article);
  const result = structureMatch || patternMatch || weightedScoreRule(article);
  const classificationScores =
    "classificationScores" in result
      ? result.classificationScores
      : scoreAllArticleTypes(article.content || "");
  const winnerScore =
    classificationScores.find(
      (scoredType) => scoredType.articleType === result.articleType,
    )?.weight || 0;
  const sortedClassificationScores = [...classificationScores].sort(
    (first, second) => second.weight - first.weight,
  );
  const confidenceDiagnostics =
    result.confidenceDiagnostics ||
    calculateCalibratedConfidence({
      winnerScore,
      secondScore: sortedClassificationScores[1]?.weight || 0,
      totalScore: classificationScores.reduce(
        (total, scoredType) => total + scoredType.weight,
        0,
      ),
      matchedRule: result.matchedRule,
      method: result.classificationMethod,
      category: result.articleType,
      matchedKeywords: getMatchedKeywords(classificationScores),
      existingConfidence: result.confidence,
    });
  const matchedKeywords = getMatchedKeywords(classificationScores);
  const matchedRules = Array.from(
    new Set([result.matchedRule, ...result.matchedSignals].filter(Boolean)),
  );
  const suggestion = suggestCategoryForMisc(article.content || "");

  return {
    ...article,
    articleType: result.articleType,
    confidence: result.confidence,
    matchedSignals: result.matchedSignals,
    matchedKeywords,
    matchedRules,
    weightedScore: winnerScore,
    classificationMethod: result.classificationMethod,
    confidenceDiagnostics,
    matchedRule: result.matchedRule,
    classificationScores,
    diagnostics:
      result.articleType === "misc"
        ? {
            suggestedCategory: suggestion.suggestedCategory,
            suggestedConfidence: suggestion.confidence,
            matchedKeywords: suggestion.matchedKeywords,
          }
        : undefined,
  };
};

const formatArticleTypeLabel = (articleType: ArticleType) =>
  CATEGORY_RULES[articleType]?.displayName ||
  articleType
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const printArticleClassifierReport = (
  articles: readonly (ClassifiedArticle & {
    matchedRule?: string;
    classificationScores?: ScoredArticleType[];
  })[],
) => {
  console.log("========================");
  console.log("ARTICLE CLASSIFIER");
  console.log("========================");
  articles.forEach((article) => {
    console.log(article.articleLabel);
    console.log("");
    console.log("Method");
    console.log(article.classificationMethod);
    console.log("");
    console.log("Matched Rule");
    console.log(article.matchedRule || "none");
    console.log("");
    if (article.classificationMethod === "weighted-score") {
      (article.classificationScores || [])
        .filter((scoredType) => scoredType.weight > 0)
        .forEach((scoredType) => {
          console.log(`${formatArticleTypeLabel(scoredType.articleType)} Weight:`);
          console.log(scoredType.weight);
          console.log("");
        });

      if (article.confidenceDiagnostics) {
        console.log("Winner Score:");
        console.log(article.confidenceDiagnostics.winnerScore);
        console.log("Second Score:");
        console.log(article.confidenceDiagnostics.secondScore);
        console.log("Total Score:");
        console.log(article.confidenceDiagnostics.totalScore);
        console.log("");
        console.log("Dominance:");
        console.log(article.confidenceDiagnostics.dominance.toFixed(2));
        console.log("Margin:");
        console.log(article.confidenceDiagnostics.margin.toFixed(2));
        console.log("Strength:");
        console.log(article.confidenceDiagnostics.strength.toFixed(2));
        console.log("");
        console.log("Calibrated Confidence:");
        console.log(article.confidenceDiagnostics.calibratedConfidence.toFixed(2));
        console.log("");
      }
    }
    console.log("Winner");
    console.log(article.articleType);
    console.log("");
    console.log("Confidence");
    console.log(article.confidence.toFixed(2));
    console.log("--------------------------------------------------------");
  });
  console.log("========================");
};

export function classifyArticles<TArticle extends ClassifiableArticle>(
  articles: readonly TArticle[],
) {
  const classifiedArticles = articles.map((article) => classifyArticle(article));

  printArticleClassifierReport(classifiedArticles);
  printClassifierCoverageReport(classifiedArticles);

  return classifiedArticles;
}
