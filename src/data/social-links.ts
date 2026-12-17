export interface SocialLink {
  label: string;
  href: string;
  display: string;
  external: boolean;
}

const email = process.env.NEXT_PUBLIC_EMAIL;
const github = process.env.NEXT_PUBLIC_GITHUB_URL;
const linkedin = process.env.NEXT_PUBLIC_LINKEDIN_URL;
const resume = process.env.NEXT_PUBLIC_RESUME_URL;

const strip = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Only links configured in .env are shown; nothing is invented. */
export const socialLinks: SocialLink[] = [
  email && { label: "Email", href: `mailto:${email}`, display: email, external: false },
  github && { label: "GitHub", href: github, display: strip(github), external: true },
  linkedin && { label: "LinkedIn", href: linkedin, display: strip(linkedin), external: true },
  resume && { label: "Resume", href: resume, display: "Download resume", external: true },
].filter(Boolean) as SocialLink[];

export const contactEmail = email;
