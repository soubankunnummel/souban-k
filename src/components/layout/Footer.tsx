import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";

export default function Footer() {
  const links = socialLinks.filter((l) => l.label !== "Resume");
  const getTrackingAttribute = (label: string) =>
    label === "GitHub" || label === "LinkedIn"
      ? { "data-track-click": label.toLowerCase() }
      : {};

  return (
    <footer className="theme-dark bg-bg text-fg">
      <div className="page flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-paper font-display text-sm font-extrabold text-ink">{profile.monogram}</span>
            <div>
              <p className="font-display font-semibold">{profile.name}</p>
              <p className="text-sm text-fg2">{profile.role}</p>
            </div>
          </div>
          <p className="max-w-sm text-fg2">{profile.closing}</p>
        </div>
        <div className="flex flex-col gap-5 md:items-end">
          {links.length > 0 && (
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...getTrackingAttribute(l.label)} className="text-fg2 underline-offset-4 transition-colors hover:text-accent hover:underline">{l.label}</a>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center gap-6 text-sm text-muted">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <a href="#top" className="inline-flex items-center gap-1.5 text-fg2 transition-colors hover:text-accent">
              Back to top <ArrowUp size={14} aria-hidden />
            </a>
          </div>
          <p className="text-xs text-muted">Anonymous visit statistics are collected.</p>
        </div>
      </div>
    </footer>
  );
}
