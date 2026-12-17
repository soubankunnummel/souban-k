import Reveal from "@/components/animations/Reveal";
import Words from "@/components/ui/Words";

const principles = ["Understand before building.", "Choose practical solutions.", "Build for real workflows.", "Improve beyond the first release."];

export default function Approach() {
  return (
    <Reveal as="section" id="approach" className="theme-dark sect bg-bg text-fg">
      <div className="page">
        <p data-reveal className="label text-fg2">06 / The approach</p>
        <h2 data-words className="display mt-8 max-w-[16ch] text-[12vw] md:text-[8.6vw]"><Words text="Good engineering starts with understanding the problem." /></h2>
        <ol data-stagger className="mt-16 grid gap-x-10 sm:grid-cols-2 md:mt-[8vw] lg:grid-cols-4">
          {principles.map((p, i) => (
            <li key={p} className="border-t border-line py-6">
              <span className="label text-accent">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-3 text-2xl font-medium tracking-[-0.03em]">{p}</p>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}
