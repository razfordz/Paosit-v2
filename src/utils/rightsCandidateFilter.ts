interface RightsCandidateArticle {
  articleNumber?: string;
  articleLabel?: string;
  title?: string;
  content: string;
  [key: string]: unknown;
}

interface RightsCandidateDiagnostic {
  articleLabel: string;
  score: number;
  result: "candidate" | "skipped";
  reasons: string[];
}

const POSITIVE_SIGNALS = [
  "ผู้สูงอายุมีสิทธิ",
  "มีสิทธิได้รับ",
  "มีสิทธิ",
  "ได้รับการ",
  "ให้ได้รับ",
  "ได้รับ",
  "การช่วยเหลือ",
  "การคุ้มครอง",
  "การส่งเสริม",
  "การสนับสนุน",
  "เบี้ยยังชีพ",
  "เงินสงเคราะห์",
  "ลดหย่อน",
  "ยกเว้น",
  "สวัสดิการ",
  "สิทธิประโยชน์",
];

const NEGATIVE_SIGNALS = [
  "คณะกรรมการ",
  "ประธานกรรมการ",
  "เลขานุการ",
  "กรรมการ",
  "อำนาจหน้าที่",
  "แต่งตั้ง",
  "ประชุม",
  "กองทุน",
  "งบประมาณ",
  "ระเบียบ",
  "รายงาน",
  "บริหาร",
  "วาระ",
];

const countOccurrences = (text: string, signal: string) => {
  if (!signal) {
    return 0;
  }

  return text.split(signal).length - 1;
};

const getArticleLabel = (article: RightsCandidateArticle) =>
  article.articleLabel ||
  article.title ||
  (article.articleNumber ? `มาตรา ${article.articleNumber}` : "ไม่ทราบมาตรา");

const scoreArticle = (article: RightsCandidateArticle) => {
  const content = article.content || "";
  const reasons: string[] = [];
  let score = 0;

  POSITIVE_SIGNALS.forEach((signal) => {
    const count = countOccurrences(content, signal);

    if (count > 0) {
      score += count;
      reasons.push(signal);
    }
  });

  NEGATIVE_SIGNALS.forEach((signal) => {
    const count = countOccurrences(content, signal);

    if (count > 0) {
      score -= count;
      reasons.push(signal);
    }
  });

  return {
    score,
    reasons,
  };
};

const printRightsCandidateFilterReport = <TArticle extends RightsCandidateArticle>({
  candidateArticles,
  skippedArticles,
  diagnostics,
}: {
  candidateArticles: readonly TArticle[];
  skippedArticles: readonly TArticle[];
  diagnostics: readonly RightsCandidateDiagnostic[];
}) => {
  console.log("========================");
  console.log("RIGHTS CANDIDATE FILTER");
  console.log("========================");
  console.log("Candidate Articles:");
  if (candidateArticles.length) {
    candidateArticles.forEach((article) => console.log(getArticleLabel(article)));
  } else {
    console.log("None");
  }
  console.log("");
  console.log("Skipped Articles:");
  if (skippedArticles.length) {
    skippedArticles.forEach((article) => console.log(getArticleLabel(article)));
  } else {
    console.log("None");
  }
  console.log("");
  console.log("Diagnostics:");
  diagnostics.forEach((diagnostic) => {
    const scoreLabel =
      diagnostic.score > 0 ? `+${diagnostic.score}` : `${diagnostic.score}`;
    console.log(diagnostic.articleLabel);
    console.log(`Score: ${scoreLabel}`);
    console.log(`Result: ${diagnostic.result}`);
    console.log(`Reasons: ${diagnostic.reasons.join(", ") || "None"}`);
    console.log("--------------------------------");
  });
  console.log("========================");
};

export function filterRightsCandidateArticles<
  TArticle extends RightsCandidateArticle,
>(articles: readonly TArticle[]) {
  const candidateArticles: TArticle[] = [];
  const skippedArticles: TArticle[] = [];
  const diagnostics: RightsCandidateDiagnostic[] = [];

  articles.forEach((article) => {
    const { score, reasons } = scoreArticle(article);
    const result = score >= 2 ? "candidate" : "skipped";

    if (result === "candidate") {
      candidateArticles.push(article);
    } else {
      skippedArticles.push(article);
    }

    diagnostics.push({
      articleLabel: getArticleLabel(article),
      score,
      result,
      reasons,
    });
  });

  printRightsCandidateFilterReport({
    candidateArticles,
    skippedArticles,
    diagnostics,
  });

  return {
    candidateArticles,
    skippedArticles,
    diagnostics,
  };
}
