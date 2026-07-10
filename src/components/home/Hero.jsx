import { homeContent } from "../../data/home.js";
import PageLayout from "../layout/PageLayout.jsx";
import Background from "./Background.jsx";
import HeroContent from "./HeroContent.jsx";
import HeroVisual from "./HeroVisual.jsx";

function Hero() {
  return (
    <PageLayout>
      <Background />
      <section className="relative z-10 flex min-h-screen items-center px-6 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <HeroContent content={homeContent} />
          <HeroVisual visual={homeContent.visual} />
        </div>
      </section>
    </PageLayout>
  );
}

export default Hero;
