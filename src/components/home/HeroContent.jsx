import PrimaryButton from "../common/PrimaryButton.jsx";
import SecondaryButton from "../common/SecondaryButton.jsx";

function HeroContent({ content }) {
  return (
    <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-start text-left lg:mx-0">
      <div className="animate-fade-up rounded-full border border-cyan-200/80 bg-white/70 px-4 py-2 text-badge uppercase tracking-normal text-cyan-800 shadow-sm backdrop-blur-xl">
        {content.badge}
      </div>

      <h1 className="mt-7 animate-fade-up whitespace-pre-line text-hero-mobile font-extrabold text-slate-950 [animation-delay:80ms] sm:text-hero-tablet lg:text-hero-desktop">
        {content.headline}
      </h1>

      <p className="mt-5 animate-fade-up whitespace-pre-line font-thai text-thai-hero-mobile text-cyan-900 [animation-delay:140ms] sm:text-thai-hero-tablet lg:text-thai-hero-desktop">
        {content.thaiHeadline}
      </p>

      <p className="mt-5 max-w-[560px] animate-fade-up text-body-copy text-slate-600 [animation-delay:200ms]">
        {content.description}
      </p>

      <div className="mt-7 flex animate-fade-up flex-col gap-3 [animation-delay:260ms] min-[420px]:flex-row">
        <PrimaryButton to="/legal-parser">{content.actions.primary}</PrimaryButton>
        <SecondaryButton>{content.actions.secondary}</SecondaryButton>
      </div>
    </div>
  );
}

export default HeroContent;
