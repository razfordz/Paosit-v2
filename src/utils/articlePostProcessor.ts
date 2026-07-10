export interface PostProcessableArticle {
  articleNumber: string;
  text: string;
  startIndex?: number;
  [key: string]: unknown;
}

const THAI_DIGIT_MAP: Record<string, string> = {
  "๐": "0",
  "๑": "1",
  "๒": "2",
  "๓": "3",
  "๔": "4",
  "๕": "5",
  "๖": "6",
  "๗": "7",
  "๘": "8",
  "๙": "9",
};

const normalizeArticleNumber = (articleNumber: string) =>
  (articleNumber || "")
    .replace(/^มาตรา\s*/u, "")
    .replace(/[๐-๙]/g, (digit) => THAI_DIGIT_MAP[digit] || digit)
    .trim();

const getArticleSortKey = (articleNumber: string) =>
  normalizeArticleNumber(articleNumber)
    .split("/")
    .map((part) => Number.parseInt(part, 10) || 0);

const compareArticleNumbers = (
  firstArticle: PostProcessableArticle,
  secondArticle: PostProcessableArticle,
) => {
  const firstKey = getArticleSortKey(firstArticle.articleNumber);
  const secondKey = getArticleSortKey(secondArticle.articleNumber);
  const maxLength = Math.max(firstKey.length, secondKey.length);

  for (let index = 0; index < maxLength; index += 1) {
    const first = firstKey[index] || 0;
    const second = secondKey[index] || 0;

    if (first !== second) {
      return first - second;
    }
  }

  return (firstArticle.startIndex || 0) - (secondArticle.startIndex || 0);
};

const getDisplayArticleNumber = (articleNumber: string) =>
  articleNumber.startsWith("มาตรา") ? articleNumber : `มาตรา ${articleNumber}`;

const printPostProcessorReport = ({
  beforeCount,
  afterCount,
  removedDuplicates,
}: {
  beforeCount: number;
  afterCount: number;
  removedDuplicates: string[];
}) => {
  console.log("========================");
  console.log("ARTICLE POST PROCESSOR");
  console.log("========================");
  console.log(`Before: ${beforeCount}`);
  console.log(`After: ${afterCount}`);
  console.log("Removed duplicates:");
  if (removedDuplicates.length) {
    removedDuplicates.forEach((articleNumber) => console.log(articleNumber));
  } else {
    console.log("None");
  }
  console.log("========================");
};

export function postProcessArticles<TArticle extends PostProcessableArticle>(
  articles: readonly TArticle[],
): TArticle[] {
  const articlesByNumber = new Map<string, TArticle>();
  const removedDuplicates = new Set<string>();

  articles.forEach((article) => {
    const articleKey = normalizeArticleNumber(article.articleNumber);
    const existingArticle = articlesByNumber.get(articleKey);

    if (!existingArticle) {
      articlesByNumber.set(articleKey, article);
      return;
    }

    removedDuplicates.add(getDisplayArticleNumber(article.articleNumber));

    const currentLength = (article.text || "").length;
    const existingLength = (existingArticle.text || "").length;

    if (currentLength > existingLength) {
      articlesByNumber.set(articleKey, article);
    }
  });

  const processedArticles = Array.from(articlesByNumber.values()).sort(
    compareArticleNumbers,
  );

  printPostProcessorReport({
    beforeCount: articles.length,
    afterCount: processedArticles.length,
    removedDuplicates: Array.from(removedDuplicates),
  });

  return processedArticles;
}
