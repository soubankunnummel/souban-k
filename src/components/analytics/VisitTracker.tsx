"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

interface ClientEvent {
  id: string;
  type: "page" | "section" | "project" | "click";
  value: string;
  at: string;
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  const cookie = document.cookie.split("; ").find((item) => item.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

function writeCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=86400; SameSite=Lax${secure}`;
}

function clearCookie(name: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

function ownerCookieIsSet(): boolean {
  return document.cookie.split("; ").some((item) => item.startsWith("owner="));
}

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (readCookie("visit_skip")) {
      clearCookie("visit_skip");
      return;
    }

    if (navigator.doNotTrack === "1") {
      clearCookie("visit_session");
      clearCookie("visit_code");
      clearCookie("visit_opened_at");
      return;
    }

    if (
      !pathname ||
      pathname === "/studio" ||
      pathname.startsWith("/studio/") ||
      ownerCookieIsSet()
    ) {
      return;
    }

    let sessionId = readCookie("visit_session");
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      writeCookie("visit_session", sessionId);
    }

    const queryCode = new URLSearchParams(window.location.search).get("c");
    let code = readCookie("visit_code");
    if (queryCode && /^[a-zA-Z0-9_-]{1,48}$/.test(queryCode)) {
      code = queryCode;
      writeCookie("visit_code", code);
    }

    if (!readCookie("visit_opened_at")) {
      writeCookie("visit_opened_at", new Date().toISOString());
    }

    let activeMilliseconds = 0;
    let activeBaseSeconds = 0;
    let lastTick = performance.now();
    let lastHeartbeat = lastTick;
    let thresholdSent = false;
    let maxScrollDepth = 0;
    const sections = new Set<string>();
    const projectsOpened = new Set<string>();
    const clicks = new Set<string>();
    const events: ClientEvent[] = [];

    const accrueVisibleTime = () => {
      const now = performance.now();
      if (document.visibilityState === "visible") {
        activeMilliseconds += Math.max(0, now - lastTick);
      }
      lastTick = now;
    };

    const addEvent = (type: ClientEvent["type"], value: string) => {
      events.push({ id: crypto.randomUUID(), type, value, at: new Date().toISOString() });
      if (events.length > 100) events.splice(0, events.length - 100);
    };

    const payload = (eventLimit = 20) => ({
      sessionId,
      code,
      path: pathname,
      activeSeconds: activeBaseSeconds + Math.floor(activeMilliseconds / 1000),
      maxScrollDepth,
      sections: [...sections],
      projectsOpened: [...projectsOpened],
      clicks: [...clicks],
      events: events.slice(-eventLimit),
    });

    const discardSentEvents = (sentEvents: ClientEvent[]) => {
      const sentIds = new Set(sentEvents.map((event) => event.id));
      for (let index = events.length - 1; index >= 0; index -= 1) {
        if (sentIds.has(events[index].id)) events.splice(index, 1);
      }
    };

    const send = async () => {
      accrueVisibleTime();
      const body = payload();
      const sentEvents = body.events;
      try {
        const response = await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          console.warn(`Visit tracking request was rejected (${response.status}).`);
          return;
        }
        const result: unknown = await response.json();
        if (
          typeof result === "object" &&
          result !== null &&
          "activeSeconds" in result &&
          typeof result.activeSeconds === "number"
        ) {
          activeBaseSeconds = Math.max(activeBaseSeconds, result.activeSeconds);
        }
        discardSentEvents(sentEvents);
      } catch (error) {
        console.warn("Visit tracking request failed.", error);
      }
    };

    const sendBeacon = () => {
      accrueVisibleTime();
      const body = payload();
      const sentEvents = body.events;
      const blob = new Blob([JSON.stringify(body)], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) {
        discardSentEvents(sentEvents);
      } else {
        void fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          keepalive: true,
        }).catch((error: unknown) => console.warn("Visit tracking beacon failed.", error));
      }
    };

    addEvent("page", pathname);
    const projectMatch = pathname.match(/^\/projects\/([^/]+)$/);
    if (projectMatch) {
      const projectId = decodeURIComponent(projectMatch[1]);
      projectsOpened.add(projectId);
      addEvent("project", projectId);
    }

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const id = entry.target.id;
                if (id && !sections.has(id)) {
                  sections.add(id);
                  addEvent("section", id);
                }
              }
            },
            { threshold: 0.15 }
          );
    document.querySelectorAll("section[id]").forEach((section) => observer?.observe(section));

    const updateScrollDepth = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollableHeight <= 0) return;
      maxScrollDepth = Math.max(
        maxScrollDepth,
        Math.min(100, Math.floor((window.scrollY / scrollableHeight) * 100))
      );
    };

    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>("[data-track-click]");
      const value = target?.dataset.trackClick;
      if (!value) return;
      clicks.add(value);
      addEvent("click", value);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") accrueVisibleTime();
      else lastTick = performance.now();
      sendBeacon();
    };

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") {
        lastTick = performance.now();
        return;
      }
      accrueVisibleTime();
      const activeSeconds = Math.floor(activeMilliseconds / 1000);
      const now = performance.now();
      if (activeSeconds >= 5 && !thresholdSent) {
        thresholdSent = true;
        void send();
      } else if (now - lastHeartbeat >= 15_000) {
        lastHeartbeat = now;
        updateScrollDepth();
        void send();
      }
    }, 1000);

    const handlePageHide = () => sendBeacon();
    window.addEventListener("scroll", updateScrollDepth, { passive: true });
    document.addEventListener("click", handleClick);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);
    void send();

    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
      window.removeEventListener("scroll", updateScrollDepth);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      sendBeacon();
    };
  }, [pathname]);

  return null;
}
