import { Check } from "lucide-react";
import FloatingCard from "./FloatingCard.jsx";

const PARTICLES = ["left-2"];
const NODE_POSITIONS = [
  "top-[8.5%]",
  "top-[25.2%]",
  "top-[41.8%]",
  "top-[58.4%]",
  "top-[75%]",
  "top-[91.6%]",
];

const NODE_STYLES = {
  completed: "border-emerald-500 bg-emerald-500 text-white shadow-[0_0_14px_rgba(16,185,129,0.28)]",
  active:
    "animate-status-dot border-blue-500 bg-blue-500 text-white shadow-[0_0_22px_rgba(59,130,246,0.55)]",
  pending: "border-slate-300 bg-white/90 text-slate-400",
};

function TimelineNode({ state }) {
  if (state === "completed") {
    return <Check aria-hidden="true" className="h-3 w-3" />;
  }

  if (state === "active") {
    return <span aria-hidden="true" className="h-2 w-2 rounded-full bg-white" />;
  }

  return <span aria-hidden="true" className="h-2 w-2 rounded-full border border-current" />;
}

function HeroVisual({ visual }) {
  return (
    <div className="relative mx-auto mt-14 h-[420px] w-full max-w-[560px] lg:mt-0 lg:h-[540px] 2xl:h-[620px]">
      <div className="absolute inset-0 rounded-[2rem] border border-white/70 bg-white/55 shadow-soft backdrop-blur-2xl" />
      <div className="absolute inset-0 rounded-[2rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(224,242,254,0.42))]" />
      <div className="absolute inset-0 rounded-[2rem] bg-[linear-gradient(rgba(14,116,144,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(14,116,144,0.08)_1px,transparent_1px)] bg-[size:36px_36px] opacity-35 [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]" />

      <div className="relative h-full overflow-hidden rounded-[2rem] px-5 py-6 md:px-8">
        <div className="pointer-events-none absolute left-2 top-8 z-0 hidden h-[calc(100%-4rem)] w-0.5 overflow-hidden rounded-full bg-cyan-400/15 md:block">
          <div className="h-full w-0.5 animate-line-flow bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent" />
        </div>
        <div className="pointer-events-none absolute left-2 top-[37%] z-0 hidden h-[18%] w-0.5 rounded-full bg-cyan-400/35 shadow-[0_0_24px_rgba(34,211,238,0.45)] md:block" />
        <div className="pointer-events-none absolute left-6 right-6 top-1/2 z-0 h-px overflow-hidden rounded-full bg-cyan-200/40 md:hidden">
          <div className="h-px w-full animate-line-flow-x bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />
        </div>

        {visual.workflowStages.map((stage, index) => (
          <span
            aria-hidden="true"
            className={`${NODE_POSITIONS[index]} ${NODE_STYLES[stage.state]} pointer-events-none absolute left-2 z-20 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border md:inline-flex`}
            data-workflow-node={stage.state}
            key={stage.title}
          >
            <TimelineNode state={stage.state} />
          </span>
        ))}

        {PARTICLES.map((particle) => (
          <span
            aria-hidden="true"
            className={`${particle} absolute top-8 z-[2] hidden h-1.5 w-1.5 -translate-x-1/2 animate-workflow-particle rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.9)] md:block`}
            key={particle}
          />
        ))}
        <span
          aria-hidden="true"
          className="absolute left-6 top-1/2 z-[2] h-1.5 w-1.5 -translate-y-1/2 animate-workflow-particle-x rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(34,211,238,0.9)] md:hidden"
        />

        <div className="relative z-10 flex h-full snap-x gap-4 overflow-x-auto pb-4 pr-2 md:grid md:snap-none md:grid-rows-6 md:gap-3 md:overflow-visible md:pb-0 md:pr-0">
          {visual.workflowStages.map((stage) => (
            <FloatingCard key={stage.title} {...stage} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default HeroVisual;