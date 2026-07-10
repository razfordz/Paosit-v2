const MAX_RELEVANT_OCR_LENGTH = 6000;
const MIN_RELEVANT_OCR_LENGTH = 1500;

const POSITIVE_KEYWORDS = [
  "หลักเกณฑ์",
  "เงื่อนไข",
  "ผู้มีสิทธิ์",
  "กรณี",
  "ต้อง",
  "ให้",
  "ได้รับ",
  "มีสิทธิ์",
  "เงินช่วยเหลือ",
  "จำนวนเงิน",
  "บาท",
  "อายุ",
  "รายได้",
  "จังหวัด",
  "เขต",
  "คุณสมบัติ",
  "ห้าม",
  "ต้องไม่",
  "เงื่อนไขเพิ่มเติม",
];

const NEGATIVE_KEYWORDS = [
  "โทรศัพท์",
  "โทรสาร",
  "Email",
  "เว็บไซต์",
  "ลงชื่อ",
  "ขอแสดงความนับถือ",
  "เรียน",
  "สิ่งที่ส่งมาด้วย",
  "สำเนา",
  "เลขหนังสือ",
  "ลายเซ็น",
];

const normalizeOcrText = (text) =>
  (text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const splitParagraphs = (text) =>
  text
    .split(/\n{2,}/g)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

const findKeywords = (paragraph, keywords) =>
  keywords.filter((keyword) =>
    paragraph.toLocaleLowerCase("th-TH").includes(keyword.toLocaleLowerCase("th-TH")),
  );

const scoreParagraph = (paragraph, index) => {
  const positiveMatches = findKeywords(paragraph, POSITIVE_KEYWORDS);
  const negativeMatches = findKeywords(paragraph, NEGATIVE_KEYWORDS);
  const score = Math.max(
    0,
    positiveMatches.length * 12 - negativeMatches.length * 8,
  );

  return {
    index,
    paragraph,
    score,
    positiveMatches,
    negativeMatches,
    selected: false,
  };
};

const buildRelevantText = (paragraphScores) => {
  const rankedParagraphs = [...paragraphScores].sort(
    (a, b) => b.score - a.score || a.index - b.index,
  );
  const selectedParagraphs = [];
  let currentLength = 0;

  for (const paragraphScore of rankedParagraphs) {
    const nextLength =
      currentLength +
      paragraphScore.paragraph.length +
      (selectedParagraphs.length ? 2 : 0);

    if (nextLength > MAX_RELEVANT_OCR_LENGTH) {
      continue;
    }

    selectedParagraphs.push(paragraphScore);
    currentLength = nextLength;
  }

  return selectedParagraphs;
};

export function buildOcrTextVersions(rawOcrText) {
  const originalOcrText = rawOcrText || "";
  const cleanedOcrText = normalizeOcrText(originalOcrText);
  const paragraphScores = splitParagraphs(cleanedOcrText).map(scoreParagraph);
  const selectedParagraphs = buildRelevantText(paragraphScores);
  const selectedIndexes = new Set(
    selectedParagraphs.map(({ index }) => index),
  );
  const selectedText = selectedParagraphs
    .map(({ paragraph }) => paragraph)
    .join("\n\n")
    .trim();
  const shouldFallbackToCleaned =
    selectedText.length < MIN_RELEVANT_OCR_LENGTH && cleanedOcrText.length > 0;
  const relevantOcrText = shouldFallbackToCleaned ? cleanedOcrText : selectedText;

  return {
    originalOcrText,
    cleanedOcrText,
    relevantOcrText,
    paragraphScores: paragraphScores.map((paragraphScore) => ({
      ...paragraphScore,
      selected:
        !shouldFallbackToCleaned && selectedIndexes.has(paragraphScore.index),
    })),
    relevantParagraphCount: shouldFallbackToCleaned
      ? paragraphScores.length
      : selectedParagraphs.length,
    totalParagraphCount: paragraphScores.length,
    usedCleanedFallback: shouldFallbackToCleaned,
  };
}
