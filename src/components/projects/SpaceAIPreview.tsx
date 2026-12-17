import { Mic, FileText } from "lucide-react";
import Frame, { Chip, Dot } from "./Frame";

const docs = ["Contract draft v3", "Site report", "Tender package", "Meeting notes"];

export default function SpaceAIPreview() {
  return (
    <Frame title="Document workspace" label="Illustrative document workspace: document list, PDF preview, AI comparison panel and global search">
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5 text-[0.78rem]">
        <span className="flex-1 rounded-md border border-line bg-bg2 px-3 py-1.5 text-muted">Search across all documents</span>
        <Mic size={15} className="text-fg2" />
      </div>
      <div className="grid md:grid-cols-[10rem_1fr_13rem]">
        <ul className="border-b border-line p-2 md:border-b-0 md:border-r">
          {docs.map((d, i) => (
            <li key={d} data-p-row className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-[0.75rem] ${i === 0 ? "bg-bg2 font-semibold" : "text-fg2"}`}>
              <FileText size={13} className="shrink-0" /><span className="truncate">{d}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-2.5 border-b border-line p-5 md:border-b-0 md:border-r">
          {[88, 100, 72, 96, 64].map((w, i) => (
            <div key={i} className="relative">
              <div className="h-2 rounded bg-line" style={{ width: `${w}%` }} />
              {i === 2 && <div data-p-hl className="absolute -inset-y-1 left-0 rounded bg-accent/60" style={{ width: `${w}%` }}><div className="h-2 translate-y-1 rounded bg-fg/70" /></div>}
            </div>
          ))}
          <p className="label !text-[0.6rem] pt-2 text-muted">Metadata · PDF · 12 pages</p>
        </div>
        <div data-p-fade className="space-y-3 bg-bg2 p-4 text-[0.75rem]">
          <p className="label !text-[0.6rem] text-muted">AI comparison</p>
          <div className="space-y-2">
            <div className="flex justify-between"><span>Changed clauses</span><Chip tone="ok">Found</Chip></div>
            <div className="flex justify-between"><span>Unchanged</span><Chip>Matched</Chip></div>
          </div>
          <div className="flex items-center gap-2 border-t border-line pt-3 text-fg2"><Dot on />Assistant ready</div>
        </div>
      </div>
    </Frame>
  );
}
