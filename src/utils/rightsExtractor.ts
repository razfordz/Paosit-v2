export interface LegalRight {
  itemNumber: string;
  title: string;
  sourceArticle: string;
}

interface RightsArticleInput {
  articleNumber?: string;
  articleLabel?: string;
  title?: string;
  content: string;
}

const RIGHTS_ITEM_PATTERN =
  /\(([0-9๐-๙]+)\)\s*([\s\S]*?)(?=\s*\([0-9๐-๙]+\)\s*|$)/gu;
const THAI_NUMBERED_LINE_PATTERN =
  /(?:^|\n)\s*([0-9๐-๙]+)[.)]?\s+([^\n]+)/gu;
const RIGHTS_WORDING_PATTERN =
  /(ผู้สูงอายุมีสิทธิ[^.๚๛\n]*|ให้ได้รับ[^.๚๛\n]*|ย่อมได้รับ[^.๚๛\n]*|มีสิทธิได้รับ[^.๚๛\n]*|ได้รับการ[^.๚๛\n]*|มีสิทธิ[^.๚๛\n]*|ให้รัฐ[^.๚๛\n]*)/gu;

const normalizeRightTitle = (title: string) =>
  title.replace(/\s+/g, " ").trim();

const getArticleLabel = (article: RightsArticleInput) =>
  article.articleLabel ||
  article.title ||
  (article.articleNumber ? `มาตรา ${article.articleNumber}` : "ไม่ทราบมาตรา");

const dedupeRights = (rights: readonly LegalRight[]) => {
  const seenRights = new Set<string>();

  return rights.filter((right) => {
    const key = `${right.sourceArticle}|${right.itemNumber}|${right.title}`;

    if (seenRights.has(key)) {
      return false;
    }

    seenRights.add(key);
    return true;
  });
};

const extractRightsFromArticle = (article: RightsArticleInput) => {
  const sourceArticle = getArticleLabel(article);
  const numberedRights = Array.from(
    article.content.matchAll(RIGHTS_ITEM_PATTERN),
    (match) => ({
      itemNumber: match[1].trim(),
      title: normalizeRightTitle(match[2]),
      sourceArticle,
    }),
  );
  const lineRights = Array.from(
    article.content.matchAll(THAI_NUMBERED_LINE_PATTERN),
    (match) => ({
      itemNumber: match[1].trim(),
      title: normalizeRightTitle(match[2]),
      sourceArticle,
    }),
  );
  const wordingRights = Array.from(
    article.content.matchAll(RIGHTS_WORDING_PATTERN),
    (match, index) => ({
      itemNumber: `${index + 1}`,
      title: normalizeRightTitle(match[1]),
      sourceArticle,
    }),
  );

  return [...numberedRights, ...lineRights, ...wordingRights].filter(
    (right) => right.itemNumber && right.title,
  );
};

const printRightsReport = ({
  articles,
  rights,
}: {
  articles: readonly RightsArticleInput[];
  rights: readonly LegalRight[];
}) => {
  console.log("========================");
  console.log("RIGHTS EXTRACTOR");
  console.log("========================");
  console.log("Scanning Articles:");
  if (articles.length) {
    articles.forEach((article) => console.log(getArticleLabel(article)));
  } else {
    console.log("None");
  }
  console.log("");
  console.log("Rights Found:");

  if (!rights.length) {
    console.log("None");
  } else {
    rights.forEach((right) => {
      console.log(right.sourceArticle);
      console.log(`• ${right.title}`);
    });
  }

  console.log(`Total Rights: ${rights.length}`);
  console.log("========================");
};

export function extractRights(articles: readonly RightsArticleInput[]): LegalRight[] {
  const rights = dedupeRights(
    articles.flatMap((article) => extractRightsFromArticle(article)),
  );

  printRightsReport({
    articles,
    rights,
  });

  return rights;
}
