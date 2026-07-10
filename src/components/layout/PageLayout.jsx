function PageLayout({ children }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-950">
      {children}
    </main>
  );
}

export default PageLayout;
