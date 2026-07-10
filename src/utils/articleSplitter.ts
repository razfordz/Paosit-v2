import { detectArticleMarkers, splitArticlesByMarkers } from "./articleEngine";
import { postProcessArticles } from "./articlePostProcessor";

export interface ArticleSection {
  articleNumber: string;
  title: string;
  content: string;
}

const printArticleReport = (articles: readonly ArticleSection[]) => {
  console.log("Articles Found:");

  if (!articles.length) {
    console.log("None");
    console.log("Total Articles: 0");
    return;
  }

  articles.forEach((article) => console.log(article.title));
  console.log(`Total Articles: ${articles.length}`);
};

const printCandidateReport = ({
  acceptedMarkers,
  rejectedMarkers,
}: ReturnType<typeof detectArticleMarkers>) => {
  console.log("Accepted:");
  if (acceptedMarkers.length) {
    acceptedMarkers.forEach((marker) => console.log(marker.label));
  } else {
    console.log("None");
  }

  console.log("Rejected:");
  if (rejectedMarkers.length) {
    rejectedMarkers.forEach((marker) =>
      console.log(`${marker.label}: ${marker.reason}`),
    );
  } else {
    console.log("None");
  }
};

export function splitTextByArticles(cleanedText: string): ArticleSection[] {
  const markerReport = detectArticleMarkers(cleanedText);
  const splitArticles = splitArticlesByMarkers(cleanedText);

  const postProcessedArticles = postProcessArticles(
    splitArticles.map((article, index) => ({
      ...article,
      startIndex: markerReport.acceptedMarkers[index]?.startIndex || 0,
    })),
  );

  const articles = postProcessedArticles.map((article) => {
    const marker = markerReport.acceptedMarkers.find(
      (acceptedMarker) => acceptedMarker.startIndex === article.startIndex,
    );

    return {
      articleNumber: marker?.numberText || article.articleNumber,
      title: marker?.label || article.title,
      content: article.text,
    };
  });

  printCandidateReport(markerReport);
  printArticleReport(articles);

  return articles;
}
