const MOCK_PARSE_DELAY = 1200;

export function parseLegalText(text) {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        id: "elderly-bangkok-rule",
        name: "สิทธิ์เงินช่วยเหลือผู้สูงอายุในกรุงเทพมหานคร",
        sourceText: text,
        summary:
          "กฎหมายฉบับนี้กำหนดให้ผู้มีอายุ 60 ปีขึ้นไป มีภูมิลำเนาอยู่ในกรุงเทพมหานคร และมีรายได้ต่ำกว่าเกณฑ์ที่กำหนด มีสิทธิ์ได้รับเงินช่วยเหลือตามหลักเกณฑ์ของโครงการ",
        conditions: [
          "อายุ ≥ 60 ปี",
          "จังหวัด = กรุงเทพมหานคร",
          "รายได้ต่ำกว่าเกณฑ์",
        ],
        jsonLogic: {
          and: [
            { ">=": [{ var: "age" }, 60] },
            { "==": [{ var: "province" }, "กรุงเทพมหานคร"] },
            { "<": [{ var: "income" }, { var: "income_threshold" }] },
          ],
        },
        confidence: 98,
        parsedAt: new Date().toISOString(),
      });
    }, MOCK_PARSE_DELAY);
  });
}