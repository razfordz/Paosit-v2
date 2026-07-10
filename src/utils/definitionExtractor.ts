export interface LegalDefinition {
  term: string;
  meaning: string;
  sourceArticle: string;
}

interface DefinitionArticleInput {
  articleNumber?: string;
  articleLabel?: string;
  title?: string;
  content: string;
}

const DEFINITION_PATTERN =
  /[“"]([^”"]+)[”"]\s*(?:ให้)?หมายความว่า\s*([\s\S]*?)(?=\s*[“"][^”"]+[”"]\s*(?:ให้)?หมายความว่า|\s*$)/gu;

const normalizeMeaning = (meaning: string) =>
  meaning.replace(/\s+/g, " ").trim();

const getArticleLabel = (article: DefinitionArticleInput) =>
  article.articleLabel ||
  article.title ||
  (article.articleNumber ? `มาตรา ${article.articleNumber}` : "ไม่ทราบมาตรา");

const printDefinitionReport = ({
  articles,
  definitions,
}: {
  articles: readonly DefinitionArticleInput[];
  definitions: readonly LegalDefinition[];
}) => {
  console.log("========================");
  console.log("DEFINITION EXTRACTOR");
  console.log("========================");
  console.log("Scanning Articles:");
  if (articles.length) {
    articles.forEach((article) => console.log(getArticleLabel(article)));
  } else {
    console.log("None");
  }
  console.log("");
  console.log("Definitions Found:");

  if (!definitions.length) {
    console.log("None");
  } else {
    definitions.forEach((definition) => console.log(definition.term));
  }

  console.log(`Total Definitions: ${definitions.length}`);
  console.log("========================");
};

export function extractDefinitions(
  articles: readonly DefinitionArticleInput[],
): LegalDefinition[] {
  const definitions = articles.flatMap((article) =>
    Array.from(article.content.matchAll(DEFINITION_PATTERN), (match) => ({
      term: match[1].trim(),
      meaning: normalizeMeaning(match[2]),
      sourceArticle: getArticleLabel(article),
    })).filter((definition) => definition.term && definition.meaning),
  );

  printDefinitionReport({
    articles,
    definitions,
  });

  return definitions;
}
