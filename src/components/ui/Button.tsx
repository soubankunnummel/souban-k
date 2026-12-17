import { ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes } from "react";

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: "solid" | "outline";
  arrow?: boolean;
}

export default function Button({ variant = "solid", arrow = true, className = "", children, ...rest }: Props) {
  const base =
    "group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold uppercase tracking-wide transition-all duration-300 active:scale-[0.98]";
  const styles =
    variant === "solid"
      ? "bg-ink text-paper hover:bg-accent hover:text-ink"
      : "border border-fg/30 text-fg hover:border-fg";
  return (
    <a className={`${base} ${styles} ${className}`} {...rest}>
      {children}
      {arrow && <ArrowUpRight aria-hidden size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </a>
  );
}
