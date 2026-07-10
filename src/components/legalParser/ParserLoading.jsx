const steps = [
  { label: "อ่านข้อความ...", state: "done" },
  { label: "ดึงเงื่อนไข...", state: "done" },
  { label: "สร้าง JSON Logic...", state: "active" },
];

function ParserLoading() {
  return (
    <section className="rounded-[2rem] border border-cyan-100 bg-cyan-50/70 p-8 shadow-glass backdrop-blur-2xl">
      <div className="flex items-center gap-4">
        <span className="h-3 w-3 animate-ping rounded-full bg-cyan-500" />
        <div>
          <p className="font-thai text-xl font-bold text-slate-950">
            AI กำลังอ่านกฎหมาย...
          </p>
          <p className="mt-1 font-thai text-sm leading-6 text-slate-600">
            กำลังแปลงข้อความกฎหมายเป็นเงื่อนไขที่ระบบใช้จับคู่ข้อมูลประชาชนได้
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4">
        {steps.map((step) => (
          <div
            className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/70 px-4 py-3"
            key={step.label}
          >
            <span className="font-thai text-sm font-semibold text-slate-700">
              {step.label}
            </span>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                step.state === "done"
                  ? "bg-emerald-500 text-white"
                  : "animate-pulse bg-cyan-500 text-white"
              }`}
            >
              {step.state === "done" ? "✓" : "..."}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-8 h-2 overflow-hidden rounded-full bg-white/80">
        <div className="h-full w-3/4 animate-pulse rounded-full bg-cyan-500" />
      </div>
    </section>
  );
}

export default ParserLoading;