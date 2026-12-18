import mongoose, { Schema, model, models } from "mongoose";
import type { PreviewKey } from "@/data/projects";

export interface ResumeRecord {
  id: string;
  label: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  active: boolean;
  uploadedAt: string;
}

export interface ExperienceRecord {
  id: string;
  slug: string;
  period: string;
  company: string;
  companyNote?: string;
  companyLinkedIn?: string;
  role: string;
  summary?: string;
  responsibilities: string[];
  notable?: string[];
  skillsLearned?: string[];
  tools?: string[];
  tech: string[];
}

export interface SkillGroupRecord {
  id: string;
  name: string;
  tools: string[];
}

export interface ProjectScreenshotRecord {
  id: string;
  fileName: string;
  dataUrl: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  number: string;
  category: string;
  experienceSlug?: string;
  title: string;
  description: string;
  details?: string;
  capabilities: string[];
  tech: string[];
  contribution: string;
  preview: PreviewKey;
  screenshots?: ProjectScreenshotRecord[];
  imageUrl?: string;
  href?: string;
  previewNote: string;
}

export interface PortfolioStateData {
  heroHeadlineLines: string[];
  heroSubtext: string;
  availability: string;
  location: string;
  aboutHeadlineLines: string[];
  aboutLead: string;
  aboutBody: string;
  experience: ExperienceRecord[];
  skills: SkillGroupRecord[];
  projects: ProjectRecord[];
  resumes: ResumeRecord[];
  projectCatalogVersion?: number;
}

const PortfolioStateSchema = new Schema<PortfolioStateData>(
  {
    heroHeadlineLines: { type: [String], default: [] },
    heroSubtext: { type: String, default: "" },
    availability: { type: String, default: "" },
    location: { type: String, default: "" },
    aboutHeadlineLines: { type: [String], default: [] },
    aboutLead: { type: String, default: "" },
    aboutBody: { type: String, default: "" },
    experience: { type: Schema.Types.Mixed, default: [] },
    skills: { type: Schema.Types.Mixed, default: [] },
    projects: { type: Schema.Types.Mixed, default: [] },
    resumes: { type: Schema.Types.Mixed, default: [] },
    projectCatalogVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const PortfolioStateModel =
  models.PortfolioState || model<PortfolioStateData>("PortfolioState", PortfolioStateSchema);
