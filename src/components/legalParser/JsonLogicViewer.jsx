function JsonLogicViewer({ jsonLogic }) {
  if (!jsonLogic) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-glass backdrop-blur-2xl">
      <p className="text-sm font-semibold text-cyan-700">Generated JSON Logic</p>
      <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-slate-200 bg-slate-950 p-4 text-sm leading-7 text-cyan-50 shadow-inner">
        <code>{JSON.stringify(jsonLogic, null, 2)}</code>
      </pre>
    </section>
  );
}

export default JsonLogicViewer;