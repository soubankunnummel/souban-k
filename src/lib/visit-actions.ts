"use server";

import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { isStudioAuthenticated } from "@/lib/portfolio-actions";
import { connectMongo } from "@/lib/mongodb";
import { TrackedLinkModel } from "@/lib/models/TrackedLink";
import { VisitModel, type VisitTimelineEvent } from "@/lib/models/Visit";

export interface TrackedLinkView {
  code: string;
  label: string;
  company: string;
  role: string;
  createdAt: string;
  active: boolean;
}

export interface VisitCodeSummary {
  code: string | null;
  label: string;
  company: string;
  role: string;
  views: number;
  uniqueVisitors: number;
  totalActiveSeconds: number;
  averageActiveSeconds: number;
  lastOpened: string | null;
  countries: Array<{ country: string; views: number }>;
}

export interface VisitSessionView {
  sessionId: string;
  code: string | null;
  firstSeen: string;
  lastSeen: string;
  activeSeconds: number;
  maxScroll: number;
  sections: string[];
  projectsOpened: string[];
  clicks: string[];
  country: string | null;
  city: string | null;
  device: string;
  os: string;
  browser: string;
  referrer: string | null;
  timeline: Array<{ id: string; type: string; value?: string; at: string }>;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

async function requireStudioAccess(): Promise<void> {
  if (!(await isStudioAuthenticated())) {
    throw new Error("Studio authentication is required.");
  }
}

function getDateFilter(startDate?: string, endDate?: string) {
  const firstSeen: { $gte?: Date; $lt?: Date } = {};
  if (startDate) {
    const start = new Date(`${startDate}T00:00:00.000Z`);
    if (Number.isNaN(start.getTime())) throw new Error("Invalid start date.");
    firstSeen.$gte = start;
  }
  if (endDate) {
    const end = new Date(`${endDate}T00:00:00.000Z`);
    if (Number.isNaN(end.getTime())) throw new Error("Invalid end date.");
    end.setUTCDate(end.getUTCDate() + 1);
    firstSeen.$lt = end;
  }
  return {
    real: true,
    hasHeartbeat: true,
    ...(Object.keys(firstSeen).length ? { firstSeen } : {}),
  };
}

export async function getVisitDashboard(startDate?: string, endDate?: string) {
  await requireStudioAccess();
  await connectMongo();

  const [links, groups, cookieStore] = await Promise.all([
    TrackedLinkModel.find().sort({ createdAt: -1 }).lean(),
    VisitModel.aggregate<{
      _id: string | null;
      views: number;
      visitors: string[];
      totalActiveSeconds: number;
      lastOpened: Date | null;
      countries: string[];
    }>([
      { $match: getDateFilter(startDate, endDate) },
      {
        $group: {
          _id: "$code",
          views: { $sum: 1 },
          visitors: { $addToSet: { $ifNull: ["$ipHash", "$sessionId"] } },
          totalActiveSeconds: { $sum: "$activeSeconds" },
          lastOpened: { $max: "$firstSeen" },
          countries: { $push: "$country" },
        },
      },
    ]),
    cookies(),
  ]);

  const linkByCode = new Map(links.map((link) => [link.code, link]));
  const summaries = groups.map((group) => {
    const link = group._id ? linkByCode.get(group._id) : undefined;
    const countryCounts = new Map<string, number>();
    for (const country of group.countries) {
      if (country) countryCounts.set(country, (countryCounts.get(country) ?? 0) + 1);
    }

    return {
      code: group._id,
      label: link?.label ?? (group._id ? "Inactive or deleted link" : "Direct visits"),
      company: link?.company ?? "",
      role: link?.role ?? "",
      views: group.views,
      uniqueVisitors: group.visitors.length,
      totalActiveSeconds: group.totalActiveSeconds,
      averageActiveSeconds: Math.round(group.totalActiveSeconds / group.views),
      lastOpened: group.lastOpened?.toISOString() ?? null,
      countries: [...countryCounts.entries()]
        .map(([country, views]) => ({ country, views }))
        .sort((a, b) => b.views - a.views),
    } satisfies VisitCodeSummary;
  });

  for (const link of links) {
    if (!summaries.some((summary) => summary.code === link.code)) {
      summaries.push({
        code: link.code,
        label: link.label,
        company: link.company,
        role: link.role,
        views: 0,
        uniqueVisitors: 0,
        totalActiveSeconds: 0,
        averageActiveSeconds: 0,
        lastOpened: null,
        countries: [],
      });
    }
  }

  return {
    links: links.map((link) => ({
      code: link.code,
      label: link.label,
      company: link.company,
      role: link.role,
      createdAt: link.createdAt.toISOString(),
      active: link.active,
    } satisfies TrackedLinkView)),
    summaries: summaries.sort((a, b) => b.views - a.views),
    ownerExcluded: cookieStore.get("owner")?.value === "1",
  };
}

export async function getVisitSessions(
  code: string,
  startDate?: string,
  endDate?: string
): Promise<VisitSessionView[]> {
  await requireStudioAccess();
  await connectMongo();

  const query = getDateFilter(startDate, endDate);
  const selectedCode = code === "__direct__" ? null : code;
  const sessions = await VisitModel.find({ ...query, code: selectedCode })
    .sort({ firstSeen: -1 })
    .limit(250)
    .lean();

  return sessions.map((session) => ({
    sessionId: session.sessionId,
    code: session.code,
    firstSeen: session.firstSeen.toISOString(),
    lastSeen: session.lastSeen.toISOString(),
    activeSeconds: session.activeSeconds,
    maxScroll: session.maxScroll,
    sections: session.sections,
    projectsOpened: session.projectsOpened,
    clicks: session.clicks,
    country: session.country,
    city: session.city,
    device: session.device,
    os: session.os,
    browser: session.browser,
    referrer: session.referrer,
    timeline: session.timeline
      .map((event: VisitTimelineEvent) => ({
        id: event.id,
        type: event.type,
        value: event.value,
        at: event.at.toISOString(),
      }))
      .sort((a: { at: string }, b: { at: string }) => a.at.localeCompare(b.at)),
  }));
}

export async function createTrackedLink(input: {
  label: string;
  company: string;
  role: string;
}): Promise<TrackedLinkView> {
  await requireStudioAccess();
  const label = input.label.trim();
  const company = input.company.trim();
  const role = input.role.trim();
  if (!label || !company || !role || label.length > 120 || company.length > 120 || role.length > 120) {
    throw new Error("Enter a label, company, and role (up to 120 characters each).");
  }

  await connectMongo();
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const link = {
      code: randomBytes(5).toString("hex"),
      label,
      company,
      role,
      createdAt: new Date(),
      active: true,
    };
    try {
      await TrackedLinkModel.create(link);
      return { ...link, createdAt: link.createdAt.toISOString() };
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }
  throw new Error("Could not generate a unique tracking code. Please try again.");
}

export async function deactivateTrackedLink(code: string): Promise<void> {
  await requireStudioAccess();
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(code)) throw new Error("Invalid tracking code.");
  await connectMongo();
  const result = await TrackedLinkModel.updateOne({ code, active: true }, { $set: { active: false } });
  if (result.matchedCount === 0) throw new Error("The link is already inactive or does not exist.");
}

export async function setOwnerExclusion(excluded: boolean): Promise<void> {
  await requireStudioAccess();
  const cookieStore = await cookies();
  if (excluded) {
    cookieStore.set("owner", "1", {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  } else {
    cookieStore.delete("owner");
  }
}
