export default function WavyLine({ className = "h-3 w-full text-accent" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 12"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0 6 C15 1, 25 11, 40 6 C55 1, 65 11, 80 6 C95 1, 105 11, 120 6 C135 1, 145 11, 160 6 C175 1, 185 11, 200 6 C215 1, 225 11, 240 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
