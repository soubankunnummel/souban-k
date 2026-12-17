import Reveal from "@/components/animations/Reveal";
import Thread from "@/components/animations/Thread";
import Lines from "@/components/ui/Lines";
import { bulb } from "@/data/threads";

interface Props {
  headlineLines: string[];
  lead: string;
  body: string;
}

export default function Philosophy({ headlineLines, lead, body }: Props) {
  return (
    <Reveal as="section" id="about" className="theme-light relative overflow-hidden bg-bg text-fg md:h-[63.8vw]">
      <Thread w={620} h={900} paths={bulb} start="top 40%" end="bottom 85%" className="absolute left-[48%] top-0 z-10 hidden w-[44%] md:block" />
      <div className="page relative z-20 pb-16 pt-[26vw] md:pb-24 md:pt-[11.4vw]">
        <h2 data-sline-group className="display text-[13.4vw] md:text-[8.4vw]">
          <span className="sr-only">{headlineLines.join(" ")}</span>
          <Lines lines={headlineLines} attr="data-sline" indent={headlineLines.map((_, index) => index % 2 ? 3.2 : 0)} />
        </h2>
        <p data-reveal className="mono mt-10 max-w-sm text-[0.85rem] leading-relaxed md:mt-[7vw]">
          {lead}
        </p>
        <p data-reveal className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-fg2">
          {body}
        </p>
      </div>
      <div className="relative mx-auto -mt-4 w-[88%] pb-24 md:hidden">
        <Thread w={620} h={900} paths={bulb} start="top 60%" end="bottom 85%" className="relative w-full" />
      </div>
    </Reveal>
  );
}
