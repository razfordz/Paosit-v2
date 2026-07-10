const DOCUMENT_TYPE_LABELS = {
  law: "กฎหมาย",
  "benefit-reference": "เอกสารอ้างอิงสิทธิ์",
  unknown: "ไม่ทราบประเภท",
};

function DocumentAnalysisCard({ qualityReport }) {
  if (!qualityReport) {
    return null;
  }

  const documentTypeLabel =
    DOCUMENT_TYPE_LABELS[qualityReport.documentType] || DOCUMENT_TYPE_LABELS.unknown;
  const thaiRatio = `${(qualityReport.thaiCharacterRatio * 100).toFixed(2)}%`;

  return (
    <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-cyan-700">
            Document Analysis
          </p>
          <h2 className="mt-2 font-thai text-2xl font-bold leading-tight text-slate-950">
            M0 Quality Check
          </h2>
        </div>
        <span className="inline-flex w-fit rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 font-thai text-xs font-semibold text-cyan-700">
          {documentTypeLabel}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
          <p className="font-thai text-sm font-semibold text-slate-600">
            ไฟล์
          </p>
          <p className="mt-1 break-words font-thai text-sm font-bold text-slate-950">
            {qualityReport.fileName || "ไม่ทราบชื่อไฟล์"}
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
          <p className="font-thai text-sm font-semibold text-slate-600">
            สถานะ
          </p>
          <p className="mt-1 font-thai text-sm font-bold text-slate-950">
            {qualityReport.canParse ? "พร้อมประมวลผล" : "ควรตรวจสอบก่อน"}
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
          <p className="font-thai text-sm font-semibold text-slate-600">
            จำนวนตัวอักษร
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-950">
            {qualityReport.characterCount.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-4">
          <p className="font-thai text-sm font-semibold text-slate-600">
            สัดส่วนอักษรไทย
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-950">{thaiRatio}</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="font-thai text-sm font-bold text-slate-950">
          Detected anchors
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {qualityReport.detectedAnchors.length ? (
            qualityReport.detectedAnchors.map((anchor) => (
              <span
                className="rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1 font-thai text-xs font-semibold text-cyan-700"
                key={anchor}
              >
                {anchor}
              </span>
            ))
          ) : (
            <span className="rounded-full border border-slate-100 bg-slate-50 px-3 py-1 font-thai text-xs font-semibold text-slate-500">
              ไม่พบ anchor
            </span>
          )}
        </div>
      </div>

      <div className="mt-5">
        <p className="font-thai text-sm font-bold text-slate-950">Warnings</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {qualityReport.warnings.length ? (
            qualityReport.warnings.map((warning) => (
              <span
                className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700"
                key={warning}
              >
                {warning}
              </span>
            ))
          ) : (
            <span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 font-thai text-xs font-semibold text-emerald-700">
              ไม่พบปัญหาคุณภาพเอกสาร
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export default DocumentAnalysisCard;
