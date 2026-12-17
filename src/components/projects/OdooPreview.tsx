import Frame, { Chip } from "./Frame";

const rows = [
  ["Wholesale order", "Retail customer A", "Within limit", true],
  ["Wholesale order", "Retail customer B", "Over limit", false],
  ["Return order", "Retail customer C", "Not applicable", false],
] as const;

export default function OdooPreview() {
  return (
    <Frame title="Sales and inventory" label="Illustrative ERP interface: sales orders, customer credit status, stock and workflow">
      <div className="flex gap-5 border-b border-line px-4 py-2.5 text-[0.75rem] text-fg2">
        {["Sales", "Inventory", "Returns", "Reports"].map((t, i) => <span key={t} className={i === 0 ? "border-b-2 border-accent pb-1 font-semibold text-fg" : ""}>{t}</span>)}
      </div>
      <div className="grid md:grid-cols-[1fr_12rem]">
        <table className="w-full border-b border-line text-left text-[0.75rem] md:border-b-0 md:border-r">
          <thead className="text-muted"><tr><th className="px-4 py-2 font-medium">Order</th><th className="px-2 py-2 font-medium">Customer</th><th className="px-2 py-2 font-medium">Credit</th></tr></thead>
          <tbody>
            {rows.map(([o, c, s, ok]) => (
              <tr key={c} data-p-row className="border-t border-line"><td className="px-4 py-3 font-medium">{o}</td><td className="px-2 py-3 text-fg2">{c}</td><td className="px-2 py-3"><Chip tone={ok ? "ok" : "n"}>{s}</Chip></td></tr>
            ))}
          </tbody>
        </table>
        <div data-p-fade className="space-y-2 bg-bg2 p-4 text-[0.75rem]">
          <p className="label !text-[0.6rem] text-muted">Stock check</p>
          <p className="flex justify-between"><span>Available</span><span className="font-semibold">Confirmed</span></p>
          <p className="flex justify-between"><span>Reserved</span><span className="font-semibold">Yes</span></p>
        </div>
      </div>
      <ol className="flex items-center gap-2 border-t border-line px-4 py-3 text-[0.7rem]">
        {["Quote", "Credit check", "Delivery", "Invoice"].map((s, i) => (
          <li key={s} className="flex items-center gap-2"><span data-p-pop className={`grid h-5 w-5 place-items-center rounded-full text-[0.6rem] font-bold ${i < 2 ? "bg-accent text-ink" : "bg-bg2 text-muted"}`}>{i + 1}</span><span className="text-fg2">{s}</span>{i < 3 && <span className="h-px w-3 bg-line sm:w-6" />}</li>
        ))}
      </ol>
    </Frame>
  );
}
