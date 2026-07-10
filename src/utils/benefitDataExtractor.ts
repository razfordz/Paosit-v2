export interface ExtractedBenefitData {
  id: string;
  title: string;
  sourceLaw: string | null;
  sourceType: string | null;
  agency: string | null;
  amountSummary: string | null;
  conditions: string[];
  rawEvidence: string;
  pageHint: string | null;
  status: "extracted-from-pdf";
}

interface BenefitHeadingMatch {
  title: string;
  index: number;
  normalizedIndex: number;
}

interface NormalizedSearchText {
  text: string;
  originalIndexes: number[];
}

const BENEFIT_HEADINGS = [
  "เบี้ยยังชีพผู้สูงอายุ",
  "บัตรทอง",
  "การตรวจสุขภาพ",
  "การช่วยเหลือผู้ประสบภัยพิบัติ",
  "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด",
  "เบี้ยความพิการ",
  "ประกันสังคม",
  "บัตรสวัสดิการแห่งรัฐ",
  "ผู้ป่วยเรื้อรัง",
  "ผู้ติดเชื้อ",
  "ผู้ป่วยเอดส์",
  "ผู้ด้อยโอกาส",
  "คนไร้ที่พึ่ง",
  "คนไร้บ้าน",
];

const normalizeText = (text: string) => (text || "").replace(/\s+/g, " ").trim();

const isThaiCharacter = (character: string) => /[\u0E00-\u0E7F]/u.test(character);

const buildNormalizedSearchText = (text: string): NormalizedSearchText => {
  const normalizedCharacters: string[] = [];
  const originalIndexes: number[] = [];

  for (let index = 0; index < (text || "").length; index += 1) {
    const character = text[index];
    const previousCharacter = text[index - 1] ?? "";
    const nextCharacter = text[index + 1] ?? "";
    const isSpaceBetweenThaiCharacters =
      /\s/u.test(character) &&
      isThaiCharacter(previousCharacter) &&
      isThaiCharacter(nextCharacter);

    if (isSpaceBetweenThaiCharacters) {
      continue;
    }

    normalizedCharacters.push(character);
    originalIndexes.push(index);
  }

  return {
    text: normalizedCharacters.join(""),
    originalIndexes,
  };
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createBenefitId = (title: string) =>
  title
    .toLocaleLowerCase("th-TH")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "");

const findBenefitHeadings = (
  normalizedSearchText: NormalizedSearchText,
): BenefitHeadingMatch[] =>
  BENEFIT_HEADINGS.flatMap((title) =>
    Array.from(
      normalizedSearchText.text.matchAll(new RegExp(escapeRegExp(title), "gu")),
      (match) => {
        const normalizedIndex = match.index ?? 0;

        return {
          title,
          index: normalizedSearchText.originalIndexes[normalizedIndex] ?? 0,
          normalizedIndex,
        };
      },
    ),
  ).sort((a, b) => a.index - b.index);

const getEvidenceSnippet = (
  text: string,
  currentMatch: BenefitHeadingMatch,
  nextMatch?: BenefitHeadingMatch,
) => {
  const evidenceEnd = nextMatch
    ? nextMatch.index
    : Math.min(text.length, currentMatch.index + 1600);

  return text.slice(currentMatch.index, evidenceEnd).trim();
};

const findFirstSentence = (
  evidence: string,
  patterns: readonly RegExp[],
): string | null => {
  const normalizedEvidence = normalizeText(evidence);

  for (const pattern of patterns) {
    const match = normalizedEvidence.match(pattern);

    if (match?.[0]) {
      return match[0].trim();
    }
  }

  return null;
};

const extractSourceLaw = (evidence: string) =>
  findFirstSentence(evidence, [
    /พระราชบัญญัติ[^.。]{0,120}/u,
    /ระเบียบ[^.。]{0,120}/u,
    /ประกาศ[^.。]{0,120}/u,
    /หลักเกณฑ์[^.。]{0,120}/u,
  ]);

