export interface LegalStructureFormatResult {
  formattedText: string;
  insertedNewlines: number;
  detectedArticleHeaders: string[];
  insertedHeaders: string[];
  skippedInlineReferences: string[];
}

const ARTICLE_CANDIDATE_PATTERN = /มาตรา\s*([๐-๙0-9]+(?:\/[๐-๙0-9]+)?)/gu;
const INLINE_REFERENCE_CONTEXT_PATTERN = /(ตาม|แห่ง|ใน|อ้างอิง)/u;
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

const getSample = (text: string) => (text || "").slice(0, 300);

const normalizeArticleNumber = (articleNumber: string) =>
  articleNumber.replace(/[๐-๙]/g, (digit) => THAI_DIGIT_MAP[digit] || digit);

const hasInvalidArticleNumber = (articleNumber: string) =>
  normalizeArticleNumber(articleNumber).replace(/\//g, "").length > 3 ||
  normalizeArticleNumber(articleNumber).split("/").some((part) => part.length > 3);

const normalizeArticleHeader = (markerText: string, articleNumber: string) =>
  markerText.includes(" ") ? markerText.replace(/\s+/g, " ") : `มาตรา ${articleNumber}`;

const getLineStartIndex = (text: string, index: number) => {
  const newlineIndex = text.lastIndexOf("\n", index - 1);

  return newlineIndex === -1 ? 0 : newlineIndex + 1;
};

const isAlreadyAtLineStart = (text: string, index: number) => {
  const lineStartIndex = getLineStartIndex(text, index);
  const textBeforeMarkerOnLine = text.slice(lineStartIndex, index);

  return textBeforeMarkerOnLine.trim().length === 0;
};

const isInlineReference = (text: string, index: number) => {
  const compactTextBeforeMarker = text
    .slice(Math.max(0, index - 20), index)
    .replace(/\s+/g, "");

  return INLINE_REFERENCE_CONTEXT_PATTERN.test(compactTextBeforeMarker);
};

const printFormatterReport = ({
  beforeText,
  result,
}: {
  beforeText: string;
  result: LegalStructureFormatResult;
}) => {
  console.log("========================");
  console.log("LEGAL STRUCTURE FORMATTER");
  console.log("========================");
  console.log(`Inserted Newlines: ${result.insertedNewlines}`);
  console.log(
    `Detected Article Headers: ${
      result.detectedArticleHeaders.join(", ") || "None"
    }`,
  );
  console.log(
    `Inserted Headers: ${result.insertedHeaders.join(", ") || "None"}`,
  );
  console.log(
    `Skipped Inline References: ${
      result.skippedInlineReferences.join(", ") || "None"
    }`,
  );
  console.log(`Before Sample: ${getSample(beforeText)}`);
  console.log(`After Sample: ${getSample(result.formattedText)}`);
  console.log("========================");
};

export function formatLegalStructure(
  text?: string | null,
): LegalStructureFormatResult {
  const safeText = text || "";
  const insertIndexes = new Set<number>();
  const detectedArticleHeaders: string[] = [];
  const insertedHeaders: string[] = [];
  const skippedInlineReferences: string[] = [];

  Array.from(safeText.matchAll(ARTICLE_CANDIDATE_PATTERN)).forEach((match) => {
    const markerText = match[0];
    const articleNumber = match[1];
    const index = match.index || 0;
    const header = normalizeArticleHeader(markerText, articleNumber);

    if (hasInvalidArticleNumber(articleNumber)) {
      return;
    }

    if (isInlineReference(safeText, index)) {
      skippedInlineReferences.push(header);
      return;
    }

    detectedArticleHeaders.push(header);

    if (!isAlreadyAtLineStart(safeText, index)) {
      insertIndexes.add(index);
      insertedHeaders.push(header);
    }
  });

  let formattedText = "";
  let cursor = 0;

  Array.from(insertIndexes)
    .sort((first, second) => first - second)
    .forEach((index) => {
      formattedText += safeText.slice(cursor, index);
      formattedText += "\n\n";
      cursor = index;
    });

  formattedText += safeText.slice(cursor);

  const result = {
    formattedText,
    insertedNewlines: insertIndexes.size * 2,
    detectedArticleHeaders,
    insertedHeaders,
    skippedInlineReferences,
  };

  printFormatterReport({
    beforeText: safeText,
    result,
  });

  return result;
}
