export default function Frame({ title, children, label }: { title: string; children: React.ReactNode; label: string }) {
  return (
    <div data-preview role="img" aria-label={label} className="overflow-hidden rounded-[3px] border border-fg/70 bg-bg text-fg">
      <div className="flex items-center justify-between border-b border-line bg-bg2 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" />
        </div>
        <span className="text-[0.72rem] font-medium text-fg2">{title}</span>
        <span className="label !text-[0.6rem] rounded-full border border-line px-2 py-0.5 text-muted">Illustrative</span>
      </div>
      <div aria-hidden className="select-none">{children}</div>
    </div>
  );
}
export const Dot = ({ on = false }: { on?: boolean }) => (
  <span className={`inline-block h-2 w-2 rounded-full ${on ? "pulse-dot bg-accent" : "bg-line"}`} />
);
export const Chip = ({ children, tone = "n" }: { children: React.ReactNode; tone?: "n" | "ok" }) => (
  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${tone === "ok" ? "bg-accent text-ink" : "border border-line text-fg2"}`}>{children}</span>
);
