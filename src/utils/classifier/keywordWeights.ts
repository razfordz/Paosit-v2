import type { ClassifiableArticleType } from "./categoryRules";

export interface WeightedKeyword {
  keyword: string;
  weight: number;
}

export type KeywordWeightMap = Record<ClassifiableArticleType, WeightedKeyword[]>;

export const KEYWORD_WEIGHTS: KeywordWeightMap = {
  definition: [
    { keyword: "หมายความว่า", weight: 10 },
    { keyword: "ในพระราชบัญญัตินี้", weight: 8 },
    { keyword: "เรียกว่า", weight: 6 },
    { keyword: "นิยาม", weight: 6 },
  ],
  "citizen-right": [
    { keyword: "มีสิทธิ", weight: 8 },
    { keyword: "สิทธิได้รับ", weight: 8 },
    { keyword: "ได้รับบริการ", weight: 7 },
    { keyword: "ได้รับความช่วยเหลือ", weight: 8 },
    { keyword: "ได้รับ", weight: 6 },
    { keyword: "ให้ได้รับ", weight: 6 },
    { keyword: "การช่วยเหลือ", weight: 6 },
    { keyword: "คุ้มครอง", weight: 5 },
    { keyword: "ส่งเสริม", weight: 5 },
    { keyword: "เบี้ยยังชีพ", weight: 8 },
    { keyword: "สวัสดิการ", weight: 7 },
    { keyword: "สิทธิประโยชน์", weight: 7 },
    { keyword: "เข้าถึง", weight: 5 },
  ],
  eligibility: [
    { keyword: "ผู้มีสิทธิ", weight: 8 },
    { keyword: "อายุ", weight: 5 },
    { keyword: "ต้อง", weight: 4 },
    { keyword: "มีคุณสมบัติ", weight: 7 },
    { keyword: "คุณสมบัติ", weight: 7 },
    { keyword: "หลักเกณฑ์", weight: 6 },
    { keyword: "มีสัญชาติ", weight: 7 },
    { keyword: "เงื่อนไข", weight: 5 },
    { keyword: "ผู้ขอ", weight: 5 },
    { keyword: "คนพิการ", weight: 5 },
    { keyword: "ผู้รับบริการ", weight: 5 },
    { keyword: "ลงทะเบียน", weight: 5 },
    { keyword: "ยื่นคำขอ", weight: 6 },
  ],
  administration: [
    { keyword: "คณะกรรมการ", weight: 3 },
    { keyword: "กรรมการ", weight: 2 },
    { keyword: "สำนักงาน", weight: 3 },
    { keyword: "เลขาธิการ", weight: 3 },
    { keyword: "รัฐมนตรี", weight: 3 },
    { keyword: "เลขานุการ", weight: 2 },
    { keyword: "ประชุม", weight: 3 },
    { keyword: "แต่งตั้ง", weight: 3 },
    { keyword: "วาระ", weight: 2 },
    { keyword: "อำนาจหน้าที่", weight: 3 },
    { keyword: "อนุกรรมการ", weight: 3 },
  ],
  funding: [
    { keyword: "กองทุน", weight: 5 },
    { keyword: "งบประมาณ", weight: 5 },
    { keyword: "ค่าใช้จ่าย", weight: 5 },
    { keyword: "เงินอุดหนุน", weight: 6 },
    { keyword: "จ่ายเงิน", weight: 5 },
    { keyword: "รับเงิน", weight: 5 },
    { keyword: "ส่งเงิน", weight: 4 },
    { keyword: "เงินสมทบ", weight: 6 },
    { keyword: "รายได้", weight: 4 },
    { keyword: "รายจ่าย", weight: 4 },
    { keyword: "เงิน", weight: 2 },
  ],
  procedure: [
    { keyword: "วิธีการ", weight: 6 },
    { keyword: "ขั้นตอน", weight: 6 },
    { keyword: "ให้ยื่น", weight: 6 },
    { keyword: "แจ้ง", weight: 4 },
    { keyword: "ประกาศ", weight: 4 },
    { keyword: "ระเบียบ", weight: 4 },
    { keyword: "ยื่นคำขอ", weight: 7 },
    { keyword: "ตามหลักเกณฑ์", weight: 5 },
    { keyword: "พิจารณา", weight: 5 },
    { keyword: "ดำเนินการ", weight: 4 },
    { keyword: "ภายใน", weight: 3 },
  ],
  penalty: [
    { keyword: "โทษ", weight: 8 },
    { keyword: "ปรับ", weight: 7 },
    { keyword: "จำคุก", weight: 7 },
    { keyword: "ฝ่าฝืน", weight: 6 },
    { keyword: "ความผิด", weight: 6 },
    { keyword: "รับโทษ", weight: 6 },
  ],
};
