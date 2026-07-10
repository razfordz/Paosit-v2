import type { ExtractedBenefitData } from "./benefitDataExtractor";

export interface StructuredBenefit {
  id: string;
  title: string;
  category: string | null;
  sourceLaw: string | null;
  sourceType: string | null;
  agency: string | null;
  amountSummary: string | null;
  conditions: string[];
  requiredDocuments: string[];
  rawEvidence: string;
  status: "extracted-from-pdf";
}

const BENEFIT_ID_BY_TITLE: Record<string, string> = {
  "เบี้ยยังชีพผู้สูงอายุ": "elderly-allowance",
  "บัตรทอง": "universal-healthcare",
  "การตรวจสุขภาพ": "health-checkup",
  "การช่วยเหลือผู้ประสบภัยพิบัติ": "disaster-relief",
  "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด": "child-support-grant",
  "เบี้ยความพิการ": "disability-allowance",
  "ประกันสังคม": "social-security",
  "บัตรสวัสดิการแห่งรัฐ": "state-welfare-card",
  "ผู้ป่วยเรื้อรัง": "chronic-patient-support",
  "ผู้ติดเชื้อ": "infected-patient-support",
  "ผู้ป่วยเอดส์": "aids-patient-support",
  "ผู้ด้อยโอกาส": "vulnerable-person-support",
  "คนไร้ที่พึ่ง": "homeless-support",
  "คนไร้บ้าน": "homeless-person-support",
};

const BENEFIT_CATEGORY_BY_TITLE: Record<string, string> = {
  "เบี้ยยังชีพผู้สูงอายุ": "income-support",
  "บัตรทอง": "healthcare",
  "การตรวจสุขภาพ": "healthcare",
  "การช่วยเหลือผู้ประสบภัยพิบัติ": "emergency-relief",
  "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด": "child-and-family",
  "เบี้ยความพิการ": "disability-support",
  "ประกันสังคม": "social-insurance",
  "บัตรสวัสดิการแห่งรัฐ": "income-support",
  "ผู้ป่วยเรื้อรัง": "healthcare",
  "ผู้ติดเชื้อ": "healthcare",
  "ผู้ป่วยเอดส์": "healthcare",
  "ผู้ด้อยโอกาส": "vulnerable-support",
  "คนไร้ที่พึ่ง": "vulnerable-support",
  "คนไร้บ้าน": "vulnerable-support",
};

const createFallbackId = (title: string) =>
  title
    .toLocaleLowerCase("th-TH")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "");

const extractRequiredDocuments = (rawEvidence: string) => {
  const normalizedEvidence = (rawEvidence || "").replace(/\s+/g, " ").trim();
  const documentMatches = normalizedEvidence.match(
    /(?:เอกสาร|หลักฐาน)[^.。]{0,160}/gu,
  );

  return Array.from(new Set(documentMatches || []));
};

const printStructuredBenefitsReport = (
  benefits: readonly StructuredBenefit[],
) => {
  console.log("========================");
  console.log("STRUCTURED BENEFIT DATA");
  console.log("========================");
  console.log(`Total Benefits: ${benefits.length}`);

  benefits.forEach((benefit) => {
    console.log(JSON.stringify(benefit, null, 2));
  });
};

export function buildStructuredBenefits(
  extractedBenefits: readonly ExtractedBenefitData[],
): StructuredBenefit[] {
  const benefits = extractedBenefits.map((benefit) => ({
    id: BENEFIT_ID_BY_TITLE[benefit.title] || createFallbackId(benefit.title),
    title: benefit.title,
    category: BENEFIT_CATEGORY_BY_TITLE[benefit.title] || null,
    sourceLaw: benefit.sourceLaw || null,
    sourceType: benefit.sourceType || null,
    agency: benefit.agency || null,
    amountSummary: benefit.amountSummary || null,
    conditions: Array.isArray(benefit.conditions) ? benefit.conditions : [],
    requiredDocuments: extractRequiredDocuments(benefit.rawEvidence),
    rawEvidence: benefit.rawEvidence,
    status: "extracted-from-pdf" as const,
  }));

  printStructuredBenefitsReport(benefits);

  return benefits;
}
