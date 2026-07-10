export interface WatermarkCleanOptions {
  knownWatermarks?: readonly string[];
  repeatedLineThreshold?: number;
}

export interface WatermarkCleanResult {
  text: string;
  removedCount: number;
}

const DEFAULT_WATERMARKS = [
  "สำนักงานคณะกรรมการกฤษฎีกา",
  "สํานักงานคณะกรรมการกฤษฎีกา",
];

const PROTECTED_LEGAL_PREFIXES = [
  "มาตรา",
  "หมวด",
  "ข้อ",
  "วรรค",
];

const normalizeLineForComparison = (line: string) =>
  line.replace(/\s+/g, " ").trim();

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isProtectedLegalLine = (line: string) =>
  PROTECTED_LEGAL_PREFIXES.some((prefix) => line.trim().startsWith(prefix));

const isKnownWatermark = (line: string, knownWatermarks: readonly string[]) =>
  knownWatermarks.some(
    (watermark) => normalizeLineForComparison(line) === watermark,
  );

const getLineCounts = (lines: readonly string[]) =>
  lines.reduce<Record<string, number>>((counts, line) => {
    const normalizedLine = normalizeLineForComparison(line);

    if (!normalizedLine) {
      return counts;
    }

    counts[normalizedLine] = (counts[normalizedLine] || 0) + 1;
    return counts;
  }, {});

export function removeWatermarkOccurrences(
  text: string,
  knownWatermarks: readonly string[] = DEFAULT_WATERMARKS,
): WatermarkCleanResult {
  let removedCount = 0;
  const cleanedText = knownWatermarks.reduce((currentText, watermark) => {
    const pattern = new RegExp(escapeRegExp(watermark), "g");

    return currentText.replace(pattern, () => {
      removedCount += 1;
      return "";
    });
  }, text || "");

  return {
    text: cleanedText,
    removedCount,
  };
}

export function removePageNumbers(text: string): string {
  return (text || "")
    .split("\n")
    .filter((line) => {
      const normalizedLine = normalizeLineForComparison(line);

      if (!normalizedLine) {
        return true;
      }

      return !/^(หน้า\s*)?\d+(\s*\/\s*\d+)?$/u.test(normalizedLine);
    })
    .join("\n");
}

export function removeDuplicatedWatermarkLines(
  text: string,
  options: WatermarkCleanOptions = {},
): string {
  const knownWatermarks = options.knownWatermarks ?? DEFAULT_WATERMARKS;
  const repeatedLineThreshold = options.repeatedLineThreshold ?? 3;
  const watermarkResult = removeWatermarkOccurrences(text, knownWatermarks);
  const lines = watermarkResult.text.split("\n");
  const lineCounts = getLineCounts(lines);
  let previousRemovedLine = "";

  return lines
    .filter((line) => {
      const normalizedLine = normalizeLineForComparison(line);

      if (!normalizedLine || isProtectedLegalLine(normalizedLine)) {
        previousRemovedLine = "";
        return true;
      }

      const isRepeatedWatermark =
        isKnownWatermark(normalizedLine, knownWatermarks) ||
        (normalizedLine.length <= 80 &&
          lineCounts[normalizedLine] >= repeatedLineThreshold);

      if (!isRepeatedWatermark) {
        previousRemovedLine = "";
        return true;
      }

      if (previousRemovedLine === normalizedLine) {
        return false;
      }

      previousRemovedLine = normalizedLine;
      return false;
    })
    .join("\n");
}
