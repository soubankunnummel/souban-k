export default function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="label flex items-center gap-3 text-muted">
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
      {children}
    </p>
  );
}
