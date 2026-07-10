const getEvidencePreview = (rawEvidence) => {
  if (!rawEvidence) {
    return "";
  }

  return rawEvidence.length > 120
    ? `${rawEvidence.slice(0, 120)}...`
    : rawEvidence;
};

function LawIngestionResult({ result }) {
  if (!result) {
    return null;
  }

  const benefits = result.structuredBenefits || [];

  return (
    <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-cyan-700">
            Law Ingestion Result
          </p>
          <h2 className="mt-2 font-thai text-2xl font-bold leading-tight text-slate-950">
            สิทธิ์ที่พบจากเอกสารนี้
          </h2>
        </div>
        <span className="inline-flex w-fit rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 font-thai text-xs font-semibold text-emerald-700">
          เพิ่มเข้า Prototype Benefit Database แล้ว
        </span>
      </div>

      <div className="mt-5 grid gap-3 rounded-2xl border border-cyan-50 bg-cyan-50/60 p-4">
        <p className="font-thai text-sm font-semibold text-slate-700">
          เอกสาร: {result.fileName || "ไม่ทราบชื่อเอกสาร"}
        </p>
        <p className="font-thai text-sm font-semibold text-slate-700">
          พบทั้งหมด: {benefits.length} สิทธิ์
        </p>
        <p className="font-thai text-sm font-semibold text-slate-700">
          สถานะ: เพิ่มเข้า Prototype Benefit Database แล้ว
        </p>
      </div>

      <div className="mt-5 grid gap-3">
        {benefits.length ? (
          benefits.map((benefit) => (
            <article
              className="rounded-2xl border border-cyan-100 bg-white/80 p-4"
              key={benefit.id}
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-thai text-base font-bold text-slate-950">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold uppercase text-cyan-700">
                    {benefit.category || "uncategorized"}
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                  {benefit.status}
                </span>
              </div>

              <div className="mt-3 grid gap-2 font-thai text-sm leading-6 text-slate-600">
                {benefit.agency ? <p>หน่วยงาน: {benefit.agency}</p> : null}
                {benefit.sourceLaw ? <p>กฎหมายอ้างอิง: {benefit.sourceLaw}</p> : null}
                {benefit.amountSummary ? <p>จำนวนเงิน: {benefit.amountSummary}</p> : null}
                {benefit.rawEvidence ? (
                  <p className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs leading-6 text-slate-500">
                    หลักฐาน: {getEvidencePreview(benefit.rawEvidence)}
                  </p>
                ) : null}
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-cyan-100 bg-cyan-50/60 px-4 py-3 font-thai text-sm font-semibold text-slate-700">
            ไม่พบสิทธิ์จากเอกสารนี้
          </p>
        )}
      </div>
    </section>
  );
}

export default LawIngestionResult;
