import Link from "next/link";
import Reveal from "@/components/animations/Reveal";
import Lines from "@/components/ui/Lines";
import TechTag from "@/components/ui/TechTag";
import type { ExperienceRecord } from "@/lib/models/PortfolioState";

export default function Experience({ experience }: { experience: ExperienceRecord[] }) {
  return (
    <Reveal as="section" id="experience" className="theme-dark sect bg-bg text-fg">
      <div className="page">
        <p data-reveal className="label text-fg2">04 / Experience</p>
        <h2 data-sline-group className="display mt-6 text-[11vw] md:text-[6.5vw]">
          <span className="sr-only">Engineering through real-world challenges.</span>
          <Lines lines={["ENGINEERING THROUGH", "REAL-WORLD CHALLENGES."]} attr="data-sline" />
        </h2>

        <div className="relative mt-16 md:mt-[8vw]">
          <div aria-hidden className="absolute bottom-0 left-[5px] top-2 w-px bg-line md:left-[calc(25%-1px)]"><div data-line-y className="h-full w-px bg-accent" /></div>
          <ol className="space-y-16 md:space-y-[7vw]">
            {experience.map((e) => (
              <li key={e.company} className="relative grid gap-5 pl-8 md:grid-cols-[25%_1fr] md:gap-0 md:pl-0">
                <span aria-hidden className="absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border border-accent bg-bg md:left-[calc(25%-5px)]" />
                <div data-reveal className="md:pr-12">
                  <p className="label text-fg2">{e.period}</p>
                  {e.companyLinkedIn && /^https?:\/\//i.test(e.companyLinkedIn) ? (
                    <a
                      href={e.companyLinkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono mt-3 inline-block text-[0.95rem] underline-offset-4 hover:text-accent hover:underline"
                    >
                      {e.company}
                    </a>
                  ) : (
                    <p className="mono mt-3 text-[0.95rem]">{e.company}</p>
                  )}
                  <p className="text-sm text-fg2">{e.companyNote}</p>
                </div>
                <div className="md:pl-14">
                  <Link href={`/experience/${encodeURIComponent(e.slug)}`} className="group/role">
                    <h3 data-reveal className="display text-[clamp(2.2rem,5.2vw,5.5rem)] transition-colors group-hover/role:text-accent">{e.role}</h3>
                  </Link>
                  {e.summary && <p className="mt-4 max-w-2xl leading-relaxed text-fg2">{e.summary}</p>}
                  <ul data-stagger className="mt-6 max-w-2xl space-y-3 text-fg2">
                    {e.responsibilities.map((r) => <li key={r} className="flex gap-3 leading-relaxed"><span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-accent" />{r}</li>)}
                  </ul>
                  {e.notable && (
                    <div data-reveal className="mt-6 max-w-2xl border-t border-line pt-5">
                      <p className="label mb-3 text-fg2">Notable work</p>
                      <ul className="mono space-y-1.5 text-[0.85rem]">{e.notable.map((n) => <li key={n}>{n}</li>)}</ul>
                    </div>
                  )}
                  {e.skillsLearned && e.skillsLearned.length > 0 && (
                    <div className="mt-6">
                      <p className="label mb-3 text-fg2">Skills developed</p>
                      <ul className="flex flex-wrap gap-2">{e.skillsLearned.map((skill) => <li key={skill}><TechTag>{skill}</TechTag></li>)}</ul>
                    </div>
                  )}
                  <ul data-stagger className="mt-6 flex flex-wrap gap-2">{(e.tools?.length ? e.tools : e.tech).map((tool) => <li key={tool}><TechTag>{tool}</TechTag></li>)}</ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Reveal>
  );
}
