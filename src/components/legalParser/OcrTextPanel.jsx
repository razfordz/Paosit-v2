const formatCount = (value) => new Intl.NumberFormat("th-TH").format(value || 0);

const OCR_ITEMS = [
  {
    key: "originalOcrText",
    label: "Original OCR",
  },
  {
    key: "cleanedOcrText",
    label: "Cleaned OCR",
  },
  {
    key: "relevantOcrText",
    label: "Relevant OCR sent to AI",
  },
];

const getReasonText = (paragraphScore) => {
  const reasons = [];

  if (paragraphScore.positiveMatches?.length) {
    reasons.push(`contains ${paragraphScore.positiveMatches.join(", ")}`);
  }

  if (paragraphScore.negativeMatches?.length) {
    reasons.push(`contains ${paragraphScore.negativeMatches.join(", ")}`);
  }

  return reasons.join(" / ") || "no matched keywords";
};

function OcrTextPanel({ ocrTextVersions }) {
  const {
    originalOcrText,
    cleanedOcrText,
    relevantOcrText,
    paragraphScores = [],
    relevantParagraphCount = 0,
    totalParagraphCount = 0,
  } = ocrTextVersions;
  const hasOcrText = Boolean(originalOcrText || cleanedOcrText || relevantOcrText);

  if (!hasOcrText) {
    return null;
  }

  return (
    <details className="mt-4 rounded-2xl border border-cyan-100 bg-white/70 p-4">
      <summary className="cursor-pointer font-thai text-sm font-bold text-slate-800">
        ดูข้อความ OCR ทั้งหมด
      </summary>

      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-3">
          <p className="font-thai text-xs font-semibold text-slate-500">OCR ทั้งหมด</p>
          <p className="mt-1 font-thai text-lg font-bold text-slate-950">
            {formatCount(originalOcrText.length)} ตัวอักษร
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-3">
          <p className="font-thai text-xs font-semibold text-slate-500">Cleaned</p>
          <p className="mt-1 font-thai text-lg font-bold text-slate-950">
            {formatCount(cleanedOcrText.length)} ตัวอักษร
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-3">
          <p className="font-thai text-xs font-semibold text-slate-500">ส่งเข้า AI</p>
          <p className="mt-1 font-thai text-lg font-bold text-slate-950">
            {formatCount(relevantOcrText.length)} ตัวอักษร
          </p>
        </div>
        <div className="rounded-2xl border border-cyan-50 bg-cyan-50/70 p-3">
          <p className="font-thai text-xs font-semibold text-slate-500">
            Relevant Paragraphs
          </p>
          <p className="mt-1 font-thai text-lg font-bold text-slate-950">
            {formatCount(relevantParagraphCount)}/{formatCount(totalParagraphCount)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4">
        {OCR_ITEMS.map(({ key, label }) => (
          <div key={key}>
            <p className="font-thai text-sm font-bold text-slate-700">{label}</p>
            <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-100 bg-white/80 p-3 font-thai text-xs leading-6 text-slate-600">
              {ocrTextVersions[key]}
            </pre>
          </div>
        ))}
      </div>

      {paragraphScores.length ? (
        <div className="mt-4">
          <p className="font-thai text-sm font-bold text-slate-700">
            Paragraph relevance scores
          </p>
          <div className="mt-2 grid max-h-72 gap-2 overflow-auto">
            {paragraphScores.map((paragraphScore) => (
              <article
                className="rounded-2xl border border-slate-100 bg-white/80 p-3"
                key={paragraphScore.index}
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-thai text-sm font-bold text-slate-800">
                    Paragraph {paragraphScore.index + 1}
                  </p>
                  <p className="font-thai text-xs font-semibold text-cyan-700">
                    Score {paragraphScore.score}
                    {paragraphScore.selected ? " · sent to AI" : ""}
                  </p>
                </div>
                <p className="mt-2 font-thai text-xs leading-5 text-slate-500">
                  Reason: {getReasonText(paragraphScore)}
                </p>
                <p className="mt-2 line-clamp-3 font-thai text-xs leading-5 text-slate-600">
                  {paragraphScore.paragraph}
                </p>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </details>
  );
}

export default OcrTextPanel;
