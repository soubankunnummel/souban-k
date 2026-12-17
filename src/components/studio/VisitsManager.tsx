"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  createTrackedLink,
  deactivateTrackedLink,
  getVisitDashboard,
  getVisitSessions,
  setOwnerExclusion,
  type TrackedLinkView,
  type VisitCodeSummary,
  type VisitSessionView,
} from "@/lib/visit-actions";

interface Dashboard {
  links: TrackedLinkView[];
  summaries: VisitCodeSummary[];
  ownerExcluded: boolean;
}

function dateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
}

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString() : "—";
}

export default function VisitsManager() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 29);
    return dateInputValue(date);
  });
  const [endDate, setEndDate] = useState(() => dateInputValue(new Date()));
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [sessions, setSessions] = useState<VisitSessionView[]>([]);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [form, setForm] = useState({ label: "", company: "", role: "" });
  const [ownerExcluded, setOwnerExcluded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getVisitDashboard(startDate, endDate)
      .then((result) => {
        if (!active) return;
        setDashboard(result);
        setOwnerExcluded(result.ownerExcluded);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load visits.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [startDate, endDate]);

  useEffect(() => {
    let active = true;
    if (selectedCode === null) {
      setSessions([]);
      setSelectedSessionId(null);
      return () => {
        active = false;
      };
    }

    getVisitSessions(selectedCode, startDate, endDate)
      .then((result) => {
        if (active) setSessions(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load session details.");
      });
    return () => {
      active = false;
    };
  }, [selectedCode, startDate, endDate]);

  async function handleCreateLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await createTrackedLink(form);
      setForm({ label: "", company: "", role: "" });
      setNotice("Tracked link created.");
      const result = await getVisitDashboard(startDate, endDate);
      setDashboard(result);
      setOwnerExcluded(result.ownerExcluded);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create tracked link.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy(code: string) {
    setError("");
    setNotice("");
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/r/${code}`);
      setNotice("Tracked URL copied.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not copy the tracked URL.");
    }
  }

  async function handleDeactivate(link: TrackedLinkView) {
    setError("");
    setNotice("");
    try {
      await deactivateTrackedLink(link.code);
      const result = await getVisitDashboard(startDate, endDate);
      setDashboard(result);
      setNotice("Tracked link deactivated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not deactivate the link.");
    }
  }

  async function handleOwnerToggle() {
    const next = !ownerExcluded;
    setError("");
    try {
      await setOwnerExclusion(next);
      setOwnerExcluded(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update visit exclusion.");
    }
  }

  const selectedSession = sessions.find((session) => session.sessionId === selectedSessionId);

  return (
    <section className="space-y-8">
      {error && <p role="alert" className="rounded border border-accent/50 p-3 text-sm text-accent">{error}</p>}
      {notice && <p role="status" className="text-sm text-accent">{notice}</p>}

      <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
        <div>
          <h2 className="label text-fg2">Create tracked link</h2>
          <p className="mt-2 text-sm text-fg2">Create a redirect URL for a company, role, or campaign.</p>
        </div>
        <form onSubmit={handleCreateLink} className="grid gap-3 md:grid-cols-4">
          <input
            required
            maxLength={120}
            value={form.label}
            onChange={(event) => setForm({ ...form, label: event.target.value })}
            placeholder="Label (e.g. Careers page)"
            aria-label="Tracked link label"
            className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
          />
          <input
            required
            maxLength={120}
            value={form.company}
            onChange={(event) => setForm({ ...form, company: event.target.value })}
            placeholder="Company"
            aria-label="Company"
            className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
          />
          <input
            required
            maxLength={120}
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
            placeholder="Role"
            aria-label="Role"
            className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-widest text-ink disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create link"}
          </button>
        </form>

        <div className="space-y-2">
          {dashboard?.links.length ? dashboard.links.map((link) => (
            <div key={link.code} className="flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-bg p-3">
              <div className="min-w-0">
                <p className="font-medium">{link.label} · {link.company} · {link.role}</p>
                <p className="mono mt-1 break-all text-xs text-fg2">/r/{link.code} · {link.active ? "Active" : "Inactive"}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => handleCopy(link.code)} className="rounded-full border border-line px-3 py-1.5 text-xs hover:border-accent">
                  Copy URL
                </button>
                {link.active && (
                  <button type="button" onClick={() => handleDeactivate(link)} className="rounded-full border border-line px-3 py-1.5 text-xs text-accent hover:border-accent">
                    Deactivate
                  </button>
                )}
              </div>
            </div>
          )) : <p className="text-sm text-fg2">No tracked links created yet.</p>}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="label text-fg2">Visit statistics</h2>
            <p className="mt-2 text-sm text-fg2">Only sessions with JavaScript activity and at least five visible seconds are counted.</p>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={ownerExcluded} onChange={handleOwnerToggle} />
            Exclude my visits on this browser
          </label>
        </div>

        <div className="flex flex-wrap gap-4">
          <label className="grid gap-1 text-xs text-fg2">
            From
            <input type="date" value={startDate} max={endDate} onChange={(event) => setStartDate(event.target.value)} className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg" />
          </label>
          <label className="grid gap-1 text-xs text-fg2">
            Through
            <input type="date" value={endDate} min={startDate} onChange={(event) => setEndDate(event.target.value)} className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg" />
          </label>
        </div>

        {loading ? <p className="text-sm text-fg2">Loading visit statistics...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-fg2">
                  <th className="py-3 pr-4">Link / code</th>
                  <th className="py-3 pr-4">Views</th>
                  <th className="py-3 pr-4">Unique visitors*</th>
                  <th className="py-3 pr-4">Total / average active</th>
                  <th className="py-3 pr-4">Last opened</th>
                  <th className="py-3">Countries</th>
                </tr>
              </thead>
              <tbody>
                {dashboard?.summaries.map((summary) => (
                  <tr
                    key={summary.code ?? "__direct__"}
                    onClick={() => {
                      setSelectedCode(summary.code ?? "__direct__");
                      setSelectedSessionId(null);
                    }}
                    className={`cursor-pointer border-b border-line/70 hover:bg-bg ${selectedCode === (summary.code ?? "__direct__") ? "bg-bg" : ""}`}
                  >
                    <td className="py-3 pr-4">
                      <span className="block font-medium">{summary.label}</span>
                      <span className="mono text-xs text-fg2">{summary.code ?? "direct"}</span>
                    </td>
                    <td className="py-3 pr-4">{summary.views}</td>
                    <td className="py-3 pr-4">{summary.uniqueVisitors}</td>
                    <td className="py-3 pr-4">{formatDuration(summary.totalActiveSeconds)} / {formatDuration(summary.averageActiveSeconds)}</td>
                    <td className="py-3 pr-4">{formatDate(summary.lastOpened)}</td>
                    <td className="py-3">
                      {summary.countries.length
                        ? summary.countries.slice(0, 4).map(({ country, views }) => `${country} (${views})`).join(", ")
                        : "—"}
                    </td>
                  </tr>
                ))}
                {!dashboard?.summaries.length && (
                  <tr><td colSpan={6} className="py-5 text-fg2">No qualifying visits in this date range.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-muted">* Unique counts use a daily rotating IP hash, so repeat visits on different days may count separately.</p>
      </section>

      {selectedCode !== null && (
        <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
          <h2 className="label text-fg2">Sessions for {selectedCode === "__direct__" ? "direct visits" : selectedCode}</h2>
          {!sessions.length ? <p className="text-sm text-fg2">No qualifying sessions for this code and date range.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs uppercase tracking-wider text-fg2">
                    <th className="py-3 pr-4">Session</th>
                    <th className="py-3 pr-4">First seen</th>
                    <th className="py-3 pr-4">Active</th>
                    <th className="py-3 pr-4">Scroll</th>
                    <th className="py-3 pr-4">Location</th>
                    <th className="py-3">Device / browser</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session) => (
                    <tr
                      key={session.sessionId}
                      onClick={() => setSelectedSessionId(
                        selectedSessionId === session.sessionId ? null : session.sessionId
                      )}
                      className="cursor-pointer border-b border-line/70 hover:bg-bg"
                    >
                      <td className="py-3 pr-4 mono">{session.sessionId.slice(0, 8)}</td>
                      <td className="py-3 pr-4">{formatDate(session.firstSeen)}</td>
                      <td className="py-3 pr-4">{formatDuration(session.activeSeconds)}</td>
                      <td className="py-3 pr-4">{session.maxScroll}%</td>
                      <td className="py-3 pr-4">{[session.city, session.country].filter(Boolean).join(", ") || "—"}</td>
                      <td className="py-3">{session.device} · {session.os} · {session.browser}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sessions.length === 250 && <p className="mt-3 text-xs text-muted">Showing the latest 250 sessions.</p>}
            </div>
          )}

          {selectedSession && (
            <div className="rounded-lg border border-line bg-bg p-4">
              <h3 className="label text-fg2">Session timeline · {selectedSession.sessionId.slice(0, 8)}</h3>
              <p className="mt-2 text-xs text-muted">
                Referrer: {selectedSession.referrer ?? "Direct"} · Projects: {selectedSession.projectsOpened.join(", ") || "none"} · Clicks: {selectedSession.clicks.join(", ") || "none"}
              </p>
              <ol className="mt-4 space-y-2">
                {selectedSession.timeline.map((event) => (
                  <li key={event.id} className="flex flex-wrap gap-x-3 text-sm">
                    <time className="mono text-xs text-fg2">{formatDate(event.at)}</time>
                    <span>{event.type.replace(/_/g, " ")}{event.value ? ` · ${event.value}` : ""}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}
    </section>
  );
}
