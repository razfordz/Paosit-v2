import {
  Bot,
  Check,
  Circle,
  FileText,
  HandCoins,
  Landmark,
  ScrollText,
  UsersRound,
} from "lucide-react";

const ICONS = {
  law: ScrollText,
  ai: Bot,
  citizens: UsersRound,
  dossier: FileText,
  review: Landmark,
  delivery: HandCoins,
};

const STATE_STYLES = {
  completed: {
    card: "border-white/90 bg-white/85 opacity-80",
    iconWrap: "border-emerald-100 bg-emerald-50 text-emerald-600",
    status: "text-emerald-700",
    marker: "bg-emerald-500 text-white",
    effect: "",
  },
  active: {
    card: "animate-active-card border-blue-200/90 bg-blue-50/90 shadow-[0_18px_46px_rgba(37,99,235,0.18)]",
    iconWrap: "border-blue-200 bg-white text-blue-600",
    status: "text-blue-700",
    marker: "animate-status-dot bg-blue-500 text-white shadow-[0_0_18px_rgba(59,130,246,0.8)]",
    effect: "animate-active-float",
  },
  pending: {
    card: "border-slate-200/80 bg-white/80 opacity-70",
    iconWrap: "border-slate-200 bg-slate-50 text-slate-400",
    status: "text-slate-500",
    marker: "border border-slate-300 bg-white text-slate-400",
    effect: "",
  },
};

function StateMarker({ state }) {
  if (state === "completed") {
    return (
      <>
        <Check aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Completed</span>
      </>
    );
  }

  if (state === "active") {
    return <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white" />;
  }

  return <Circle aria-hidden="true" className="h-3 w-3" />;
}

function FloatingCard({ icon, title, state, statusLabel, statusLines, delayClass }) {
  const Icon = ICONS[icon] ?? FileText;
  const styles = STATE_STYLES[state] ?? STATE_STYLES.pending;

  return (
    <article
      className={
        "group relative z-10 flex min-w-[220px] snap-center items-center gap-3 rounded-2xl p-3.5 backdrop-blur-2xl transition duration-300 hover:scale-[1.02] md:min-w-0 md:animate-fade-up " +
        styles.card +
        " " +
        styles.effect +
        " " +
        delayClass
      }
    >
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-sm ${styles.iconWrap}`}>
        <Icon aria-hidden="true" className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-card-title text-slate-950">{title}</h3>
          <span
            className={`inline-flex h-5 shrink-0 animate-fade-up items-center justify-center gap-1 rounded-full px-1.5 text-[11px] font-semibold leading-none ${styles.marker}`}
          >
            <StateMarker state={state} />
          </span>
        </div>
        <div className="mt-1 space-y-0.5">
          <p className={`truncate text-card-status ${styles.status}`}>
            {statusLabel}
          </p>
          {statusLines.map((line) => (
            <p className="truncate text-card-status text-slate-600" key={line}>
              {line}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}

export default FloatingCard;