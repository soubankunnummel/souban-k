import Reveal from "@/components/animations/Reveal";
import Lines from "@/components/ui/Lines";
import type { SkillGroupRecord } from "@/lib/models/PortfolioState";

export default function Toolkit({ skills }: { skills: SkillGroupRecord[] }) {
  return (
    <Reveal as="section" id="toolkit" className="theme-light sect bg-bg text-fg">
      <div className="page">
        <p data-reveal className="label text-fg2">05 / Technology</p>
        <h2 data-sline-group className="display mt-6 text-[14vw] md:text-[8.4vw]">
          <span className="sr-only">The tools behind the work.</span>
          <Lines lines={["THE TOOLS", "BEHIND THE WORK."]} attr="data-sline" indent={[0, 3.2]} />
        </h2>
        <dl data-stagger className="mt-14 md:mt-[6vw]">
          {skills.map((c) => (
            <div key={c.id} className="grid gap-3 border-t border-fg/15 py-6 md:grid-cols-[14rem_1fr] md:gap-8">
              <dt className="label pt-2 text-fg2">{c.name}</dt>
              <dd className="flex flex-wrap gap-x-6 gap-y-1 text-[clamp(1.4rem,2.8vw,2.6rem)] font-semibold tracking-[-0.035em]">
                {c.tools.map((t) => <span key={t} className="cursor-default decoration-accent decoration-[3px] underline-offset-[7px] transition-colors hover:underline">{t}</span>)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Reveal>
  );
}
