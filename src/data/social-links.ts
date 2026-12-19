export interface SocialLink {
  label: string;
  href: string;
  display: string;
  external: boolean;
}

const email = "souban.san@gmail.com";
const phone = "9072925095";
const github = process.env.NEXT_PUBLIC_GITHUB_URL;
const linkedin = process.env.NEXT_PUBLIC_LINKEDIN_URL;
const resume = process.env.NEXT_PUBLIC_RESUME_URL;

const strip = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export const socialLinks: SocialLink[] = [
  email && { label: "Email", href: `mailto:${email}`, display: email, external: false },
  { label: "Phone", href: `tel:${phone}`, display: phone, external: false },
  github && { label: "GitHub", href: github, display: strip(github), external: true },
  linkedin && { label: "LinkedIn", href: linkedin, display: strip(linkedin), external: true },
  resume && { label: "Resume", href: resume, display: "Download resume", external: true },
].filter(Boolean) as SocialLink[];

export const contactEmail = email;
export const contactPhone = phone;
