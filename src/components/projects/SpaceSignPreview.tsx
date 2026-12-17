import { MessageSquare, Highlighter, PenLine } from "lucide-react";
import Frame, { Chip } from "./Frame";

export default function SpaceSignPreview() {
  return (
    <Frame title="Review and sign" label="Illustrative document review interface with annotations, signature area and participants">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-fg2">
        {[Highlighter, MessageSquare, PenLine].map((I, i) => <span key={i} className={`grid h-7 w-7 place-items-center rounded-md ${i === 2 ? "bg-fg text-bg" : "bg-bg2"}`}><I size={13} /></span>)}
        <span className="ml-auto"><Chip>In review</Chip></span>
      </div>
      <div className="grid md:grid-cols-[1fr_11rem]">
        <div className="relative space-y-2.5 border-b border-line p-6 md:border-b-0 md:border-r">
          {[92, 100, 68, 96, 84, 40].map((w, i) => <div key={i} className="h-2 rounded bg-line" style={{ width: `${w}%` }} />)}
          <span data-p-pop className="absolute right-6 top-8 grid h-6 w-6 place-items-center rounded-full bg-accent text-[0.65rem] font-bold text-ink">1</span>
          <span data-p-pop className="absolute right-16 top-[4.6rem] grid h-6 w-6 place-items-center rounded-full bg-accent text-[0.65rem] font-bold text-ink">2</span>
          <div data-p-fade className="mt-6 flex items-end gap-4 border-t border-dashed border-muted pt-3">
            <svg viewBox="0 0 120 36" className="h-9 w-28 text-fg" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 26c10-24 16-22 14-6s8 8 14-4c4-8 8-6 6 2s10 6 16-6 12-2 20 0" /></svg>
            <span className="label !text-[0.6rem] pb-1 text-muted">Signature</span>
          </div>
        </div>
        <ul className="space-y-3 p-4 text-[0.75rem]">
          <li className="label !text-[0.6rem] text-muted">Participants</li>
          {[["Reviewer", "Commented"], ["Signer", "Signed"], ["Owner", "Pending"]].map(([n, s]) => (
            <li key={n} data-p-row className="flex items-center justify-between gap-2"><span>{n}</span><Chip tone={s === "Signed" ? "ok" : "n"}>{s}</Chip></li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
