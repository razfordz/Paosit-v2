function SaveRulePanel({
  canApprove,
  isApproved,
  reviewChecks,
  onReviewChange,
  onApprove,
}) {
  const checklist = [
    ["summary", "Rule Summary Correct"],
    ["conditions", "Conditions Correct"],
    ["jsonLogic", "JSON Logic Correct"],
  ];

  return (
    <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
      <p className="font-thai text-lg font-semibold text-slate-950">
        Officer Review
      </p>
      <div className="mt-4 grid gap-3">
        {checklist.map(([key, label]) => (
          <label
            className="flex items-center gap-3 rounded-2xl border border-cyan-50 bg-white/60 px-4 py-3 font-thai text-sm font-semibold text-slate-700"
            key={key}
          >
            <input
              checked={reviewChecks[key]}
              className="h-4 w-4 accent-cyan-600"
              onChange={(event) => onReviewChange(key, event.target.checked)}
              type="checkbox"
            />
            {label}
          </label>
        ))}
      </div>

      <button
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-cyan-600 px-6 font-thai text-button text-white shadow-soft transition duration-300 hover:scale-[1.02] hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
        disabled={!canApprove || isApproved}
        onClick={onApprove}
        type="button"
      >
        อนุมัติและบันทึก
      </button>

      {isApproved ? (
        <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white">
              ✓
            </span>
            <div>
              <p className="font-thai text-base font-bold text-emerald-800">
                บันทึกเงื่อนไขสำเร็จ
              </p>
              <p className="mt-1 font-thai text-sm leading-6 text-emerald-700">
                พร้อมนำไปจับคู่กับข้อมูลประชาชน
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default SaveRulePanel;
