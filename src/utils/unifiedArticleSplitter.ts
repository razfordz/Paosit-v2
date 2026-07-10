export interface UnifiedArticleSection {
  articleNumber: string;
  articleLabel: string;
  content: string;
  startIndex: number;
  endIndex: number;
}

interface ArticleMarker {
  label: string;
  numberText: string;
  startIndex: number;
  endIndex: number;
}

interface ArticleMarkerDetectionReport {
  detectedRawMatches: number;
  acceptedMarkers: ArticleMarker[];
  rejectedInlineReferences: string[];
}

const ARTICLE_MARKER_PATTERN = /มาตรา\s*([๐-๙0-9]+(?:\/[๐-๙0-9]+)?)/gu;
const NOTE_PATTERN = /หมายเหตุ/u;
const INLINE_REFERENCE_CONTEXT_PATTERN =
  /(ตาม|แห่ง|ใน|อ้างอิง|ไว้ใน|ให้นำ|ให้นํา|ตามที่บัญญัติไว้ใน)$/u;
const LEGAL_TRANSITION_CONTEXT_PATTERN =
  /(ดังต่อไปนี้|ให้ตราพระราชบัญญัติขึ้นไว้|ให้ตราพระราชบัญญัติขึ้นไว|ประกาศว่า)$/u;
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

const getTextBeforeNotes = (text: string) => {
  const noteMatch = NOTE_PATTERN.exec(text || "");

  return noteMatch ? (text || "").slice(0, noteMatch.index) : text || "";
};

const normalizeArticleNumber = (articleNumber: string) =>
  articleNumber.replace(/[๐-๙]/g, (digit) => THAI_DIGIT_MAP[digit] || digit);

const getArticleSortKey = (articleNumber: string) =>
  normalizeArticleNumber(articleNumber)
    .split("/")
    .map((part) => Number.parseInt(part, 10) || 0);

const compareArticleNumbers = (
  firstArticle: UnifiedArticleSection,
  secondArticle: UnifiedArticleSection,
) => {
  const firstKey = getArticleSortKey(firstArticle.articleNumber);
  const secondKey = getArticleSortKey(secondArticle.articleNumber);
  const maxLength = Math.max(firstKey.length, secondKey.length);

  for (let index = 0; index < maxLength; index += 1) {
    const first = firstKey[index] ?? -1;
    const second = secondKey[index] ?? -1;

    if (first !== second) {
      return first - second;
    }
  }

  return firstArticle.startIndex - secondArticle.startIndex;
};

const normalizeMarkerLabel = (markerText: string, numberText: string) =>
  markerText.includes(" ") ? markerText.replace(/\s+/g, " ") : `มาตรา ${numberText}`;

