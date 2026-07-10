const formatConditionEvidence = (condition) => {
  if (typeof condition === "string") {
    return condition;
  }

  if (!condition || typeof condition !== "object") {
    return "";
  }

  if (condition.field === "age") {
    return `อายุ ${condition.operator} ${condition.value}`;
  }

  if (condition.field === "nationality") {
    return `สัญชาติ ${condition.operator} ${condition.value}`;
  }

  return `${condition.field} ${condition.operator} ${condition.value}`;
};

const getConditionItems = (rule) => {
  if (Array.isArray(rule?.eligibilityConditions)) {
    return rule.eligibilityConditions.map(formatConditionEvidence).filter(Boolean);
  }

  if (Array.isArray(rule?.conditions)) {
    return rule.conditions.filter(Boolean);
  }

  return [];
};

const getExtractedInfoItems = (rule) => {
  const items = [];

  if (rule?.entity || rule?.name) {
    items.push(`ประเภทสิทธิ์: ${rule.entity || rule.name}`);
  }

  if (rule?.sourceArticle) {
    items.push(`แหล่งอ้างอิง: ${rule.sourceArticle}`);
  }

  return items;
};

function AiReviewSummary({ rule }) {
  if (!rule) {
    return null;
  }

  const extractedInfoItems = getExtractedInfoItems(rule);
  const conditionItems = getConditionItems(rule);
  const evidenceItems = [...extractedInfoItems, ...conditionItems];

  console.log("AI Review Summary Data:", {
    parsedRule: rule,
    evidenceItems,
  });

  return (
    <section className="rounded-3xl border border-cyan-100 bg-white/80 p-6 shadow-glass backdrop-blur-2xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-cyan-700">
            AI Review Summary
          </p>
          <h2 className="mt-2 font-thai text-2xl font-bold leading-tight text-slate-950">
            วิเคราะห์สำเร็จ
          </h2>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-thai text-xs font-semibold text-amber-700">
          ต้องตรวจสอบโดยเจ้าหน้าที่
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
          <p className="font-thai text-sm font-semibold text-slate-600">
            ความมั่นใจ
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-950">
            {rule.confidence ?? 0}%
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
          <p className="font-thai text-sm font-semibold text-slate-600">
            ตรวจพบเงื่อนไข
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-950">
            {rule.conditions?.length || 0} ข้อ
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-white/80 bg-white/75 p-4">
        <p className="font-thai text-sm font-bold text-slate-950">
          ข้อมูลที่ถอดมาแล้ว:
        </p>

        {evidenceItems.length ? (
          <div className="mt-3 grid gap-4">
            <div>
              <p className="font-thai text-xs font-bold uppercase text-cyan-700">
                Extracted Info
              </p>
              <div className="mt-2 grid gap-2">
                {extractedInfoItems.map((item) => (
                  <p
                    className="rounded-2xl border border-cyan-100 bg-cyan-50/60 px-4 py-2 font-thai text-sm font-semibold text-slate-700"
                    key={item}
                  >
                    {item}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <p className="font-thai text-xs font-bold uppercase text-cyan-700">
                Conditions Checked
              </p>
              <div className="mt-2 grid gap-2">
                {conditionItems.map((item) => (
                  <p
                    className="rounded-2xl border border-cyan-100 bg-cyan-50/60 px-4 py-2 font-thai text-sm font-semibold text-slate-700"
                    key={item}
                  >
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-2 font-thai text-sm font-semibold text-emerald-800">
            ไม่พบข้อมูลที่ถอดมา
          </p>
        )}
      </div>

      <p className="mt-5 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 font-thai text-sm font-semibold text-amber-800">
        กรุณาตรวจสอบความถูกต้องก่อนบันทึกเงื่อนไข
      </p>
    </section>
  );
}

export default AiReviewSummary;
