/** Headline split into deliberate lines, each in its own clip so it can rise out of it. */
export default function Lines({ lines, attr = "data-hline", indent = [] as number[] }: { lines: string[]; attr?: "data-hline" | "data-sline"; indent?: number[] }) {
  return (
    <span aria-hidden className="block">
      {lines.map((l, i) => (
        <span key={i} className="line-clip" style={indent[i] ? { paddingLeft: `${indent[i]}vw` } : undefined}>
          <span {...{ [attr]: "", "data-i": i }}>{l}</span>
        </span>
      ))}
    </span>
  );
}
