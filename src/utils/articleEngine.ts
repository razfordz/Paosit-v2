export interface ArticleMarker {
  label: string;
  numberText: string;
  startIndex: number;
  endIndex: number;
}

export interface RejectedArticleMarker {
  label: string;
  reason: string;
}

export interface ArticleMarkerDetectionResult {
  acceptedMarkers: ArticleMarker[];
  rejectedMarkers: RejectedArticleMarker[];
}

export interface SplitArticleResult {
  articleNumber: string;
  title: string;
  text: string;
}

const ARTICLE_MARKER_PATTERN = /^\s*มาตรา\s*([๐-๙0-9]+(?:\/[๐-๙0-9]+)?)/gmu;
const NOTE_PATTERN = /หมายเหตุ/u;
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

const hasTooManyConsecutiveDigits = (articleNumber: string) =>
  normalizeArticleNumber(articleNumber).replace(/\//g, "").length > 3 ||
  normalizeArticleNumber(articleNumber).split("/").some((part) => part.length > 3);

const normalizeMarkerLabel = (markerText: string, numberText: string) =>
  markerText.includes(" ") ? markerText.replace(/\s+/g, " ") : `มาตรา ${numberText}`;

const printArticleEngineReport = ({
  acceptedMarkers,
  rejectedMarkers,
}: ArticleMarkerDetectionResult) => {
  console.log("========================");
  console.log("ARTICLE ENGINE");
  console.log("========================");
  console.log("Accepted Headers:");
  if (acceptedMarkers.length) {
    acceptedMarkers.forEach((marker) => console.log(marker.label));
  } else {
    console.log("None");
  }

  console.log("Rejected Invalid Numbers:");
  if (rejectedMarkers.length) {
    rejectedMarkers.forEach((marker) =>
      console.log(`${marker.label} Reason: ${marker.reason}`),
    );
  } else {
    console.log("None");
  }

  console.log(`Total Accepted: ${acceptedMarkers.length}`);
  console.log(`Total Rejected: ${rejectedMarkers.length}`);
  console.log("========================");
};

export function detectArticleMarkers(
  text?: string | null,
): ArticleMarkerDetectionResult {
  const mainText = getTextBeforeNotes(text || "");
  const acceptedMarkers: ArticleMarker[] = [];
  const rejectedMarkers: RejectedArticleMarker[] = [];

  Array.from(mainText.matchAll(ARTICLE_MARKER_PATTERN)).forEach((match) => {
    const markerText = match[0];
    const numberText = match[1];
    const startIndex = match.index || 0;
    const endIndex = startIndex + markerText.length;
    const label = normalizeMarkerLabel(markerText, numberText);

    if (hasTooManyConsecutiveDigits(numberText)) {
      rejectedMarkers.push({
        label,
        reason: "invalid article number",
      });
      return;
    }

    acceptedMarkers.push({
      label,
      numberText,
      startIndex,
      endIndex,
    });
  });

  acceptedMarkers.sort((first, second) => first.startIndex - second.startIndex);

  const result = {
    acceptedMarkers,
    rejectedMarkers,
  };

  printArticleEngineReport(result);

  return result;
}

export function splitArticlesByMarkers(text?: string | null): SplitArticleResult[] {
  const mainText = getTextBeforeNotes(text || "");
  const { acceptedMarkers } = detectArticleMarkers(mainText);

  return acceptedMarkers.map((marker, index) => {
    const nextMarker = acceptedMarkers[index + 1];
    const contentEnd = nextMarker ? nextMarker.startIndex : mainText.length;

    return {
      articleNumber: marker.numberText,
      title: marker.label,
      text: mainText.slice(marker.startIndex, contentEnd).trim(),
    };
  });
}
