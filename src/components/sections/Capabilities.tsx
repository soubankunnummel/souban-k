import Reveal from "@/components/animations/Reveal";
import Thread from "@/components/animations/Thread";
import Lines from "@/components/ui/Lines";
import { capabilityGroups } from "@/data/capabilities";
import { capArc, capHeader } from "@/data/threads";

const N = 6;

export default function Capabilities() {
  const arc = capArc(N);
  // Attach the item text to each arc node so it appears as the line reaches it.
  const withText = arc.map((p, i) => i === 1 || i === 2
    ? { ...p, labels: capabilityGroups[i - 1].items.map((it, k) => ({ at: (k + 0.5) / N, text: it.name, sub: it.text, big: true, side: (i === 1 ? "l" : "r") as "l" | "r", dx: 26 })) }
    : p);

  return (
    <Reveal as="section" id="capabilities" className="theme-dark bg-bg text-fg">
      {/* Header chapter */}
      <div data-thread-scope className="relative overflow-hidden md:[aspect-ratio:1440/640]">
        <Thread w={1440} h={640} paths={capHeader} start="top 85%" end="bottom 70%" className="absolute left-0 top-0 z-10 hidden w-full md:block" />
        <div className="page relative z-20 pb-20 pt-[34vw] md:pb-0 md:pt-[11.6vw]">
          <p data-reveal className="label text-fg2">02 / Capabilities</p>
          <h2 data-sline-group className="display mt-6 text-[10.8vw] md:text-[6.5vw]">
            <span className="sr-only">I build the experience. And the systems behind it.</span>
            <Lines lines={["I BUILD THE EXPERIENCE.", "AND THE SYSTEMS"]} attr="data-sline" />
            <span aria-hidden className="line-clip text-accent"><span data-sline data-i="2">BEHIND IT.</span></span>
          </h2>
        </div>
      </div>

      {/* Arc diagram (desktop) */}
      <div className="relative hidden lg:block [aspect-ratio:1200/1000]">
        <p data-reveal className="label absolute left-[16%] top-[7.5%] z-20 text-fg">Full-stack engineering</p>
        <p data-reveal className="label absolute right-[16%] top-[7.5%] z-20 text-fg">AI &amp; intelligent systems</p>
        <Thread w={1200} h={1000} paths={withText} start="top 70%" end="bottom 85%" className="w-full" />
      </div>

      {/* Mobile: two vertical threads */}
      <div className="page space-y-16 pb-24 lg:hidden">
        {capabilityGroups.map((g) => (
          <div key={g.id}>
            <p data-reveal className="label text-fg">{g.title}</p>
            <div className="relative mt-6 pl-8">
              <div aria-hidden className="absolute bottom-0 left-[5px] top-1 w-px bg-line"><div data-line-y className="h-full w-px bg-accent" /></div>
              <ol data-stagger className="space-y-7">
                {g.items.map((c) => (
                  <li key={c.name} className="relative">
                    <span aria-hidden className="absolute -left-8 top-1.5 h-[11px] w-[11px] rounded-full border border-accent bg-bg" />
                    <p className="mono text-lg">{c.name}</p>
                    <p className="mt-1 text-[0.95rem] text-fg2">{c.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
