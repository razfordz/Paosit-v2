export type ThaiEncodingReplacement = readonly [incorrect: string, corrected: string];

export const THAI_ENCODING_REPLACEMENTS: readonly ThaiEncodingReplacement[] = [
  ["ผู\u001a", "ผู้"],
  ["ให\u001a", "ให้"],
  ["ไว\u001a", "ไว้"],
  ["คุ\u001aม", "คุ้ม"],
  ["ป3จจุบัน", "ปัจจุบัน"],
  ["เป0น", "เป็น"],
  ["ป1", "ปี"],
  ["ต8อ", "ต่อ"],
  ["แห8ง", "แห่ง"],
  ["ว8า", "ว่า"],
  ["ส8ง", "ส่ง"],
  ["ช8วย", "ช่วย"],
  ["ไม8", "ไม่"],
  ["มนุษยD", "มนุษย์"],
  ["ดํา", "ดำ"],
  ["จํา", "จำ"],
  ["คํา", "คำ"],
  ["ทํา", "ทำ"],
  ["นํา", "นำ"],
  ["กําหนด", "กำหนด"],
  ["สํานักงาน", "สำนักงาน"],
  ["สําหรับ", "สำหรับ"],
  ["อํานาจ", "อำนาจ"],
  ["ใชบังคับ", "ใช้บังคับ"],
  ["ไดรับ", "ได้รับ"],
  ["ขอมูล", "ข้อมูล"],
  ["ดวย", "ด้วย"],
  ["ใหใช", "ให้ใช้"],
  ["ผูสูงอายุ", "ผู้สูงอายุ"],
  ["ผูมีสิทธิ", "ผู้มีสิทธิ"],
  ["ผูใด", "ผู้ใด"],
  ["ผูนั้น", "ผู้นั้น"],
  ["ใหถือ", "ให้ถือ"],
  ["ใหมี", "ให้มี"],
  ["ใหเป็น", "ให้เป็น"],
  ["ใหนำ", "ให้นำ"],
  ["ไดแก", "ได้แก่"],
  ["ไดมี", "ได้มี"],
  ["ไมมี", "ไม่มี"],
  ["ตอง", "ต้อง"],
  ["ขอ", "ข้อ"],
  ["ขอบังคับ", "ข้อบังคับ"],
  ["เจาหนาที่", "เจ้าหน้าที่"],
  ["หนาที่", "หน้าที่"],
  ["อาง", "อ้าง"],
  ["อาศย", "อาศัย"],
  ["บังคบ", "บังคับ"],
  ["สิทธิประโยชน", "สิทธิประโยชน์"],
  ["หลักเกณฑ", "หลักเกณฑ์"],
  ["องคกร", "องค์กร"],
  ["สัมพันธ", "สัมพันธ์"],
  ["ประโยชน", "ประโยชน์"],
];

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function fixThaiEncodingErrors(
  rawText: string,
  replacements: readonly ThaiEncodingReplacement[] = THAI_ENCODING_REPLACEMENTS,
): string {
  return fixThaiEncodingErrorsWithStats(rawText, replacements).text;
}

export function fixThaiEncodingErrorsWithStats(
  rawText: string,
  replacements: readonly ThaiEncodingReplacement[] = THAI_ENCODING_REPLACEMENTS,
): { text: string; replacementCount: number } {
  let replacementCount = 0;
  const text = replacements.reduce((currentText, [incorrect, corrected]) => {
    const pattern = new RegExp(escapeRegExp(incorrect), "g");

    return currentText.replace(pattern, () => {
      replacementCount += 1;
      return corrected;
    });
  }, rawText || "");

  return {
    text,
    replacementCount,
  };
}
