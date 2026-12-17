import { ArrowDown } from "lucide-react";
import HeroMotion from "@/components/animations/HeroMotion";
import Thread from "@/components/animations/Thread";
import Lines from "@/components/ui/Lines";
import { heroDesktop, heroMobile } from "@/data/threads";
import type { PortfolioStateData } from "@/lib/models/PortfolioState";

export default function Hero({ state }: { state: PortfolioStateData }) {
  return (
    <HeroMotion className="theme-dark relative overflow-hidden bg-bg text-fg [height:clamp(205vw,100svh,240vw)] md:[height:clamp(62.5vw,100svh,75vw)]">
      <Thread w={1440} h={900} paths={heroDesktop} start="top top" end="bottom 40%" className="absolute left-0 top-0 z-10 hidden w-full md:block" />
      <Thread w={390} h={800} paths={heroMobile} start="top top" end="bottom 40%" className="absolute left-0 top-0 z-10 w-full md:hidden" />

      <h1 aria-label={state.heroHeadlineLines.join(" ")} className="display absolute inset-x-0 top-[30vw] px-[2.6vw] md:top-[11.4vw]">
        <span className="hidden text-[9.7vw] md:block">
          <Lines lines={state.heroHeadlineLines} />
        </span>
        <span className="block text-[15.4vw] md:hidden">
          <Lines lines={state.heroHeadlineLines} />
        </span>
      </h1>

      <div className="absolute bottom-[4%] left-[2.6vw] max-w-[22rem] space-y-3 md:bottom-[6%]">
        <p data-h-fade className="mono text-[0.78rem] leading-relaxed text-fg md:text-[0.9rem]">
          {state.heroSubtext}
        </p>
        <p data-h-fade className="label flex items-center gap-2 !text-[0.64rem] text-fg2">
          <span aria-hidden className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />
          {state.availability} · {state.location.split(" · ")[0]}
        </p>
        {state.resumes.length > 0 && (
          <a
            href="/api/resume?download=1"
            data-track-click="resume"
            className="label inline-flex !text-[0.64rem] text-fg transition-colors hover:text-accent"
          >
            Download resume
          </a>
        )}
      </div>
      <a data-h-fade href="#about" className="label absolute bottom-[4%] right-[2.6vw] z-20 hidden items-center md:flex gap-3 !text-[0.64rem] text-fg md:bottom-[6%]">
        Scroll to follow the thread <ArrowDown aria-hidden size={14} className="nudge text-accent" />
      </a>
    </HeroMotion>
  );
}