const hasInvalidArticleNumber = (articleNumber: string) =>
  normalizeArticleNumber(articleNumber).replace(/\//g, "").length > 3 ||
  normalizeArticleNumber(articleNumber).split("/").some((part) => part.length > 3);

const compactContext = (value: string) => value.replace(/\s+/g, "");

const getPreviousContext = (text: string, startIndex: number) =>
  text.slice(Math.max(0, startIndex - 30), startIndex);

const isLineStartHeader = (text: string, startIndex: number) => {
  const previousNewlineIndex = text.lastIndexOf("\n", startIndex - 1);
  const lineStartIndex = previousNewlineIndex === -1 ? 0 : previousNewlineIndex + 1;
  const textBeforeMarkerOnLine = text.slice(lineStartIndex, startIndex);

  return textBeforeMarkerOnLine.trim().length === 0;
};

const getInlineReferenceReason = (text: string, startIndex: number) => {
  const previousContext = compactContext(getPreviousContext(text, startIndex));
  const match = previousContext.match(INLINE_REFERENCE_CONTEXT_PATTERN);

  return match ? `${match[1]}มาตรา` : "";
};

const hasLegalTransitionContext = (text: string, startIndex: number) =>
  LEGAL_TRANSITION_CONTEXT_PATTERN.test(
    compactContext(text.slice(Math.max(0, startIndex - 80), startIndex)),
  );

const isAcceptableInlineHeader = (text: string, startIndex: number) => {
  if (startIndex === 0 || isLineStartHeader(text, startIndex)) {
    return true;
  }

  if (getInlineReferenceReason(text, startIndex)) {
    return false;
  }

  return true;
};

const detectUnifiedArticleMarkers = (text: string): ArticleMarkerDetectionReport => {
  const rejectedInlineReferences: string[] = [];
  const rawMatches = Array.from(text.matchAll(ARTICLE_MARKER_PATTERN));
  let debugCount = 0;
  const acceptedMarkers = rawMatches
    .map((match) => {
      const markerText = match[0];
      const numberText = match[1];
      const startIndex = match.index || 0;

      return {
        label: normalizeMarkerLabel(markerText, numberText),
        numberText,
        startIndex,
        endIndex: startIndex + markerText.length,
      };
    })
    .filter((marker) => {
      const previousContext = getPreviousContext(text, marker.startIndex);
      let decision = "ACCEPT";
      let reason = "valid article header";

      if (hasInvalidArticleNumber(marker.numberText)) {
        rejectedInlineReferences.push(marker.label);
        decision = "REJECT";
        reason = "invalid article number";
        if (debugCount < 10) {
          console.log("Previous Context:");
          console.log(previousContext);
          console.log("Decision:");
          console.log(decision);
          console.log("Reason:");
          console.log(reason);
          debugCount += 1;
        }
        return false;
      }

      if (!isAcceptableInlineHeader(text, marker.startIndex)) {
        rejectedInlineReferences.push(marker.label);
        decision = "REJECT";
        reason =
          getInlineReferenceReason(text, marker.startIndex) ||
          "not line-start or legal transition header";
        if (debugCount < 10) {
          console.log("Previous Context:");
          console.log(previousContext);
          console.log("Decision:");
          console.log(decision);
          console.log("Reason:");
          console.log(reason);
          debugCount += 1;
        }
        return false;
      }

      if (debugCount < 10) {
        console.log("Previous Context:");
        console.log(previousContext);
        console.log("Decision:");
        console.log(decision);
        console.log("Reason:");
        console.log(reason);
        debugCount += 1;
      }

      return true;
    })
    .sort((first, second) => first.startIndex - second.startIndex);

  return {
    detectedRawMatches: rawMatches.length,
    acceptedMarkers,
    rejectedInlineReferences,
  };
};

const dedupeArticles = (articles: readonly UnifiedArticleSection[]) => {
  const articleMap = new Map<string, UnifiedArticleSection>();
  const removedArticleLabels = new Set<string>();

  articles.forEach((article) => {
    const articleKey = normalizeArticleNumber(article.articleNumber);
    const existingArticle = articleMap.get(articleKey);

    if (!existingArticle) {
      articleMap.set(articleKey, article);
      return;
    }

    removedArticleLabels.add(article.articleLabel);

    if (article.content.length > existingArticle.content.length) {
      articleMap.set(articleKey, article);
    }
  });

  return {
    uniqueArticles: Array.from(articleMap.values()).sort(compareArticleNumbers),
    removedArticleLabels: Array.from(removedArticleLabels),
  };
};

const printUnifiedArticleSplitterReport = ({
  detectedRawMatches,
  acceptedHeaders,
  rejectedInlineReferences,
  rawArticles,
  uniqueArticles,
  removedArticleLabels,
}: {
  detectedRawMatches: number;
  acceptedHeaders: readonly string[];
  rejectedInlineReferences: readonly string[];
  rawArticles: readonly UnifiedArticleSection[];
  uniqueArticles: readonly UnifiedArticleSection[];
  removedArticleLabels: readonly string[];
}) => {
  console.log("========================");
  console.log("UNIFIED ARTICLE SPLITTER");
  console.log("========================");
  console.log(`Detected Raw Matches: ${detectedRawMatches}`);
  console.log("Accepted Headers:");
  if (acceptedHeaders.length) {
    acceptedHeaders.forEach((articleLabel) => console.log(articleLabel));
  } else {
    console.log("None");
  }
  console.log("Rejected Inline References:");
  if (rejectedInlineReferences.length) {
    rejectedInlineReferences.forEach((articleLabel) => console.log(articleLabel));
  } else {
    console.log("None");
  }
  console.log(`Raw Articles: ${rawArticles.length}`);
  console.log(`Unique Articles: ${uniqueArticles.length}`);
  console.log(`Duplicates Removed: ${rawArticles.length - uniqueArticles.length}`);
  console.log("Removed:");
  if (removedArticleLabels.length) {
    removedArticleLabels.forEach((articleLabel) => console.log(articleLabel));
  } else {
    console.log("None");
  }
  console.log("Final Articles:");
  uniqueArticles.forEach((article) => console.log(article.articleLabel));
  console.log("========================");
};

export function splitUnifiedArticles(
  text?: string | null,
): UnifiedArticleSection[] {
  const safeText = getTextBeforeNotes(text || "");
  const markerReport = detectUnifiedArticleMarkers(safeText);
  const acceptedMarkers = markerReport.acceptedMarkers;
  const rawArticles = acceptedMarkers.map((marker, index) => {
    const nextMarker = acceptedMarkers[index + 1];
    const endIndex = nextMarker ? nextMarker.startIndex : safeText.length;

    return {
      articleNumber: marker.numberText,
      articleLabel: marker.label,
      content: safeText.slice(marker.startIndex, endIndex).trim(),
      startIndex: marker.startIndex,
      endIndex,
    };
  });
  const { uniqueArticles, removedArticleLabels } = dedupeArticles(rawArticles);

  printUnifiedArticleSplitterReport({
    detectedRawMatches: markerReport.detectedRawMatches,
    acceptedHeaders: acceptedMarkers.map((marker) => marker.label),
    rejectedInlineReferences: markerReport.rejectedInlineReferences,
    rawArticles,
    uniqueArticles,
    removedArticleLabels,
  });

  return uniqueArticles;
}
