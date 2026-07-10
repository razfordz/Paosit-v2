export const homeContent = {
  badge: "แพลตฟอร์มสวัสดิการเชิงรุกด้วย AI",
  headline: "Bangkok should find people.\nPeople shouldn't have to find welfare.",
  thaiHeadline: "เมืองควรหาคนเจอ\nไม่ใช่ให้คนหาสิทธิ์เอง",
  description:
    "จากกฎหมายสู่การส่งมอบสิทธิ์ AI ช่วยค้นหาผู้มีสิทธิ์ เตรียมเอกสาร และทำให้การเข้าถึงสวัสดิการเป็นเรื่องง่ายสำหรับทุกคน",
  actions: {
    primary: "Start Demo",
    secondary: "Learn More",
  },
  visual: {
    workflowStages: [
      {
        icon: "law",
        title: "กฎหมายและข้อบัญญัติใหม่",
        state: "completed",
        statusLabel: "Completed",
        statusLines: ["แปลงกฎหมายเป็นข้อมูลดิจิทัลแล้ว"],
        delayClass: "[animation-delay:0ms]",
      },
      {
        icon: "ai",
        title: "สร้างเงื่อนไขสิทธิ์",
        state: "completed",
        statusLabel: "Completed",
        statusLines: ["สร้างกฎการคัดกรองแล้ว"],
        delayClass: "[animation-delay:70ms]",
      },
      {
        icon: "citizens",
        title: "ค้นหาผู้มีสิทธิ์",
        state: "active",
        statusLabel: "Processing...",
        statusLines: ["พบผู้เข้าเกณฑ์ 3,284 คน"],
        delayClass: "[animation-delay:140ms]",
      },
      {
        icon: "dossier",
        title: "จัดเตรียมเอกสาร",
        state: "pending",
        statusLabel: "Waiting...",
        statusLines: ["128 แฟ้มพร้อมสร้าง"],
        delayClass: "[animation-delay:210ms]",
      },
      {
        icon: "review",
        title: "เจ้าหน้าที่ตรวจสอบ",
        state: "pending",
        statusLabel: "Waiting...",
        statusLines: ["พร้อมตรวจสอบความถูกต้อง"],
        delayClass: "[animation-delay:280ms]",
      },
      {
        icon: "delivery",
        title: "ส่งมอบสวัสดิการ",
        state: "pending",
        statusLabel: "Waiting...",
        statusLines: ["PromptPay / SMS / ชุมชน"],
        delayClass: "[animation-delay:350ms]",
      },
    ],
  },
};