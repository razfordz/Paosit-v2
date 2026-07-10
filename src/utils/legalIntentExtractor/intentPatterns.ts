import type { IntentPattern, ManualReviewPattern } from "./intentTypes";

export const INTENT_PATTERNS: IntentPattern[] = [
  {
    type: "LEGAL_DEFINITION",
    keywords: ["หมายความว่า", "ในพระราชบัญญัตินี้"],
    confidence: 0.95,
  },
  {
    type: "ELIGIBILITY",
    keywords: ["ผู้มีสิทธิ", "คุณสมบัติ", "หลักเกณฑ์", "เงื่อนไข"],
    confidence: 0.9,
  },
  {
    type: "RIGHT",
    keywords: ["มีสิทธิ", "สิทธิได้รับ", "สิทธิประโยชน์"],
    confidence: 0.95,
  },
  {
    type: "BENEFIT",
    keywords: ["ได้รับ", "ได้รับบริการ", "ได้รับความช่วยเหลือ", "เบี้ยยังชีพ"],
    confidence: 0.9,
  },
  {
    type: "OBLIGATION",
    keywords: ["ต้อง", "ให้", "ห้าม"],
    confidence: 0.8,
  },
  {
    type: "PROCEDURE",
    keywords: ["วิธีการ", "ขั้นตอน", "ดำเนินการ", "ตามหลักเกณฑ์"],
    confidence: 0.85,
  },
  {
    type: "AUTHORITY",
    keywords: ["คณะกรรมการ", "สำนักงาน", "รัฐมนตรี", "อำนาจหน้าที่"],
    confidence: 0.9,
  },
  {
    type: "FUNDING",
    keywords: ["กองทุน", "งบประมาณ", "เงิน", "เงินสมทบ", "ค่าใช้จ่าย"],
    confidence: 0.9,
  },
  {
    type: "PENALTY",
    keywords: ["โทษ", "ปรับ", "จำคุก", "ฝ่าฝืน", "ความผิด", "รับโทษ"],
    confidence: 0.95,
  },
  {
    type: "EXCEPTION",
    keywords: ["เว้นแต่", "ยกเว้น", "ไม่ใช้บังคับ"],
    confidence: 0.85,
  },
  {
    type: "DOCUMENT_REQUIREMENT",
    keywords: ["เอกสาร", "หลักฐาน", "หนังสือรับรอง"],
    confidence: 0.85,
  },
  {
    type: "APPLICATION_PROCESS",
    keywords: ["ให้ยื่นคำขอ", "ยื่นคำขอ", "ลงทะเบียน", "ผู้ขอ"],
    confidence: 0.9,
  },
  {
    type: "TIME_REQUIREMENT",
    keywords: ["ภายใน", "กำหนดเวลา", "นับแต่วันที่"],
    confidence: 0.85,
  },
];

export const MANUAL_REVIEW_PATTERNS: ManualReviewPattern[] = [
  {
    keyword: "ผู้มีรายได้น้อย",
    reason: "Undefined legal term",
  },
  {
    keyword: "ผู้ยากไร้",
    reason: "Undefined legal term",
  },
  {
    keyword: "ตามหลักเกณฑ์ที่กำหนด",
    reason: "External criteria required",
  },
  {
    keyword: "ตามที่รัฐมนตรีประกาศ",
    reason: "Ministerial announcement required",
  },
  {
    keyword: "ตามที่กำหนดในกฎกระทรวง",
    reason: "Subordinate regulation required",
  },
];

export const AGE_PATTERNS = [
  /อายุ\s*(?:ครบ|เกิน|ตั้งแต่)?\s*หกสิบปี/u,
  /อายุ\s*(?:ครบ|เกิน|ตั้งแต่)?\s*60\s*ปี/u,
  /อายุ\s*(?:ครบ|เกิน|ตั้งแต่)?\s*๖๐\s*ปี/u,
];

export const NATIONALITY_PATTERNS = [
  /มีสัญชาติไทย/u,
  /สัญชาติ\s*ไทย/u,
];

export const HOUSE_REGISTRATION_PATTERNS = [
  /มีชื่ออยู่ในทะเบียนบ้าน/u,
  /ทะเบียนบ้าน/u,
  /ภูมิลำเนา/u,
];
