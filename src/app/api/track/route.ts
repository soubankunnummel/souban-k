import { NextResponse, type NextRequest } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { TrackedLinkModel } from "@/lib/models/TrackedLink";
import { VisitModel, type VisitTimelineEvent } from "@/lib/models/Visit";
import {
  consumeTrackRateLimit,
  hashRateLimitKey,
  hashVisitorIp,
  parseUserAgent,
  safeEvents,
  safePath,
  safeReferrer,
  safeStringList,
} from "@/lib/visit-tracking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isSessionId = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

function limitedHeader(value: string | null, maxLength: number): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

export async function POST(request: NextRequest) {
  if (request.headers.get("dnt") === "1" || request.cookies.has("owner")) {
    return new NextResponse(null, { status: 204 });
  }

  const secret = process.env.ANALYTICS_HASH_SECRET;
  if (!secret || secret.length < 32) {
    return NextResponse.json(
      { error: "ANALYTICS_HASH_SECRET must contain at least 32 characters." },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return NextResponse.json({ error: "Tracking payload is too large." }, { status: 413 });
  }

  const rawPayload = await request.text();
  if (rawPayload.length > 16_384) {
    return NextResponse.json({ error: "Tracking payload is too large." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawPayload);
  } catch {
    return NextResponse.json({ error: "A JSON tracking payload is required." }, { status: 400 });
  }
  if (!isRecord(payload) || !isSessionId(payload.sessionId)) {
    return NextResponse.json({ error: "A valid visit session is required." }, { status: 400 });
  }
  if (request.cookies.get("visit_session")?.value !== payload.sessionId) {
    return NextResponse.json({ error: "Visit session cookie does not match." }, { status: 400 });
  }

  const agent = parseUserAgent(request.headers.get("user-agent"));
  if (agent.isBot) return new NextResponse(null, { status: 204 });

  const now = new Date();
  const ipHash = hashVisitorIp(request, secret, now);
  const rateLimitKey = ipHash ?? hashRateLimitKey(payload.sessionId);
  await connectMongo();
  if (!(await consumeTrackRateLimit(rateLimitKey, now))) {
    return NextResponse.json({ error: "Too many tracking requests." }, { status: 429 });
  }

  const codeCookie = request.cookies.get("visit_code")?.value ?? null;
  const bodyCode = typeof payload.code === "string" ? payload.code : null;
  const code =
    bodyCode &&
    bodyCode === codeCookie &&
    /^[a-zA-Z0-9_-]{1,48}$/.test(bodyCode)
      ? bodyCode
      : null;
  if (code) {
    const activeLink = await TrackedLinkModel.exists({ code, active: true });
    if (!activeLink) {
      return NextResponse.json({ error: "Tracked link is no longer active." }, { status: 400 });
    }
  }

  const path = safePath(payload.path);
  if (!path) {
    return NextResponse.json({ error: "A valid page path is required." }, { status: 400 });
  }

  const openedAtValue = request.cookies.get("visit_opened_at")?.value;
  const cookieOpenedAt = openedAtValue ? new Date(openedAtValue) : now;
  const firstSeen =
    !Number.isNaN(cookieOpenedAt.getTime()) &&
    cookieOpenedAt.getTime() <= now.getTime() &&
    cookieOpenedAt.getTime() >= now.getTime() - 24 * 60 * 60 * 1000
      ? cookieOpenedAt
      : now;

  const elapsedSeconds = Math.max(0, Math.floor((now.getTime() - firstSeen.getTime()) / 1000));
  const activeSeconds =
    typeof payload.activeSeconds === "number" && Number.isFinite(payload.activeSeconds)
      ? Math.min(Math.max(0, Math.floor(payload.activeSeconds)), elapsedSeconds, 24 * 60 * 60)
      : 0;
  const maxScroll =
    typeof payload.maxScrollDepth === "number" && Number.isFinite(payload.maxScrollDepth)
      ? Math.min(100, Math.max(0, Math.floor(payload.maxScrollDepth)))
      : 0;

  const events = safeEvents(payload.events, now);
  const clientPathEvent: VisitTimelineEvent = {
    id: `page-${payload.sessionId}-${path}`,
    type: "page",
    value: path,
    at: firstSeen,
  };
  const timelineEvents: VisitTimelineEvent[] = [
    { id: `open-${payload.sessionId}`, type: "open", at: firstSeen },
    clientPathEvent,
    ...events.map((event) => ({
      id: event.id,
      type: event.type,
      value: event.value,
      at: new Date(event.at),
    })),
  ];

  const incomingSections = safeStringList(payload.sections);
  const incomingProjects = safeStringList(payload.projectsOpened);
  const incomingClicks = safeStringList(payload.clicks);
  const existing = await VisitModel.findOneAndUpdate(
    { sessionId: payload.sessionId },
    {
      $setOnInsert: {
        sessionId: payload.sessionId,
        code,
        firstSeen,
        country: limitedHeader(
          request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry"),
          8
        ),
        city: limitedHeader(request.headers.get("x-vercel-ip-city"), 100),
        device: agent.device,
        os: agent.os,
        browser: agent.browser,
        referrer: safeReferrer(request.headers.get("referer")),
        ipHash,
      },
      $set: { lastSeen: now, hasHeartbeat: true },
      $max: {
        activeSeconds,
        maxScroll,
        real: activeSeconds >= 5,
      },
      $addToSet: {
        sections: { $each: incomingSections },
        projectsOpened: { $each: incomingProjects },
        clicks: { $each: incomingClicks },
        timeline: { $each: timelineEvents },
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: false }
  )
    .select({ activeSeconds: 1 })
    .lean();

  if (!existing) {
    return NextResponse.json({ error: "Could not update visit." }, { status: 500 });
  }

  return NextResponse.json({ activeSeconds: existing.activeSeconds });
}
