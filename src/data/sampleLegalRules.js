export const detectedRegulations = [
  {
    id: "bkk-elderly-assistance-2026",
    source: "ข้อบัญญัติกรุงเทพมหานคร",
    title: "เงินช่วยเหลือผู้สูงอายุ",
    badge: "NEW",
    publishedAt: "วันนี้ 08:30",
    status: "analyzed",
    statusText: "AI วิเคราะห์แล้ว",
    actionLabel: "ตรวจสอบ",
    confidence: 98,
    checklist: [
      "Rule Summary Correct",
      "JSON Logic Correct",
      "Ready for Matching",
    ],
    analysis: {
      ruleName: "สิทธิ์เงินช่วยเหลือผู้สูงอายุในกรุงเทพมหานคร",
      summary:
        "ผู้มีอายุ 60 ปีขึ้นไป\nและมีภูมิลำเนาอยู่ในกรุงเทพมหานคร\n\nมีสิทธิ์ได้รับเงินช่วยเหลือตามหลักเกณฑ์",
      jsonLogic: {
        and: [
          { ">=": [{ var: "age" }, 60] },
          { "==": [{ var: "province" }, "กรุงเทพมหานคร"] },
        ],
      },
    },
  },
  {
    id: "family-support-criteria-2026",
    source: "ประกาศหลักเกณฑ์สวัสดิการ",
    title: "หลักเกณฑ์เงินช่วยเหลือครอบครัว",
    badge: "NEW",
    publishedAt: "วันนี้ 09:10",
    status: "processing",
    statusText: "AI กำลังวิเคราะห์...",
    progress: 82,
    actionLabel: "ดูสถานะ",
    confidence: null,
    checklist: [],
    analysis: null,
  },
  {
    id: "digital-skill-grant-2026",
    source: "ประกาศโครงการสนับสนุน",
    title: "ทุนพัฒนาทักษะดิจิทัล",
    badge: "Completed",
    publishedAt: "เมื่อวาน 16:45",
    status: "completed",
    statusText: "บันทึกเข้าระบบแล้ว",
    actionLabel: "เปิดดู",
    confidence: 94,
    checklist: [
      "Rule Summary Correct",
      "JSON Logic Correct",
      "Ready for Matching",
    ],
    analysis: {
      ruleName: "สิทธิ์ทุนพัฒนาทักษะดิจิทัล",
      summary:
        "ประชาชนที่ผ่านการคัดกรองกลุ่มเป้าหมาย\nและมีคุณสมบัติตามหลักเกณฑ์โครงการ\n\nมีสิทธิ์ได้รับทุนพัฒนาทักษะดิจิทัล",
      jsonLogic: {
        and: [
          { "==": [{ var: "province" }, "กรุงเทพมหานคร"] },
          { "==": [{ var: "target_group" }, true] },
          { "==": [{ var: "digital_skill_program" }, "eligible"] },
        ],
      },
    },
  },
];