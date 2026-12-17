import { createHash, createHmac } from "crypto";
import { isIP } from "net";
import { TrackRateLimitModel } from "@/lib/models/TrackRateLimit";

const BOT_USER_AGENT =
  /bot|crawler|spider|slurp|facebookexternalhit|facebot|twitterbot|slackbot|discordbot|telegrambot|whatsapp|linkedinbot|pinterest|preview|embedly|quora link preview|curl\/|wget\//i;

export interface ParsedAgent {
  device: string;
  os: string;
  browser: string;
  isBot: boolean;
}

export interface ClientEvent {
  id: string;
  type: "page" | "section" | "project" | "click";
  value: string;
  at: string;
}

export function parseUserAgent(userAgent: string | null): ParsedAgent {
  const value = userAgent ?? "";
  const isBot = BOT_USER_AGENT.test(value);

  let device = "Desktop";
  if (/ipad|tablet|kindle|silk/i.test(value)) device = "Tablet";
  else if (/mobile|iphone|ipod|android/i.test(value)) device = "Mobile";

  let os = "Unknown";
  if (/windows/i.test(value)) os = "Windows";
  else if (/android/i.test(value)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(value)) os = "iOS";
  else if (/mac os|macintosh/i.test(value)) os = "macOS";
  else if (/linux/i.test(value)) os = "Linux";

  let browser = "Unknown";
  if (/edg\//i.test(value)) browser = "Edge";
  else if (/opr\//i.test(value)) browser = "Opera";
  else if (/firefox\//i.test(value)) browser = "Firefox";
  else if (/chrome\//i.test(value) && !/edg\//i.test(value)) browser = "Chrome";
  else if (/safari\//i.test(value) && !/chrome\//i.test(value)) browser = "Safari";

  return { device: isBot ? "Bot" : device, os, browser, isBot };
}

function getClientIp(request: Request): string | null {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && isIP(realIp)) return realIp;

  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedIp && isIP(forwardedIp) ? forwardedIp : null;
}

export function hashVisitorIp(request: Request, secret: string, now = new Date()): string | null {
  const ip = getClientIp(request);
  if (!ip) return null;

  const dailySalt = createHmac("sha256", secret)
    .update(now.toISOString().slice(0, 10))
    .digest("hex");
  return createHash("sha256").update(ip + dailySalt).digest("hex");
}

export function hashRateLimitKey(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function consumeTrackRateLimit(
  rateLimitKey: string,
  now = new Date(),
  limit = 120
): Promise<boolean> {
  const minute = Math.floor(now.getTime() / 60_000);
  const key = `${rateLimitKey}:${minute}`;

  try {
    const result = await TrackRateLimitModel.findOneAndUpdate(
      { key, count: { $lt: limit } },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((minute + 2) * 60_000) },
      },
      { new: true, upsert: true, setDefaultsOnInsert: false }
    ).lean();
    return result !== null && result.count <= limit;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return false;
    }
    throw error;
  }
}

export function safeReferrer(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin.slice(0, 200);
  } catch {
    return null;
  }
}

export function safePath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 500) return null;
  try {
    const pathname = new URL(value, "https://portfolio.invalid").pathname;
    return pathname.startsWith("/") ? pathname.slice(0, 200) : null;
  } catch {
    return null;
  }
}

export function safeStringList(value: unknown, maxLength = 30): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(
    value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim().slice(0, 100))
      .filter(Boolean)
  )].slice(0, maxLength);
}

export function safeEvents(value: unknown, now = new Date()): ClientEvent[] {
  if (!Array.isArray(value)) return [];
  const allowedTypes = new Set<ClientEvent["type"]>(["page", "section", "project", "click"]);
  const earliest = now.getTime() - 24 * 60 * 60 * 1000;

  return value
    .slice(0, 20)
    .flatMap((event): ClientEvent[] => {
      if (typeof event !== "object" || event === null) return [];
      const { id, type, value: eventValue, at } = event as Record<string, unknown>;
      if (
        typeof id !== "string" ||
        id.length > 80 ||
        typeof type !== "string" ||
        !allowedTypes.has(type as ClientEvent["type"]) ||
        typeof eventValue !== "string" ||
        eventValue.length > 100 ||
        typeof at !== "string"
      ) {
        return [];
      }

      const eventTime = new Date(at);
      if (
        Number.isNaN(eventTime.getTime()) ||
        eventTime.getTime() < earliest ||
        eventTime.getTime() > now.getTime() + 60_000
      ) {
        return [];
      }

      return [{
        id,
        type: type as ClientEvent["type"],
        value: eventValue.trim(),
        at: eventTime.toISOString(),
      }];
    });
}
