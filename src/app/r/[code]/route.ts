import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import { TrackedLinkModel } from "@/lib/models/TrackedLink";
import { parseUserAgent } from "@/lib/visit-tracking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const fallback = NextResponse.redirect(new URL("/", request.url), 302);
  fallback.cookies.set("visit_skip", "1", {
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60,
  });
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(code)) return fallback;

  await connectMongo();
  const link = await TrackedLinkModel.findOne({ code, active: true })
    .select({ code: 1 })
    .lean();
  if (!link) return fallback;

  const response = NextResponse.redirect(
    new URL(`/?c=${encodeURIComponent(link.code)}`, request.url),
    302
  );
  const agent = parseUserAgent(request.headers.get("user-agent"));
  if (
    agent.isBot ||
    request.headers.get("dnt") === "1" ||
    request.cookies.has("owner")
  ) {
    return response;
  }

  const sessionId = randomUUID();
  const firstSeen = new Date();
  const cookieOptions = {
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
  };
  response.cookies.set("visit_session", sessionId, cookieOptions);
  response.cookies.set("visit_code", link.code, cookieOptions);
  response.cookies.set("visit_opened_at", firstSeen.toISOString(), cookieOptions);
  return response;
}
