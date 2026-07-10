export interface LegalTextNormalizationResult {
  normalizedText: string;
  stats: {
    spacesRemoved: number;
    blankLinesCollapsed: number;
    unicodeNormalized: boolean;
    paragraphsPreserved: boolean;
    newlinesPreserved: boolean;
  };
}

const OCR_SPACED_LEGAL_TERMS = [
  "พระราชบัญญัติ",
  "ผู้สูงอายุ",
  "เบี้ยยังชีพ",
  "คณะกรรมการ",
  "สาธารณสุข",
  "หลักประกัน",
  "สุขภาพ",
  "บัตรทอง",
  "เงินอุดหนุน",
  "สวัสดิการ",
  "ความพิการ",
  "ประกันสังคม",
  "ราชกิจจานุเบกษา",
  "พระบรมราชโองการ",
  "นายกรัฐมนตรี",
  "กระทรวง",
  "ระเบียบ",
  "ประกาศ",
  "สิทธิ",
  "กองทุน",
  "ผู้มีสิทธิ",
  "ผู้ประสบภัย",
  "เงินช่วยเหลือ",
];

const getSample = (text: string) => (text || "").slice(0, 300);

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createSpacedTermPattern = (term: string) =>
  new RegExp(
    term
      .split("")
      .map(escapeRegExp)
      .join("[ \\t\\u00a0]*"),
    "gu",
  );

const countNewlines = (text: string) => Array.from((text || "").matchAll(/\n/g)).length;

const repairKnownThaiWordSpacing = (text: string) => {
  let spacesRemoved = 0;
  let normalizedText = text;

  OCR_SPACED_LEGAL_TERMS.forEach((term) => {
    const pattern = createSpacedTermPattern(term);

    normalizedText = normalizedText.replace(pattern, (match) => {
      if (match === term) {
        return match;
      }

      spacesRemoved += Array.from(match.matchAll(/[ \t\u00a0]/g)).length;
      return term;
    });
  });

  return {
    normalizedText,
    spacesRemoved,
  };
};

const printNormalizationReport = ({
  cleanedText,
  normalizedText,
  stats,
}: {
  cleanedText: string;
  normalizedText: string;
  stats: LegalTextNormalizationResult["stats"];
}) => {
  console.log("========================");
  console.log("LEGAL TEXT NORMALIZATION");
  console.log("========================");
  console.log(`Spaces fixed inside words: ${stats.spacesRemoved}`);
  console.log(`Paragraphs preserved: ${stats.paragraphsPreserved}`);
  console.log(`Newlines preserved: ${stats.newlinesPreserved}`);
  console.log(`Unicode Normalized: ${stats.unicodeNormalized}`);
  console.log("");
  console.log(`Before sample: ${getSample(cleanedText)}`);
  console.log("");
  console.log(`After sample: ${getSample(normalizedText)}`);
};

export function normalizeLegalText(
  cleanedText?: string | null,
): LegalTextNormalizationResult {
  const safeText = cleanedText || "";
  const unicodeNormalizedText = safeText.normalize("NFC");
  const repairedText = repairKnownThaiWordSpacing(unicodeNormalizedText);
  const stats = {
    spacesRemoved: repairedText.spacesRemoved,
    blankLinesCollapsed: 0,
    unicodeNormalized: unicodeNormalizedText !== safeText,
    paragraphsPreserved: true,
    newlinesPreserved: countNewlines(safeText) === countNewlines(repairedText.normalizedText),
  };

  printNormalizationReport({
    cleanedText: safeText,
    normalizedText: repairedText.normalizedText,
    stats,
  });

  return {
    normalizedText: repairedText.normalizedText,
    stats,
  };
}
