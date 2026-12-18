import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import Thread from "@/components/animations/Thread";
import TechTag from "@/components/ui/TechTag";
import Lines from "@/components/ui/Lines";
import { projectThreads } from "@/data/threads";
import type { ProjectRecord } from "@/lib/models/PortfolioState";
import SpaceLeanPreview from "./SpaceLeanPreview";
import SpaceAIPreview from "./SpaceAIPreview";
import SpaceSignPreview from "./SpaceSignPreview";
import VoiceSearchPreview from "./VoiceSearchPreview";
import OdooPreview from "./OdooPreview";

const previews = { lean: SpaceLeanPreview, ai: SpaceAIPreview, sign: SpaceSignPreview, voice: VoiceSearchPreview, odoo: OdooPreview };

interface Props { project: ProjectRecord; index: number; prevId?: string; nextId?: string; }

export default function ProjectShowcase({ project: p, index, prevId, nextId }: Props) {
  const Preview = previews[p.preview];
  const flip = index % 2 === 1;
  const nav = "grid h-9 w-9 place-items-center rounded-full border border-fg/30 transition-colors hover:border-accent hover:text-accent";
  const coverImage = p.screenshots?.[0]?.dataUrl ?? p.imageUrl;
  const containCover = p.imageUrl?.startsWith("/projects/") ?? false;
  const projectPath = `/projects/${encodeURIComponent(p.id)}`;
  return (
    <Reveal as="section" id={p.id} className="theme-light relative overflow-hidden bg-bg py-16 text-fg md:py-[6vw]">
      <Thread w={1440} h={900} paths={projectThreads[index % 2]} start="top 85%" end="bottom 85%" className="absolute left-0 top-0 z-20 hidden w-full md:block" />
      <div className="page relative z-10">
        <div data-reveal className="flex items-start justify-between gap-8">
          <p className="label">{p.number} / {p.category}</p>
          <div className="flex items-center gap-3">
            <p className="mono hidden max-w-[22rem] text-right text-[0.8rem] leading-relaxed md:block">{p.contribution}</p>
            <div className="flex gap-2">
              {prevId ? <a href={`#${prevId}`} aria-label="Previous project" className={nav}><ArrowUp size={14} /></a> : <span aria-hidden className={`${nav} opacity-25`}><ArrowUp size={14} /></span>}
              {nextId ? <a href={`#${nextId}`} aria-label="Next project" className={nav}><ArrowDown size={14} /></a> : <span aria-hidden className={`${nav} opacity-25`}><ArrowDown size={14} /></span>}
            </div>
          </div>
        </div>

        <h3 data-sline-group className={`display mt-8 text-[17vw] md:mt-[3vw] md:text-[12.5vw] ${flip ? "md:text-right" : ""}`}>
          <span className="sr-only">{p.name}</span>
          <Lines lines={[p.name]} attr="data-sline" />
        </h3>

        <div className="relative z-10 mt-6 grid gap-10 md:-mt-[2.2vw] md:grid-cols-12 md:items-end md:gap-[3vw]">
          <div className={`md:col-span-8 ${flip ? "md:order-2" : ""}`}>
            <Link href={projectPath} data-cursor="view" aria-label={`View ${p.name} case study`} className="block transition-transform duration-500 hover:-translate-y-1">
              {coverImage ? (
                <div className="overflow-hidden rounded-[3px] border border-fg/70 bg-bg2">
                  <img src={coverImage} alt={`${p.name} project visual`} loading="lazy" decoding="async" className={`max-h-[460px] w-full ${containCover ? "object-contain" : "object-cover"} grayscale contrast-105 transition-all duration-500 ease-out hover:scale-[1.01] hover:grayscale-0`} />
                </div>
              ) : (
                <Preview />
              )}
            </Link>
            <p className="mono mt-3 text-[0.7rem] text-muted">{p.previewNote}</p>
          </div>
          <div className={`md:col-span-4 ${flip ? "md:order-1" : ""}`}>
            <Link href={projectPath} className="group/title">
              <h4 data-reveal className="headline text-[clamp(1.5rem,2.3vw,2.4rem)] transition-colors group-hover/title:text-accent">{p.title}</h4>
            </Link>
            <p data-reveal className="mt-4 leading-relaxed text-fg2">{p.description}</p>
            <ul data-stagger className="mt-5 flex flex-wrap gap-2">{p.tech.map((t) => <li key={t}><TechTag>{t}</TechTag></li>)}</ul>
            <details data-reveal className="group mt-6 border-t border-fg/20">
              <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 label [&::-webkit-details-marker]:hidden">
                Features and contribution
                <ChevronDown aria-hidden size={16} className="transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <ul className="space-y-1.5 pb-4 text-[0.92rem] text-fg2">
                {p.capabilities.map((c) => <li key={c} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{c}</li>)}
              </ul>
              <p className="border-t border-fg/20 py-3.5 text-[0.92rem]"><span className="font-semibold">Contribution. </span><span className="text-fg2">{p.contribution}</span></p>
            </details>
            {p.href && (
              <a data-reveal href={p.href} target="_blank" rel="noopener noreferrer" className="label group/l mt-4 flex items-center justify-between border-b border-fg pb-3">
                Explore project <ArrowUpRight aria-hidden size={16} className="transition-transform duration-300 group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
              </a>
            )}
            <Link data-reveal href={projectPath} className="label group/l mt-4 flex items-center justify-between border-b border-fg pb-3">
              View case study <ArrowUpRight aria-hidden size={16} className="transition-transform duration-300 group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
