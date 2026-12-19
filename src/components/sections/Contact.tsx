import { ArrowUpRight, Mail, Phone } from "lucide-react";
import Reveal from "@/components/animations/Reveal";
import Thread from "@/components/animations/Thread";
import Lines from "@/components/ui/Lines";
import ContactForm from "./ContactForm";
import { contactEmail, contactPhone, socialLinks } from "@/data/social-links";
import type { ThreadPath } from "@/components/animations/Thread";

const contactThread: ThreadPath[] = [
  { d: "M1008 0 V380 C1008 430 993 450 993 490", markers: [{ at: 0.3, kind: "dot", size: 6 }, { at: 1, kind: "ringdot", size: 22 }] },
];

export default function Contact() {
  const cta = `mailto:${contactEmail}`;
  const secondaryLinks = socialLinks.filter((link) => link.label !== "Email" && link.label !== "Phone");
  const getTrackingAttribute = (label: string) =>
    label === "GitHub" || label === "LinkedIn" || label === "Resume"
      ? { "data-track-click": label.toLowerCase() }
      : {};
  return (
    <Reveal as="section" id="contact" className="theme-light relative overflow-hidden bg-bg text-fg">
      <Thread w={1440} h={490} paths={contactThread} start="top 85%" end="top 10%" className="absolute left-0 top-0 z-10 hidden w-full md:block" />
      <div className="page relative z-20 pb-16 pt-[22vw] md:pb-[8vw] md:pt-[11.4vw]">
        <p data-reveal className="label text-fg2">07 / Contact</p>
        <h2 data-sline-group className="display mt-6 text-[12.6vw] md:text-[8.6vw]">
          <span className="sr-only">Have a problem worth solving?</span>
          <Lines lines={["HAVE A PROBLEM", "WORTH SOLVING?"]} attr="data-sline" indent={[0, 3.2]} />
        </h2>
        <div className="mt-10 flex flex-col gap-8 md:mt-[3vw] md:flex-row md:items-center md:justify-between">
          <p data-reveal className="max-w-md text-lg leading-relaxed text-fg2">
            Whether it&apos;s an interesting product, a technical challenge, or a new opportunity, let&apos;s talk.
          </p>
          <a data-reveal href={cta} className="group grid h-40 w-40 shrink-0 place-items-center rounded-full bg-accent text-center text-paper transition-transform duration-500 hover:scale-105 md:mr-[calc(30%-5rem)]">
            <span className="label !tracking-[0.14em] leading-snug">Let&apos;s build<br />something</span>
            <ArrowUpRight aria-hidden className="nudge -mt-10" />
          </a>
        </div>

        <div className="mt-20 grid gap-16 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
          <div data-reveal className="space-y-7">
            <div className="space-y-3">
              <p className="label text-fg2">Contact me directly</p>
              <a
                href={`tel:${contactPhone}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-fg/15 bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/10 text-accent">
                    <Phone aria-hidden size={18} />
                  </span>
                  <span>
                    <span className="block text-xs text-fg2">Call me</span>
                    <span className="mono mt-1 block text-base font-semibold text-fg">{contactPhone}</span>
                  </span>
                </span>
                <ArrowUpRight aria-hidden size={18} className="shrink-0 text-fg2 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a
                href={`mailto:${contactEmail}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-fg/15 bg-paper p-5 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                    <Mail aria-hidden size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-fg2">Email me</span>
                    <span className="mono mt-1 block break-all text-sm font-semibold text-fg sm:text-base">{contactEmail}</span>
                  </span>
                </span>
                <ArrowUpRight aria-hidden size={18} className="shrink-0 text-fg2 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>

            {secondaryLinks.length > 0 ? (
              <ul className="border-t border-fg/15">
                {secondaryLinks.map((l) => (
                  <li key={l.label} className="border-b border-fg/15">
                    <a href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...getTrackingAttribute(l.label)} className="group flex items-center justify-between gap-4 py-5 transition-colors hover:text-accent">
                      <span className="label text-fg2">{l.label}</span>
                      <span className="mono flex items-center gap-2 truncate text-[0.9rem]">{l.display}<ArrowUpRight aria-hidden size={16} className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <div id="contact-form" data-reveal className="scroll-mt-24"><ContactForm /></div>
        </div>
      </div>
    </Reveal>
  );
}
