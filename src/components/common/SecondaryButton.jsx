function SecondaryButton({ children }) {
  return (
    <button
      className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/70 bg-white/60 px-6 text-button text-slate-800 shadow-sm backdrop-blur-xl transition duration-300 hover:scale-[1.03] hover:border-cyan-200 hover:bg-white/90 focus:outline-none focus:ring-4 focus:ring-cyan-100"
      type="button"
    >
      {children}
    </button>
  );
}

export default SecondaryButton;
