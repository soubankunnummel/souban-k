"use server";

import crypto from "crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { connectMongo } from "./mongodb";
import {
  PortfolioStateModel,
  type PortfolioStateData,
  type ResumeRecord,
} from "./models/PortfolioState";
import { experience as defaultExperience } from "@/data/experience";
import { projects as defaultProjects } from "@/data/projects";
import { toolkit as defaultSkills } from "@/data/technologies";
import { profile } from "@/data/profile";

const COOKIE_NAME = "ms_studio_session";

function signToken(secret: string) {
  return crypto.createHmac("sha256", secret).update("souban-studio-admin").digest("hex");
}

export async function isStudioAuthenticated(): Promise<boolean> {
  const password = process.env.STUDIO_ADMIN_PASSWORD;
  const secret = process.env.STUDIO_SESSION_SECRET || password;
  if (!password || !secret) return false;

  const store = await cookies();
  const val = store.get(COOKIE_NAME)?.value;
  return Boolean(val && val === signToken(secret));
}

export async function loginToStudio(passwordInput: string): Promise<{ ok: boolean; error?: string }> {
  const expected = process.env.STUDIO_ADMIN_PASSWORD;
  const secret = process.env.STUDIO_SESSION_SECRET || expected;

  if (!expected || !secret) {
    return { ok: false, error: "STUDIO_ADMIN_PASSWORD is not configured on the server." };
  }
  if (passwordInput !== expected) {
    return { ok: false, error: "Invalid studio credentials." };
  }

  const store = await cookies();
  store.set(COOKIE_NAME, signToken(secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  revalidatePath("/studio");
  return { ok: true };
}

export async function logoutFromStudio() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
  revalidatePath("/studio");
}

function seedState(): PortfolioStateData {
  return {
    heroHeadlineLines: ["I BUILD DIGITAL", "PRODUCTS THAT", "SOLVE REAL", "PROBLEMS."],
    heroSubtext:
      "Full Stack Developer working across web applications, backend systems and AI-powered products.",
    availability: profile.availability,
    location: profile.location,
    aboutHeadlineLines: ["FROM WHAT", "PEOPLE NEED", "TO WHAT", "WORKS."],
    aboutLead: "I connect human intent, product behaviour and the systems underneath.",
    aboutBody: profile.about,
    experience: defaultExperience.map((e, idx) => ({
      id: `exp-${idx + 1}`,
      slug: e.company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      period: e.period,
      company: e.company,
      companyNote: e.companyNote,
      role: e.role,
      responsibilities: e.responsibilities,
      notable: e.notable,
      tools: e.tech,
      tech: e.tech,
    })),
    skills: defaultSkills.map((group, index) => ({
      id: `skill-${index + 1}`,
      ...group,
    })),
    projects: defaultProjects.map((p) => ({
      ...p,
      experienceSlug: p.id === "odoo-fmcg" ? "trust-holding" : "space-ai",
    })),
    resumes: [],
  };
}

function mergePortfolioState(
  doc: Partial<PortfolioStateData>,
  fallback: PortfolioStateData
): PortfolioStateData {
  return {
    heroHeadlineLines: Array.isArray(doc.heroHeadlineLines) && doc.heroHeadlineLines.length
      ? doc.heroHeadlineLines
      : fallback.heroHeadlineLines,
    heroSubtext: doc.heroSubtext ?? fallback.heroSubtext,
    availability: doc.availability ?? fallback.availability,
    location: doc.location ?? fallback.location,
    aboutHeadlineLines: Array.isArray(doc.aboutHeadlineLines) && doc.aboutHeadlineLines.length
      ? doc.aboutHeadlineLines
      : fallback.aboutHeadlineLines,
    aboutLead: doc.aboutLead ?? fallback.aboutLead,
    aboutBody: doc.aboutBody ?? fallback.aboutBody,
    experience: Array.isArray(doc.experience) ? doc.experience : fallback.experience,
    skills: Array.isArray(doc.skills) ? doc.skills : fallback.skills,
    projects: Array.isArray(doc.projects) ? doc.projects : fallback.projects,
    resumes: Array.isArray(doc.resumes) ? doc.resumes : [],
  };
}

export async function getPortfolioState(): Promise<PortfolioStateData> {
  const fallback = seedState();
  if (!process.env.MONGODB_URI) return fallback;

  await connectMongo();
  const doc = await PortfolioStateModel.findOne().lean<Partial<PortfolioStateData>>();
  if (doc) return mergePortfolioState(doc, fallback);

  const created = await PortfolioStateModel.create(fallback);
  return mergePortfolioState(created.toObject(), fallback);
}

export async function savePortfolioState(
  nextData: PortfolioStateData
): Promise<{ ok: boolean; error?: string }> {
  const authed = await isStudioAuthenticated();
  if (!authed) {
    return { ok: false, error: "Unauthorized." };
  }

  try {
    await connectMongo();
    const cleanedResumes: ResumeRecord[] = Array.isArray(nextData.resumes)
      ? nextData.resumes
      : [];

    await PortfolioStateModel.findOneAndUpdate(
      {},
      {
        $set: {
          heroHeadlineLines: (nextData.heroHeadlineLines ?? []).filter(Boolean),
          heroSubtext: nextData.heroSubtext ?? "",
          availability: nextData.availability ?? "",
          location: nextData.location ?? "",
          aboutHeadlineLines: (nextData.aboutHeadlineLines ?? []).filter(Boolean),
          aboutLead: nextData.aboutLead ?? "",
          aboutBody: nextData.aboutBody ?? "",
          experience: Array.isArray(nextData.experience) ? nextData.experience : [],
          skills: Array.isArray(nextData.skills) ? nextData.skills : [],
          projects: Array.isArray(nextData.projects) ? nextData.projects : [],
          resumes: cleanedResumes,
        },
      },
      { upsert: true, new: true }
    );

    revalidatePath("/");
    revalidatePath("/studio");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save changes to MongoDB.",
    };
  }
}