const extractSourceType = (evidence: string) =>
  findFirstSentence(evidence, [
    /พระราชบัญญัติ/u,
    /ระเบียบ/u,
    /ประกาศ/u,
    /หลักเกณฑ์/u,
    /สิทธิประโยชน์/u,
  ]);

const extractAgency = (evidence: string) =>
  findFirstSentence(evidence, [
    /(?:กระทรวง|กรม|สำนักงาน|สำนัก|กรุงเทพมหานคร|สำนักงานหลักประกันสุขภาพแห่งชาติ|สำนักงานประกันสังคม)[^.。]{0,80}/u,
  ]);

const extractAmountSummary = (evidence: string) =>
  findFirstSentence(evidence, [
    /[0-9๐-๙,]+\s*บาท[^.。]{0,80}/u,
    /เดือนละ\s*[0-9๐-๙,]+\s*บาท[^.。]{0,80}/u,
    /รายเดือน[^.。]{0,80}/u,
  ]);

const extractConditions = (evidence: string) => {
  const normalizedEvidence = normalizeText(evidence);
  const conditionPatterns = [
    /ผู้มีสิทธิ[^.。]{0,140}/gu,
    /เงื่อนไข[^.。]{0,140}/gu,
    /คุณสมบัติ[^.。]{0,140}/gu,
    /ผู้สูงอายุ[^.。]{0,140}/gu,
    /ผู้พิการ[^.。]{0,140}/gu,
    /เด็กแรกเกิด[^.。]{0,140}/gu,
  ];

  return Array.from(
    new Set(
      conditionPatterns.flatMap((pattern) =>
        Array.from(normalizedEvidence.matchAll(pattern), (match) => match[0].trim()),
      ),
    ),
  );
};

const extractPageHint = (evidence: string) =>
  findFirstSentence(evidence, [/หน้า\s*[0-9๐-๙]+/u, /page\s*[0-9]+/iu]);

const printBenefitExtractionReport = (
  benefits: readonly ExtractedBenefitData[],
) => {
  console.log("========================");
  console.log("BENEFIT DATA EXTRACTION");
  console.log("========================");
  console.log("Benefits Found:");

  if (!benefits.length) {
    console.log("None");
    return;
  }

  benefits.forEach((benefit) => console.log(`- ${benefit.title}`));

  benefits.forEach((benefit) => {
    console.log("");
    console.log(`Title: ${benefit.title}`);
    console.log(`Source Law: ${benefit.sourceLaw ?? "null"}`);
    console.log(`Agency: ${benefit.agency ?? "null"}`);
    console.log(`Amount: ${benefit.amountSummary ?? "null"}`);
    console.log(`Evidence: ${benefit.rawEvidence}`);
  });
};

export function extractBenefitDataFromText(
  cleanedText: string,
): ExtractedBenefitData[] {
  const normalizedSearchText = buildNormalizedSearchText(cleanedText || "");
  const headingMatches = findBenefitHeadings(normalizedSearchText);
  const uniqueMatches = headingMatches.filter(
    (match, index, matches) =>
      matches.findIndex(({ title }) => title === match.title) === index,
  );

  const benefits = uniqueMatches.map((match, index) => {
    const rawEvidence = getEvidenceSnippet(
      cleanedText,
      match,
      uniqueMatches[index + 1],
    );

    return {
      id: createBenefitId(match.title),
      title: match.title,
      sourceLaw: extractSourceLaw(rawEvidence),
      sourceType: extractSourceType(rawEvidence),
      agency: extractAgency(rawEvidence),
      amountSummary: extractAmountSummary(rawEvidence),
      conditions: extractConditions(rawEvidence),
      rawEvidence,
      pageHint: extractPageHint(rawEvidence),
      status: "extracted-from-pdf" as const,
    };
  });

  printBenefitExtractionReport(benefits);

  return benefits;
}
