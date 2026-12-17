import { contactEmail } from "@/data/social-links";

interface NavigationItem {
  id: string;
  label: string;
  href?: string;
}

export const navItems: readonly NavigationItem[] = [
  { id: "about", label: "About" },
  { id: "capabilities", label: "Capabilities" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact", href: `mailto:${contactEmail ?? ""}` },
];

/** Sections that belong to a nav item without having their own entry. */
export const navAlias: Record<string, string> = { toolkit: "experience", approach: "about" };
