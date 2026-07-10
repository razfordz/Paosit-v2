const HEADER_ANCHORS = ["ด่วนที่สุด", "ที่ มท", "กระทรวง", "ถนน", "วันที่"];
const SUBJECT_ANCHORS = ["เรื่อง"];
const PREAMBLE_ANCHORS = [
  "เรียน",
  "สิ่งที่ส่งมาด้วย",
  "ด้วยกระทรวง",
  "ด้วยกรม",
  "ขอเสนอ",
];
const MAIN_CONTENT_ANCHORS = [
  "ทั้งนี้",
  "มีรายละเอียด ดังนี้",
  "รายละเอียด ดังนี้",
];
const CRITERIA_ANCHORS = [
  "หลักเกณฑ์",
  "เงื่อนไข",
  "วิธีการจ่ายเงิน",
  "ขอทบทวนเป็น",
  "กรณีที่",
  "ให้ความช่วยเหลือ",
  "ครัวเรือนละ",
  "บาท",
];
const LEGAL_REFERENCE_ANCHORS = [
  "พระราชบัญญัติ",
  "พระราชกฤษฎีกา",
  "มาตรา",
  "มติคณะรัฐมนตรี",
];
const FOOTER_ANCHORS = [
  "ขอแสดงความนับถือ",
  "รัฐมนตรี",
  "โทรศัพท์",
  "โทรสาร",
  "ไปรษณีย์อิเล็กทรอนิกส์",
];

const ALL_ANCHORS = [
  ...HEADER_ANCHORS,
  ...SUBJECT_ANCHORS,
  ...PREAMBLE_ANCHORS,
  ...MAIN_CONTENT_ANCHORS,
  ...CRITERIA_ANCHORS,
  ...LEGAL_REFERENCE_ANCHORS,
  ...FOOTER_ANCHORS,
];

const normalizeText = (text) =>
  (text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const normalizeForSearch = (text) => text.toLocaleLowerCase("th-TH");

const includesAnchor = (text, anchor) =>
  normalizeForSearch(text).includes(normalizeForSearch(anchor));

const findFirstAnchorIndex = (text, anchors) => {
  const normalizedText = normalizeForSearch(text);

  return anchors.reduce((earliestIndex, anchor) => {
    const index = normalizedText.indexOf(normalizeForSearch(anchor));

    if (index === -1) {
      return earliestIndex;
    }

    return earliestIndex === -1 ? index : Math.min(earliestIndex, index);
  }, -1);
};

const findDetectedAnchors = (text) =>
  ALL_ANCHORS.filter((anchor) => includesAnchor(text, anchor));

const getSectionFromFirstAnchor = (text, anchors, endAnchors = []) => {
  const startIndex = findFirstAnchorIndex(text, anchors);

  if (startIndex === -1) {
    return "";
  }

  const remainingText = text.slice(startIndex);
  const endIndex = findFirstAnchorIndex(remainingText.slice(1), endAnchors);

  if (endIndex === -1) {
    return remainingText.trim();
  }

  return remainingText.slice(0, endIndex + 1).trim();
};

const getParagraphsContaining = (text, anchors) =>
  text
    .split(/\n{2,}|\n/g)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .filter((paragraph) =>
      anchors.some((anchor) => includesAnchor(paragraph, anchor)),
    )
    .join("\n\n");

const extractMetadata = (text) => {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const documentNumber =
    lines.find((line) => /^ที่\s+/u.test(line) || line.includes("ที่ มท")) ||
    "";
  const date =
    lines.find((line) => /^วันที่\s+/u.test(line) || line.includes("วันที่")) ||
    "";
  const agency =
    lines.find((line) =>
      /(กระทรวง|กรม|สำนักงาน|กรุงเทพมหานคร|จังหวัด)/u.test(line),
    ) || "";
  const subjectLine = lines.find((line) => /^เรื่อง\s*/u.test(line)) || "";

  return {
    documentNumber,
    date,
    agency,
    subject: subjectLine.replace(/^เรื่อง\s*/u, "").trim(),
  };
};

const extractHeader = (text) => {
  const firstBodyIndex = findFirstAnchorIndex(text, [
    "เรื่อง",
    "เรียน",
    "สิ่งที่ส่งมาด้วย",
    "ด้วยกระทรวง",
    "ด้วยกรม",
  ]);
  const possibleHeader = firstBodyIndex === -1 ? text : text.slice(0, firstBodyIndex);

  return HEADER_ANCHORS.some((anchor) => includesAnchor(possibleHeader, anchor))
    ? possibleHeader.trim()
    : "";
};

const calculateConfidence = (detectedAnchors) => {
  const detectedGroups = [
    HEADER_ANCHORS,
    SUBJECT_ANCHORS,
    PREAMBLE_ANCHORS,
    MAIN_CONTENT_ANCHORS,
    CRITERIA_ANCHORS,
    LEGAL_REFERENCE_ANCHORS,
    FOOTER_ANCHORS,
  ].filter((group) => group.some((anchor) => detectedAnchors.includes(anchor)));

  return Number((detectedGroups.length / 7).toFixed(2));
};

export function segmentDocumentZones(text) {
  const normalizedText = normalizeText(text);
  const detectedAnchors = findDetectedAnchors(normalizedText);
  const missingAnchors = ALL_ANCHORS.filter(
    (anchor) => !detectedAnchors.includes(anchor),
  );

  return {
    metadata: extractMetadata(normalizedText),
    zones: {
      header: extractHeader(normalizedText),
      preamble: getSectionFromFirstAnchor(normalizedText, PREAMBLE_ANCHORS, [
        ...MAIN_CONTENT_ANCHORS,
        ...CRITERIA_ANCHORS,
        ...FOOTER_ANCHORS,
      ]),
      mainContent: getSectionFromFirstAnchor(normalizedText, MAIN_CONTENT_ANCHORS, [
        ...FOOTER_ANCHORS,
      ]),
      criteriaSection: getParagraphsContaining(normalizedText, CRITERIA_ANCHORS),
      legalReference: getParagraphsContaining(
        normalizedText,
        LEGAL_REFERENCE_ANCHORS,
      ),
      footer: getSectionFromFirstAnchor(normalizedText, FOOTER_ANCHORS),
    },
    diagnostics: {
      detectedAnchors,
      missingAnchors,
      confidence: calculateConfidence(detectedAnchors),
    },
  };
}
