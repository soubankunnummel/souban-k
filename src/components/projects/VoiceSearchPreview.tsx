import { Mic } from "lucide-react";
import Frame, { Chip } from "./Frame";

export default function VoiceSearchPreview() {
  return (
    <Frame title="Global search" label="Illustrative voice search: voice input, query, retrieved results and highlighted content">
      <div className="flex flex-col items-center gap-4 border-b border-line px-6 py-8">
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-accent text-ink">
          <span className="ring absolute inset-0 rounded-full border border-accent" />
          <Mic size={20} />
        </span>
        <p data-p-fade className="font-display text-lg font-medium">“Find the latest signed contract”</p>
        <Chip tone="ok">Listening complete · 3 results</Chip>
      </div>
      <ul className="divide-y divide-line">
        {[["Signed contract, final", "Section 4 · payment terms"], ["Contract amendment", "Section 2 · scope"], ["Review notes", "Comment · contract"]].map(([t, s], i) => (
          <li key={t} data-p-row className="flex items-center justify-between gap-4 px-5 py-3.5 text-[0.8rem]">
            <div>
              <p className="font-semibold">{t}</p>
              <p className="relative mt-1 inline-block text-fg2">
                {i === 0 && <span data-p-hl className="absolute -inset-x-1 inset-y-0 rounded bg-accent/60" />}
                <span className="relative">{s}</span>
              </p>
            </div>
            <span className="label !text-[0.6rem] text-muted">Match {i + 1}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}
