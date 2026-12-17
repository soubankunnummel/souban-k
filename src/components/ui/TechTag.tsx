export default function TechTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line px-3 py-1 text-[0.8rem] font-medium text-fg2 transition-colors hover:border-fg hover:text-fg">
      {children}
    </span>
  );
}
