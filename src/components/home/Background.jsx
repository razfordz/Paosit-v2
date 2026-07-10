function Background() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8fcff_0%,#eaf8ff_42%,#ffffff_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_24%,rgba(34,211,238,0.24),transparent_34%),radial-gradient(circle_at_18%_78%,rgba(59,130,246,0.16),transparent_30%)] animate-glow-shift" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(14,116,144,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(14,116,144,0.08)_1px,transparent_1px)] bg-[size:56px_56px] opacity-35 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_78%,transparent)]" />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/95 to-transparent" />
    </div>
  );
}

export default Background;
