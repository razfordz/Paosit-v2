const INLINE_GARBAGE_PATTERNS = [
  /\bNT\s+by\s+TA\b/gi,
  /\bXm\b/g,
  /[^\S\r\n]+/g,
  /[\u200b-\u200f\u202a-\u202e\ufeff]/g,
];

const THAI_CHARACTER_PATTERN = /[\u0e00-\u0e7f]/u;
const LETTER_OR_NUMBER_PATTERN = /[\p{L}\p{N}]/u;
const THAI_END_PATTERN = /[\u0e00-\u0e7f]$/u;
const THAI_START_PATTERN = /^[\u0e00-\u0e7f]/u;

const GARBAGE_LINE_PATTERNS = [
  /^[\s.,;:!?'"()[\]{}<>|/\\\-_=+*~`]+$/u,
  /^[-=_.]{3,}$/u,
  /^[A-Za-z]{1,3}$/u,
];

const DOCUMENT_HEADING_PATTERN =
  /^(ข้อบัญญัติ|ประกาศ|ระเบียบ|หลักเกณฑ์|มาตรา|ข้อ|หมวด|ส่วนที่|เรื่อง|โดยที่|อาศัยอำนาจ|ให้ไว้|ผู้รับสนอง|ลงวันที่|เขต|แขวง|อำเภอ|ตำบล|จังหวัด|กรุงเทพมหานคร|พ\.ศ\.|พศ\.|\d+\.|[(（]?\d+[)）]|[-–•])/u;

const SENTENCE_END_PATTERN = /[.!?。！？:：;；]$/u;
const LIST_OR_NUMBERED_LINE_PATTERN =
  /^(\d+\.|[(（]?\d+[)）]|[-–•]|[ก-ฮ]\.)/u;

const CONTINUATION_START_PATTERN =
  /^[,，.。:：;；)）\]}\-–]|^(และ|หรือ|กับ|ตาม|แห่ง|ใน|ของ|ที่|ซึ่ง|โดย|เพื่อ|ให้|มี|เป็น|ได้|ต้อง|กรณี|หาก|เมื่อ|เว้นแต่|รวมถึง|ตลอดจน|สำหรับ|ภายใน|ดังกล่าว)/u;

const removeInlineGarbage = (text) =>
  INLINE_GARBAGE_PATTERNS.reduce(
    (value, pattern) => value.replace(pattern, " "),
    text,
  );

const isGarbageLine = (line) => {
  if (!line) {
    return true;
  }

  if (GARBAGE_LINE_PATTERNS.some((pattern) => pattern.test(line))) {
    return true;
  }

  const hasMeaningfulContent = LETTER_OR_NUMBER_PATTERN.test(line);
  const hasThaiContent = THAI_CHARACTER_PATTERN.test(line);

  return !hasMeaningfulContent || (!hasThaiContent && line.length <= 3);
};

const shouldPreserveLineBreak = (currentLine, nextLine) => {
  if (!currentLine || !nextLine) {
    return true;
  }

  return (
    SENTENCE_END_PATTERN.test(currentLine) ||
    DOCUMENT_HEADING_PATTERN.test(currentLine) ||
    DOCUMENT_HEADING_PATTERN.test(nextLine) ||
    LIST_OR_NUMBERED_LINE_PATTERN.test(currentLine) ||
    LIST_OR_NUMBERED_LINE_PATTERN.test(nextLine)
  );
};

const getJoiner = (currentLine, nextLine) => {
  if (
    THAI_END_PATTERN.test(currentLine) &&
    THAI_START_PATTERN.test(nextLine) &&
    !CONTINUATION_START_PATTERN.test(nextLine)
  ) {
    return "";
  }

  return " ";
};

export function cleanOcrText(text) {
  if (!text) {
    return "";
  }

  const cleanedLines = removeInlineGarbage(text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => !isGarbageLine(line));

  const mergedLines = [];

  for (const line of cleanedLines) {
    const previousLine = mergedLines.at(-1);

    if (!previousLine) {
      mergedLines.push(line);
      continue;
    }

    if (
      shouldPreserveLineBreak(previousLine, line) &&
      !CONTINUATION_START_PATTERN.test(line)
    ) {
      mergedLines.push(line);
      continue;
    }

    const joiner = getJoiner(previousLine, line);
    mergedLines[mergedLines.length - 1] = `${previousLine}${joiner}${line}`
      .replace(/\s+/g, " ")
      .trim();
  }

  return mergedLines.join("\n").trim();
}
