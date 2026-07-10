// Prototype data manually structured from BKK Rights Grid PDF.

export interface PrototypeBenefit {
  id: string;
  title: string;
  category: string;
  targetGroup: string | null;
  description: string;
  sourceLaw: string | null;
  sourceType: string | null;
  agency: string | null;
  amountSummary: string | null;
  conditions: string[];
  requiredDocuments: string[];
  rawEvidence: string;
  status: "prototype-from-pdf";
}

export const benefits: PrototypeBenefit[] = [
  {
    id: "elderly-allowance",
    title: "เบี้ยยังชีพผู้สูงอายุ",
    category: "income-support",
    targetGroup: "ผู้สูงอายุ",
    description: "สวัสดิการยังชีพสำหรับผู้สูงอายุ อ้างอิงจากรายการกฎหมายและระเบียบใน PDF",
    sourceLaw:
      "พระราชบัญญัติผู้สูงอายุ และระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเงินเบี้ยยังชีพผู้สูงอายุขององค์กรปกครองส่วนท้องถิ่น",
    sourceType: "พระราชบัญญัติ / ระเบียบ",
    agency: "กรมกิจการผู้สูงอายุ / องค์กรปกครองส่วนท้องถิ่น",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "ผู้สูงอายุ เบี้ยยังชีพผู้สูงอายุ พระราชบัญญัติผู้สูงอายุพ ศ กรมกิจการผู้สูงอายุ ... ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเงินเบี้ยยังชีพผู้สูงอายุขององค์กรปกครองส่วนท้องถิ่นพ ศ",
    status: "prototype-from-pdf",
  },
  {
    id: "universal-healthcare",
    title: "บัตรทอง / หลักประกันสุขภาพแห่งชาติ",
    category: "healthcare",
    targetGroup: "คนไทยผู้มีสิทธิบัตรทอง",
    description: "สิทธิหลักประกันสุขภาพแห่งชาติหรือบัตรทองตามข้อมูลอ้างอิงใน PDF",
    sourceLaw: "พระราชบัญญัติหลักประกันสุขภาพแห่งชาติ",
    sourceType: "พระราชบัญญัติ",
    agency: "สปสช",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "บัตรทอง หลักประกันสุขภาพแห่งชาติ พระราชบัญญัติหลักประกันสุขภาพแห่งชาติพ ศ สปสช บัตรทอง สปสช ดูแลคนไทยผู้มีสิทธิบัตรทองฯจำนวน ล้านคน",
    status: "prototype-from-pdf",
  },
  {
    id: "health-checkup",
    title: "การตรวจสุขภาพ",
    category: "healthcare",
    targetGroup: null,
    description: "บริการส่งเสริมสุขภาพและป้องกันโรคตามขอบเขตบริการสาธารณสุขในระบบหลักประกันสุขภาพแห่งชาติ",
    sourceLaw:
      "ประกาศคณะกรรมการหลักประกันสุขภาพแห่งชาติ ประเภทและขอบเขตบริการสาธารณสุข",
    sourceType: "ประกาศ",
    agency: "คณะกรรมการหลักประกันสุขภาพแห่งชาติ",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "การตรวจสุขภาพ บริการส่งเสริมสุขภาพและป้องกันโรค หลักประกันสุขภาพแห่งชาติ บริการสาธารณสุข การสร้างเสริมสุขภาพ การป้องกันโรค ประกาศ คณะกรรมการหลักประกันสุขภาพแห่งชาติ ประเภทและขอบเขตบริการ สาธารณสุข",
    status: "prototype-from-pdf",
  },
  {
    id: "disaster-relief",
    title: "การช่วยเหลือผู้ประสบภัยพิบัติ",
    category: "emergency-relief",
    targetGroup: "ผู้ประสบภัยพิบัติ",
    description: "การช่วยเหลือผู้ประสบภัยพิบัติตามกฎหมายป้องกันและบรรเทาสาธารณภัยและระเบียบเงินทดรองราชการ",
    sourceLaw:
      "พระราชบัญญัติป้องกันและบรรเทาสาธารณภัย และระเบียบกระทรวงการคลังว่าด้วยเงินทดรองราชการเพื่อช่วยเหลือผู้ประสบภัยพิบัติกรณีฉุกเฉิน",
    sourceType: "พระราชบัญญัติ / ระเบียบ",
    agency: "ปภ",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "การช่วยเหลือผู้ประสบภัยพิบัติ พระราชบัญญัติป้องกันและบรรเทาสาธารณภัยพ ศ ปภ ... ระเบียบกระทรวงการคลังว่าด้วยเงินทดรองราชการเพื่อช่วยเหลือผู้ประสบภัยพิบัติกรณีฉุกเฉินพ ศ",
    status: "prototype-from-pdf",
  },
  {
    id: "child-support-grant",
    title: "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด",
    category: "child-and-family",
    targetGroup: "เด็กแรกเกิด",
    description: "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิดตามระเบียบกรมกิจการเด็กและเยาวชน",
    sourceLaw:
      "ระเบียบกรมกิจการเด็กและเยาวชนว่าด้วยการจ่ายเงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด",
    sourceType: "ระเบียบ",
    agency: "กรมกิจการเด็กและเยาวชน",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "เงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิด ระเบียบกรมกิจการเด็กและเยาวชนว่าด้วยการจ่ายเงินอุดหนุนเพื่อการเลี้ยงดูเด็กแรกเกิดพ ศ ดย ... จำนวน คนที่ได้รับเงินอุดหนุน บาทต่อคนทุกเดือน",
    status: "prototype-from-pdf",
  },
  {
    id: "disability-allowance",
    title: "เบี้ยความพิการ",
    category: "disability-support",
    targetGroup: "คนพิการ",
    description: "สิทธิและเบี้ยความพิการตามกฎหมายส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการและระเบียบการจ่ายเงินเบี้ยความพิการ",
    sourceLaw:
      "พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการ และระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเงินเบี้ยความพิการ",
    sourceType: "พระราชบัญญัติ / ระเบียบ",
    agency: "พก / องค์กรปกครองส่วนท้องถิ่น",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "เบี้ยความพิการ สิทธิคนพิการ พระราชบัญญัติส่งเสริมและพัฒนาคุณภาพชีวิตคนพิการพ ศ พก ... ระเบียบกระทรวงมหาดไทยว่าด้วยหลักเกณฑ์การจ่ายเงินเบี้ยความพิการให้คนพิการขององค์กรปกครอง ส่วนท้องถิ่นพ ศ",
    status: "prototype-from-pdf",
  },
  {
    id: "social-security",
    title: "ประกันสังคม",
    category: "social-insurance",
    targetGroup: null,
    description: "สิทธิประกันสังคมและเงินทดแทนตามกฎหมายประกันสังคมและกฎหมายเงินทดแทนที่ระบุใน PDF",
    sourceLaw: "พระราชบัญญัติประกันสังคม และพระราชบัญญัติเงินทดแทน",
    sourceType: "พระราชบัญญัติ",
    agency: "สปส",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "ประกันสังคม เงินทดแทน พระราชบัญญัติประกันสังคมพ ศ สปส มาตรา พรบประกันสังคม ... พระราชบัญญัติเงินทดแทนพ ศ ราชกิจจานุเบกษา",
    status: "prototype-from-pdf",
  },
  {
    id: "state-welfare-card",
    title: "บัตรสวัสดิการแห่งรัฐ",
    category: "income-support",
    targetGroup: null,
    description: "โครงการลงทะเบียนเพื่อสวัสดิการแห่งรัฐและการใช้บัตรสวัสดิการแห่งรัฐ",
    sourceLaw:
      "พระราชบัญญัติการจัดประชารัฐสวัสดิการเพื่อเศรษฐกิจฐานรากและสังคม",
    sourceType: "พระราชบัญญัติ / ประกาศ",
    agency: "คณะกรรมการประชารัฐสวัสดิการเพื่อเศรษฐกิจฐานรากและสังคม",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "บัตรสวัสดิการแห่งรัฐ โครงการลงทะเบียนเพื่อสวัสดิการแห่งรัฐ พระราชบัญญัติการจัดประชารัฐสวัสดิการเพื่อเศรษฐกิจฐานรากและสังคมพ ศ คณะกรรมการประชารัฐสวัสดิการเพื่อเศรษฐกิจฐานรากและสังคม ... ประกาศคณะกรรมการประชารัฐสวัสดิการฯเรื่องหลักเกณฑ์และวิธีการออกและการใช้บัตรสวัสดิการแห่ง รัฐ",
    status: "prototype-from-pdf",
  },
  {
    id: "aids-patient-allowance",
    title: "เบี้ยยังชีพผู้ป่วยเอดส์",
    category: "healthcare-income-support",
    targetGroup: "ผู้ป่วยเอดส์",
    description: "เงินสงเคราะห์เพื่อการยังชีพสำหรับผู้ป่วยเอดส์ตามระเบียบองค์กรปกครองส่วนท้องถิ่น",
    sourceLaw:
      "ระเบียบกระทรวงมหาดไทยว่าด้วยการจ่ายเงินสงเคราะห์เพื่อการยังชีพขององค์กรปกครองส่วนท้องถิ่น",
    sourceType: "ระเบียบ",
    agency: "องค์กรปกครองส่วนท้องถิ่น",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "ผู้ป่วยเรื้อรัง ผู้ติดเชื้อ ผู้ป่วยเอดส์ ระเบียบกระทรวงมหาดไทยว่าด้วยการจ่ายเงินสงเคราะห์เพื่อการยังชีพขององค์กรปกครองส่วนท้องถิ่น พ ศ เบี้ยยังชีพผู้ป่วยเอดส์ ... ผู้ป่วยเอดส์ เดือนละ บาท",
    status: "prototype-from-pdf",
  },
  {
    id: "homeless-support",
    title: "คนไร้ที่พึ่ง / คนไร้บ้าน",
    category: "vulnerable-support",
    targetGroup: "ผู้ด้อยโอกาส คนไร้ที่พึ่ง คนไร้บ้าน",
    description: "การคุ้มครองและการช่วยเหลือคนไร้ที่พึ่ง คนไร้บ้าน และกลุ่มผู้ด้อยโอกาสตามกฎหมายที่ระบุใน PDF",
    sourceLaw: "พระราชบัญญัติการคุ้มครองคนไร้ที่พึ่ง และพระราชบัญญัติควบคุมการขอทาน",
    sourceType: "พระราชบัญญัติ / ระเบียบ",
    agency: "พส",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "ผู้ด้อยโอกาส คนไร้ที่พึ่ง คนไร้บ้าน พระราชบัญญัติการคุ้มครองคนไร้ที่พึ่งพ ศ พส ... พระราชบัญญัติควบคุมการขอทานพ ศ ... ระเบียบคณะกรรมการควบคุมการขอทานว่าด้วยหลักเกณฑ์และวิธีการในการคัดกรองผู้ทำการขอทาน",
    status: "prototype-from-pdf",
  },
  {
    id: "low-income-assistance",
    title: "การสงเคราะห์ผู้มีรายได้น้อย",
    category: "income-support",
    targetGroup: "ผู้มีรายได้น้อย",
    description: "การจ่ายเงินสงเคราะห์เพื่อการยังชีพและเงินสงเคราะห์ผู้ประสบปัญหาทางสังคมกรณีฉุกเฉิน",
    sourceLaw:
      "ระเบียบกระทรวงมหาดไทยว่าด้วยการจ่ายเงินสงเคราะห์เพื่อการยังชีพ และพระราชบัญญัติส่งเสริมการจัดสวัสดิการสังคม",
    sourceType: "ระเบียบ / พระราชบัญญัติ",
    agency: null,
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "การสงเคราะห์ผู้มีรายได้น้อย ระเบียบกระทรวง มหาดไทยว่าด้วยการจ่ายเงินสงเคราะห์เพื่อการยังชีพพ ศ เงินสงเคราะห์ผู้ประสบปัญหาทางสังคมกรณีฉุกเฉิน พระราชบัญญัติส่งเสริมการจัดสวัสดิการสังคมพ ศ",
    status: "prototype-from-pdf",
  },
  {
    id: "other-welfare",
    title: "สวัสดิการอื่น ๆ",
    category: "other",
    targetGroup: null,
    description: "รายการสวัสดิการอื่น ๆ ที่ปรากฏใน PDF เช่น กองทุนคุ้มครองเด็ก กองทุนการออมแห่งชาติ และสวัสดิการทหารผ่านศึก",
    sourceLaw:
      "พระราชบัญญัติคุ้มครองเด็ก พระราชบัญญัติกองทุนการออมแห่งชาติ และพระราชบัญญัติองค์การสงเคราะห์ทหารผ่านศึก",
    sourceType: "พระราชบัญญัติ / กฎกระทรวง / ประกาศ",
    agency: "กอช / อผศ",
    amountSummary: null,
    conditions: [],
    requiredDocuments: [],
    rawEvidence:
      "พระราชบัญญัติคุ้มครองเด็กพ ศ ... กองทุนคุ้มครองเด็ก พระราชบัญญัติกองทุนการออมแห่งชาติพ ศ กอช ... กฎกระทรวงกำหนดอัตราการจ่ายเงินสะสมและเงิน สมทบพศ ... สวัสดิการทหารผ่านศึก พระราชบัญญัติองค์การสงเคราะห์ทหารผ่านศึกพศ อผศ",
    status: "prototype-from-pdf",
  },
];

export default benefits;
