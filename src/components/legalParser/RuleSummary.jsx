function RuleSummary({ rule }) {
  if (!rule) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
      <p className="text-sm font-semibold text-cyan-700">Rule Summary</p>
      <h2 className="mt-3 font-thai text-2xl font-bold leading-tight text-slate-950">
        {rule.name}
      </h2>
      <p className="mt-4 font-thai text-base leading-8 text-slate-600">
        {rule.summary}
      </p>
    </section>
  );
}

export default RuleSummary;