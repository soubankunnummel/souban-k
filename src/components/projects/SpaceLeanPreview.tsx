import Frame, { Chip, Dot } from "./Frame";

const tasks = [
  { n: "Site preparation", s: 0, w: 22 },
  { n: "Foundations", s: 14, w: 28 },
  { n: "Structure", s: 36, w: 34 },
  { n: "Envelope", s: 58, w: 26 },
  { n: "Finishes", s: 74, w: 24 },
];

export default function SpaceLeanPreview() {
  return (
    <Frame title="Scheduling workspace" label="Illustrative BIM scheduling workspace: building model, IFC details, schedule timeline and quantities">
      <div className="grid md:grid-cols-[1.1fr_1fr]">
        <div data-p-fade className="relative grid min-h-[200px] place-items-center border-b border-line bg-bg2 p-4 md:border-b-0 md:border-r">
          <svg viewBox="0 0 220 150" className="w-full max-w-[260px] text-fg" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M40 120 110 140 190 112 120 92Z" className="text-muted" />
            <path d="M60 112V52l50 18v60M110 70l60-22v62l-60 20" />
            <path d="M60 52 110 34l60 14-60 22Z" />
            {[0, 1, 2].map((i) => <path key={i} d={`M60 ${112 - i * 20}l50 18l60-22`} className="text-muted" opacity=".6" />)}
            <circle cx="110" cy="70" r="3" fill="#FF452E" stroke="none" />
          </svg>
          <span className="label !text-[0.6rem] absolute left-3 top-3 text-muted">Model view</span>
        </div>
        <div className="space-y-px">
          <dl className="space-y-2 p-4 text-[0.8rem]">
            {[["File", "building-model.ifc"], ["Elements", "Parsed"], ["Status", "Schedule generated"]].map(([k, v]) => (
              <div key={k} data-p-row className="flex items-center justify-between gap-3">
                <dt className="text-muted">{k}</dt>
                <dd className="flex items-center gap-2 font-medium">{k === "Status" && <Dot on />}{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-3 gap-px border-t border-line bg-line">
            {["Volume", "Area", "Length"].map((q) => (
              <div key={q} data-p-row className="bg-bg px-4 py-3"><p className="text-[0.65rem] text-muted">{q}</p><p className="font-display text-sm font-semibold">Calculated</p></div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line p-4">
        <div className="mb-3 flex items-center justify-between"><p className="label !text-[0.65rem] text-muted">Construction schedule</p><Chip tone="ok">Ready for tender</Chip></div>
        <ul className="space-y-2.5">
          {tasks.map((t) => (
            <li key={t.n} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-[0.75rem]">
              <span data-p-row className="truncate text-fg2">{t.n}</span>
              <span className="relative h-2.5 rounded-full bg-bg2"><span data-p-bar className="absolute inset-y-0 rounded-full bg-fg" style={{ left: `${t.s}%`, width: `${t.w}%` }} /></span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
