"use client";

import { memo, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, MoreHorizontal, Search, X } from "lucide-react";
import {
  keepPreviousData,
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 10 * 60_000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
    mutations: { retry: 0 },
  },
});

const visitQueryKeys = {
  dashboard: ["studio", "visits", "dashboard"] as const,
  dashboardForRange: (startDate: string, endDate: string) =>
    ["studio", "visits", "dashboard", startDate, endDate] as const,
  sessionsFor: (code: string, startDate: string, endDate: string) =>
    ["studio", "visits", "sessions", code, startDate, endDate] as const,
};

function dateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultDateRange() {
  const endDate = dateInputValue(new Date());
  const start = new Date();
  start.setDate(start.getDate() - 29);
  return { startDate: dateInputValue(start), endDate };
}

function dashboardQueryOptions(startDate: string, endDate: string) {
  return {
    queryKey: visitQueryKeys.dashboardForRange(startDate, endDate),
    queryFn: () => getVisitDashboard(startDate, endDate),
    staleTime: 30_000,
    gcTime: 10 * 60_000,
  };
}

export function prefetchVisitsDashboard() {
  const { startDate, endDate } = defaultDateRange();
  return queryClient.prefetchQuery(dashboardQueryOptions(startDate, endDate));
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
}

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString() : "—";
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function VisitSummarySkeleton() {
  return (
    <div aria-label="Loading visit statistics" className="animate-pulse space-y-3">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="h-12 rounded bg-bg" />
      ))}
    </div>
  );
}

function LinkActions({
  link,
  onCopy,
  onDeactivate,
  isDeactivating,
}: {
  link: TrackedLinkView;
  onCopy: (code: string) => void;
  onDeactivate: (link: TrackedLinkView) => void;
  isDeactivating: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={() => onCopy(link.code)}
        className="rounded-full border border-line px-3 py-1.5 text-xs text-fg2 transition-colors hover:border-accent hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        Copy URL
      </button>
      <details className="relative">
        <summary
          aria-label={`More actions for ${link.label}`}
          className="flex h-8 w-8 cursor-pointer list-none items-center justify-center rounded-full border border-line text-fg2 hover:border-accent hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden"
        >
          <MoreHorizontal aria-hidden size={16} />
        </summary>
        <div className="absolute right-0 top-full z-20 mt-1 min-w-36 rounded-lg border border-line bg-bg2 p-1 shadow-xl">
          <button
            type="button"
            disabled={!link.active || isDeactivating}
            onClick={(event) => {
              event.currentTarget.closest("details")?.removeAttribute("open");
              onDeactivate(link);
            }}
            className="w-full rounded px-3 py-2 text-left text-xs text-accent hover:bg-bg disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeactivating ? "Deactivating..." : link.active ? "Deactivate link" : "Already inactive"}
          </button>
        </div>
      </details>
    </div>
  );
}

function VisitsDashboard() {
  const { startDate: initialStartDate, endDate: initialEndDate } = defaultDateRange();
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ label: "", company: "", role: "" });
  const [ownerExcluded, setOwnerExcluded] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);
  const analyticsRef = useRef<HTMLDivElement>(null);
  const createLinkButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseButtonRef = useRef<HTMLButtonElement>(null);
  const linkManagerDialogRef = useRef<HTMLElement>(null);
  const [analyticsExpanded, setAnalyticsExpanded] = useState(false);
  const [linkManagerOpen, setLinkManagerOpen] = useState(false);
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [linkSearch, setLinkSearch] = useState("");
  const [linkStatus, setLinkStatus] = useState<"all" | "active" | "inactive">("all");
  const [linkPage, setLinkPage] = useState(1);
  const queryClient = useQueryClient();

  const dashboardQuery = useQuery({
    ...dashboardQueryOptions(startDate, endDate),
    placeholderData: keepPreviousData,
  });
  const dashboard = dashboardQuery.data as Dashboard | undefined;

  useEffect(() => {
    if (dashboard) setOwnerExcluded(dashboard.ownerExcluded);
  }, [dashboard]);

  const selectedQueryCode = selectedCode === "__direct__" ? "__direct__" : selectedCode;
  const sessionsQuery = useQuery({
    queryKey: visitQueryKeys.sessionsFor(
      selectedQueryCode ?? "",
      startDate,
      endDate
    ),
    queryFn: () => getVisitSessions(selectedQueryCode ?? "", startDate, endDate),
    enabled: selectedQueryCode !== null,
    staleTime: 30_000,
    gcTime: 10 * 60_000,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[3] === selectedQueryCode ? previousData : undefined,
  });

  useEffect(() => {
    setPage(1);
  }, [startDate, endDate, search, selectedCode]);

  useEffect(() => {
    const sessions = sessionsQuery.data;
    if (sessions && selectedSessionId && !sessions.some((session) => session.sessionId === selectedSessionId)) {
      setSelectedSessionId(sessions[0]?.sessionId ?? null);
    }
  }, [selectedCode, sessionsQuery.data, selectedSessionId]);

  useEffect(() => {
    setLinkPage(1);
  }, [linkSearch, linkStatus]);

  useEffect(() => {
    if (!linkManagerOpen) return;
    drawerCloseButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLinkManagerOpen(false);
        createLinkButtonRef.current?.focus();
        return;
      }
      if (event.key === "Tab") {
        const focusable = linkManagerDialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [linkManagerOpen]);

  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, []);

  const createLinkMutation = useMutation({
    mutationFn: createTrackedLink,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: visitQueryKeys.dashboard });
    },
  });
  const deactivateLinkMutation = useMutation({
    mutationFn: deactivateTrackedLink,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: visitQueryKeys.dashboard });
    },
  });
  const ownerExclusionMutation = useMutation({ mutationFn: setOwnerExclusion });

  const filteredSessions = useMemo(() => {
    const value = search.trim().toLowerCase();
    return (sessionsQuery.data ?? []).filter((session) => {
      if (!value) return true;
      return [
        session.sessionId,
        session.city,
        session.country,
        session.device,
        session.os,
        session.browser,
        session.referrer,
        ...session.projectsOpened,
        ...session.clicks,
      ]
        .filter(Boolean)
        .some((item) => item?.toLowerCase().includes(value));
    });
  }, [search, sessionsQuery.data]);

  const pageSize = 25;
  const pageCount = Math.max(1, Math.ceil(filteredSessions.length / pageSize));
  const visibleSessions = filteredSessions.slice((page - 1) * pageSize, page * pageSize);
  const selectedSession = filteredSessions.find(
    (session) => session.sessionId === selectedSessionId
  );
  const filteredLinks = useMemo(() => {
    const value = linkSearch.trim().toLowerCase();
    return (dashboard?.links ?? []).filter((link) => {
      if (linkStatus === "active" && !link.active) return false;
      if (linkStatus === "inactive" && link.active) return false;
      if (!value) return true;
      return [link.label, link.company, link.role, link.code]
        .some((item) => item.toLowerCase().includes(value));
    });
  }, [dashboard?.links, linkSearch, linkStatus]);
  const linksPageSize = 20;
  const linksPageCount = Math.max(1, Math.ceil(filteredLinks.length / linksPageSize));
  const visibleLinks = filteredLinks.slice((linkPage - 1) * linksPageSize, linkPage * linksPageSize);
  const recentLinks = dashboard?.links.slice(0, 4) ?? [];
  const analyticsTotals = useMemo(
    () => (dashboard?.summaries ?? []).reduce(
      (totals, summary) => ({
        views: totals.views + summary.views,
        activeSeconds: totals.activeSeconds + summary.totalActiveSeconds,
      }),
      { views: 0, activeSeconds: 0 }
    ),
    [dashboard?.summaries]
  );

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2600);
  }

  function openAnalytics() {
    setAnalyticsExpanded(true);
    requestAnimationFrame(() => analyticsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }

  async function handleCreateLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await createLinkMutation.mutateAsync(form);
      setForm({ label: "", company: "", role: "" });
      setCreateFormOpen(false);
      showToast("Tracked link created.");
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not create tracked link."));
    }
  }

  async function handleDeactivate(link: TrackedLinkView) {
    setError("");
    try {
      await deactivateLinkMutation.mutateAsync(link.code);
      showToast("Tracked link deactivated.");
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not deactivate the link."));
    }
  }

  async function handleOwnerToggle() {
    const next = !ownerExcluded;
    setError("");
    try {
      await ownerExclusionMutation.mutateAsync(next);
      setOwnerExcluded(next);
      showToast(next ? "Your visits will be excluded on this browser." : "Your visits are included again.");
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not update visit exclusion."));
    }
  }

  async function handleCopy(code: string) {
    setError("");
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/r/${code}`);
      showToast("Tracked URL copied.");
    } catch (cause) {
      setError(getErrorMessage(cause, "Could not copy the tracked URL."));
    }
  }

  const activeError =
    error ||
    (dashboardQuery.isError
      ? getErrorMessage(dashboardQuery.error, "Could not load visit statistics.")
      : "");

  const selectedSummary = dashboard?.summaries.find(
    (summary) => (summary.code ?? "__direct__") === selectedCode
  );

  return (
    <section className="space-y-5">
      {activeError && !linkManagerOpen && (
        <p role="alert" className="rounded border border-accent/50 p-3 text-sm text-accent">
          {activeError}
        </p>
      )}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-lg border border-line bg-bg2 px-4 py-3 text-sm text-fg shadow-xl"
        >
          <Check aria-hidden size={16} className="text-accent" />
          {toast}
        </div>
      )}

      <section className="space-y-4 rounded-xl border border-line bg-bg2 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="label text-fg2">Tracked links</h2>
            <p className="mt-1 text-sm text-fg2">Your four most recently created links.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCreateFormOpen(false);
                setLinkManagerOpen(true);
              }}
              className="rounded-full border border-line px-4 py-2 text-xs font-medium text-fg2 transition-colors hover:border-accent hover:text-fg"
            >
              View all links
            </button>
            <button
              ref={createLinkButtonRef}
              type="button"
              onClick={() => {
                setCreateFormOpen(true);
                setLinkManagerOpen(true);
              }}
              className="rounded-full bg-accent px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition-opacity hover:opacity-90"
            >
              + Create new link
            </button>
          </div>
        </div>

        {dashboardQuery.isPending && !dashboard ? (
          <VisitSummarySkeleton />
        ) : recentLinks.length ? (
          <ul className="divide-y divide-line rounded-lg border border-line">
            {recentLinks.map((link) => (
              <li key={link.code} className="flex flex-wrap items-center justify-between gap-3 bg-bg px-3 py-3 first:rounded-t-lg last:rounded-b-lg sm:px-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium">{link.label}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-[0.65rem] ${
                      link.active ? "border-accent/40 text-accent" : "border-line text-fg2"
                    }`}>
                      {link.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mono mt-1 truncate text-xs text-fg2">{link.code} · {link.company} · {link.role}</p>
                </div>
                <LinkActions
                  link={link}
                  onCopy={(code) => void handleCopy(code)}
                  onDeactivate={(selected) => void handleDeactivate(selected)}
                  isDeactivating={deactivateLinkMutation.isPending}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-line bg-bg px-4 py-7 text-center">
            <p className="text-sm font-medium">No tracked links yet</p>
            <p className="mt-1 text-xs text-fg2">Create a link to start measuring visits from a campaign or application.</p>
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-bg2 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="label text-fg2">Visit analytics</h2>
            <p className="mt-1 max-w-xl text-sm text-fg2">
              Qualifying visits have JavaScript activity and at least five visible seconds.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={analyticsExpanded}
            aria-controls="visit-analytics-details"
            onClick={() => analyticsExpanded ? setAnalyticsExpanded(false) : openAnalytics()}
            className="rounded-full border border-line px-4 py-2 text-xs font-medium text-fg2 transition-colors hover:border-accent hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {analyticsExpanded ? "Hide analytics" : "Show detailed analytics"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="text-xs text-fg2">Views</p>
            <p className="mt-1 text-xl font-semibold">{dashboardQuery.isPending && !dashboard ? "—" : analyticsTotals.views.toLocaleString()}</p>
          </div>
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="text-xs text-fg2">Total active time</p>
            <p className="mt-1 text-xl font-semibold">{dashboardQuery.isPending && !dashboard ? "—" : formatDuration(analyticsTotals.activeSeconds)}</p>
          </div>
          <div className="rounded-lg border border-line bg-bg p-3">
            <p className="text-xs text-fg2">Average active time</p>
            <p className="mt-1 text-xl font-semibold">
              {dashboardQuery.isPending && !dashboard
                ? "—"
                : formatDuration(analyticsTotals.views ? Math.round(analyticsTotals.activeSeconds / analyticsTotals.views) : 0)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
          <div className="flex flex-wrap gap-3">
            <label className="grid gap-1 text-xs text-fg2">
              From
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
              />
            </label>
            <label className="grid gap-1 text-xs text-fg2">
              Through
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-fg2">
            <input
              type="checkbox"
              checked={ownerExcluded}
              onChange={() => void handleOwnerToggle()}
              disabled={ownerExclusionMutation.isPending}
              className="accent-accent"
            />
            Exclude my visits on this browser
          </label>
        </div>
        {dashboardQuery.isFetching && dashboard && (
          <p role="status" className="text-xs text-fg2">Refreshing analytics…</p>
        )}

        {analyticsExpanded && (
          <div
            id="visit-analytics-details"
            ref={analyticsRef}
            className="scroll-mt-24 rounded-xl border border-accent/30 bg-bg p-4 ring-1 ring-accent/10 transition-colors sm:p-5"
          >
            {selectedCode === null ? (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">Detailed analytics</h3>
                    <p className="mt-1 text-xs text-fg2">Select a row to view its visitor sessions.</p>
                  </div>
                  {dashboardQuery.isFetching && dashboard && (
                    <span className="text-xs text-fg2">Updating…</span>
                  )}
                </div>
                {dashboardQuery.isPending && !dashboard ? (
                  <VisitSummarySkeleton />
                ) : (
                  <div className="max-h-[60vh] overflow-auto rounded-lg border border-line">
                    <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                      <thead className="sticky top-0 z-10 bg-bg2">
                        <tr className="border-b border-line text-[0.68rem] uppercase tracking-wider text-fg2">
                          <th scope="col" className="px-3 py-3">Link / code</th>
                          <th scope="col" className="px-3 py-3">Views</th>
                          <th scope="col" className="px-3 py-3">Unique visitors*</th>
                          <th scope="col" className="px-3 py-3">Total / average active</th>
                          <th scope="col" className="px-3 py-3">Last opened</th>
                          <th scope="col" className="px-3 py-3">Countries</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dashboard?.summaries.map((summary) => {
                          const key = summary.code ?? "__direct__";
                          const selectSummary = () => {
                            setSelectedCode(key);
                            setSelectedSessionId(null);
                            setSearch("");
                          };
                          const selected = selectedCode === key;
                          return (
                            <tr
                              key={key}
                              tabIndex={0}
                              aria-selected={selected}
                              aria-label={`View sessions for ${summary.label}`}
                              onClick={selectSummary}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  selectSummary();
                                }
                              }}
                              className={`cursor-pointer border-b border-line/70 transition-colors hover:bg-bg2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent ${
                                selected ? "bg-bg2 text-fg" : "text-fg2"
                              }`}
                            >
                              <td className="px-3 py-3">
                                <span className="flex items-center gap-2">
                                  {selected && <span className="h-2 w-2 rounded-full bg-accent" aria-label="Selected" />}
                                  <span>
                                    <span className="block font-medium text-fg">{summary.label}</span>
                                    <span className="mono text-xs">{summary.code ?? "direct visits"}</span>
                                  </span>
                                </span>
                              </td>
                              <td className="px-3 py-3">{summary.views}</td>
                              <td className="px-3 py-3">{summary.uniqueVisitors}</td>
                              <td className="px-3 py-3">{formatDuration(summary.totalActiveSeconds)} / {formatDuration(summary.averageActiveSeconds)}</td>
                              <td className="px-3 py-3">{formatDate(summary.lastOpened)}</td>
                              <td className="px-3 py-3">
                                {summary.countries.length
                                  ? summary.countries.slice(0, 4).map(({ country, views }) => `${country} (${views})`).join(", ")
                                  : "—"}
                              </td>
                            </tr>
                          );
                        })}
                        {!dashboard?.summaries.length && (
                          <tr>
                            <td colSpan={6} className="px-3 py-8 text-center text-sm text-fg2">
                              No qualifying visits in this date range.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
                <p className="mt-3 text-xs text-muted">
                  * Unique counts use a daily rotating IP hash, so repeat visits on different days may count separately.
                </p>
              </>
            ) : (
              <section aria-labelledby="selected-link-sessions-heading" className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCode(null);
                        setSelectedSessionId(null);
                      }}
                      className="mb-2 text-xs text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      ← Back to analytics
                    </button>
                    <p className="text-xs text-fg2">Visit analytics / Selected link / Visitor sessions</p>
                    <h3 id="selected-link-sessions-heading" className="mt-1 text-base font-semibold">
                      {selectedSummary?.label ?? (selectedCode === "__direct__" ? "Direct visits" : "Visitor sessions")}
                    </h3>
                    <p className="mono mt-1 text-xs text-fg2">
                      {selectedCode === "__direct__" ? "direct visits" : selectedCode}
                      {selectedSummary?.company ? ` · ${selectedSummary.company} · ${selectedSummary.role}` : ""}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/5 px-3 py-1.5 text-xs text-accent">
                    <Check aria-hidden size={13} />
                    Selected
                  </span>
                  {sessionsQuery.isFetching && sessionsQuery.data && (
                    <span role="status" className="text-xs text-fg2">Refreshing sessions…</span>
                  )}
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.4fr)]">
                  <section className={`${selectedSession ? "hidden" : "flex"} min-h-80 flex-col rounded-lg border border-line bg-bg p-4 lg:flex`}>
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="label text-fg2">Visitor sessions</h4>
                      <span className="text-xs text-fg2">{filteredSessions.length} shown</span>
                    </div>
                    <label className="relative mt-3 block">
                      <span className="sr-only">Search visits</span>
                      <Search aria-hidden size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg2" />
                      <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search location, device, project..."
                        className="w-full rounded border border-line bg-bg2 py-2 pl-9 pr-3 text-sm text-fg focus:border-accent focus:outline-none"
                      />
                    </label>

                    {sessionsQuery.isPending && !sessionsQuery.data ? (
                      <div aria-label="Loading visits" className="mt-4 animate-pulse space-y-2">
                        {Array.from({ length: 5 }, (_, index) => (
                          <div key={index} className="h-16 rounded bg-bg2" />
                        ))}
                      </div>
                    ) : filteredSessions.length ? (
                      <div className="mt-3 max-h-[60vh] flex-1 divide-y divide-line overflow-y-auto overscroll-contain lg:max-h-[calc(100vh-22rem)]">
                        {visibleSessions.map((session) => (
                          <button
                            key={session.sessionId}
                            type="button"
                            aria-pressed={selectedSessionId === session.sessionId}
                            onClick={() => setSelectedSessionId(session.sessionId)}
                            className={`block w-full px-3 py-3 text-left transition-colors hover:bg-bg2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                              selectedSessionId === session.sessionId ? "bg-bg2" : ""
                            }`}
                          >
                            <span className="flex items-center justify-between gap-2">
                              <span className="mono text-xs">{session.sessionId.slice(0, 8)}</span>
                              <span className="text-xs text-fg2">{formatDuration(session.activeSeconds)}</span>
                            </span>
                            <span className="mt-1 block truncate text-xs text-fg2">
                              {[session.city, session.country].filter(Boolean).join(", ") || "Unknown location"}
                              {" · "}{session.device} · {session.browser}
                            </span>
                            <time className="mt-1 block text-[0.68rem] text-muted">{formatDate(session.firstSeen)}</time>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="py-8 text-center text-sm text-fg2">
                        {sessionsQuery.isError
                          ? "Could not load visit sessions."
                          : search
                            ? "No visits match this search."
                            : "No qualifying sessions for this link and date range."}
                      </p>
                    )}

                    {filteredSessions.length > pageSize && (
                      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setPage((current) => Math.max(1, current - 1))}
                          disabled={page === 1}
                          className="rounded border border-line px-3 py-1.5 disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <span className="text-fg2">Page {page} of {pageCount}</span>
                        <button
                          type="button"
                          onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                          disabled={page === pageCount}
                          className="rounded border border-line px-3 py-1.5 disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    )}
                    {sessionsQuery.data?.length === 250 && (
                      <p className="mt-2 text-xs text-muted">Showing the latest 250 sessions.</p>
                    )}
                  </section>

                  <section className={`${selectedSession ? "flex" : "hidden"} min-h-80 flex-col rounded-lg border border-line bg-bg p-4 lg:sticky lg:top-40 lg:flex lg:max-h-[calc(100vh-11rem)] lg:self-start lg:overflow-y-auto`}>
                    <button
                      type="button"
                      onClick={() => setSelectedSessionId(null)}
                      className="mb-4 self-start text-xs text-accent hover:underline lg:hidden"
                    >
                      ← Back to visits
                    </button>
                    {selectedSession ? (
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h4 className="label text-fg2">Visit details</h4>
                            <p className="mono mt-2 text-sm">{selectedSession.sessionId}</p>
                          </div>
                          <span className="rounded-full border border-line px-3 py-1 text-xs text-fg2">
                            {formatDuration(selectedSession.activeSeconds)} active
                          </span>
                        </div>
                        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                          <div><dt className="text-xs text-fg2">First seen</dt><dd className="mt-1">{formatDate(selectedSession.firstSeen)}</dd></div>
                          <div><dt className="text-xs text-fg2">Last seen</dt><dd className="mt-1">{formatDate(selectedSession.lastSeen)}</dd></div>
                          <div><dt className="text-xs text-fg2">Location</dt><dd className="mt-1">{[selectedSession.city, selectedSession.country].filter(Boolean).join(", ") || "Unknown"}</dd></div>
                          <div><dt className="text-xs text-fg2">Device</dt><dd className="mt-1">{selectedSession.device} · {selectedSession.os}</dd></div>
                          <div><dt className="text-xs text-fg2">Browser</dt><dd className="mt-1">{selectedSession.browser}</dd></div>
                          <div><dt className="text-xs text-fg2">Scroll depth</dt><dd className="mt-1">{selectedSession.maxScroll}%</dd></div>
                          <div className="col-span-2"><dt className="text-xs text-fg2">Referrer</dt><dd className="mt-1 break-all">{selectedSession.referrer ?? "Direct"}</dd></div>
                          <div className="col-span-2"><dt className="text-xs text-fg2">Projects opened</dt><dd className="mt-1">{selectedSession.projectsOpened.join(", ") || "None"}</dd></div>
                          <div className="col-span-2"><dt className="text-xs text-fg2">Clicks</dt><dd className="mt-1">{selectedSession.clicks.join(", ") || "None"}</dd></div>
                        </dl>
                        <div className="mt-5 border-t border-line pt-4">
                          <h5 className="label text-fg2">Timeline</h5>
                          {selectedSession.timeline.length ? (
                            <ol className="mt-3 space-y-3">
                              {selectedSession.timeline.map((event) => (
                                <li key={event.id} className="flex gap-3 text-sm">
                                  <time className="mono shrink-0 text-[0.68rem] text-fg2">{formatDate(event.at)}</time>
                                  <span>{event.type.replace(/_/g, " ")}{event.value ? ` · ${event.value}` : ""}</span>
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="mt-3 text-sm text-fg2">No timeline events recorded.</p>
                          )}
                        </div>
                      </>
                    ) : (
                      <p className="m-auto max-w-xs text-center text-sm text-fg2">
                        Select a visitor from the history to view their details and timeline.
                      </p>
                    )}
                  </section>
                </div>
              </section>
            )}
          </div>
        )}
      </section>

      {linkManagerOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setLinkManagerOpen(false);
              createLinkButtonRef.current?.focus();
            }
          }}
        >
          <aside
            ref={linkManagerDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="link-manager-heading"
            className="ml-auto flex h-full w-full max-w-2xl flex-col border-l border-line bg-bg px-4 py-5 shadow-2xl sm:px-6"
          >
            <header className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="label text-accent">Visits</p>
                <h2 id="link-manager-heading" className="headline mt-1 text-xl">Manage tracked links</h2>
                <p className="mt-1 text-sm text-fg2">{dashboard?.links.length ?? 0} links total</p>
              </div>
              <button
                ref={drawerCloseButtonRef}
                type="button"
                aria-label="Close link manager"
                onClick={() => {
                  setLinkManagerOpen(false);
                  createLinkButtonRef.current?.focus();
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-fg2 hover:border-accent hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X aria-hidden size={17} />
              </button>
            </header>

            {activeError && (
              <p role="alert" className="mt-4 rounded border border-accent/50 p-3 text-sm text-accent">
                {activeError}
              </p>
            )}

            <div className="flex-1 space-y-4 overflow-y-auto py-4">
              <button
                type="button"
                aria-expanded={createFormOpen}
                onClick={() => setCreateFormOpen((open) => !open)}
                className="w-full rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 text-left text-sm font-medium text-accent hover:bg-accent/10"
              >
                {createFormOpen ? "− Close create form" : "+ Create new link"}
              </button>
              {createFormOpen && (
                <form onSubmit={handleCreateLink} className="grid gap-3 rounded-lg border border-line bg-bg2 p-4 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs text-fg2">
                    Link label
                    <input
                      required
                      maxLength={120}
                      value={form.label}
                      onChange={(event) => setForm((current) => ({ ...current, label: event.target.value }))}
                      placeholder="Careers page"
                      className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-fg2">
                    Company
                    <input
                      required
                      maxLength={120}
                      value={form.company}
                      onChange={(event) => setForm((current) => ({ ...current, company: event.target.value }))}
                      placeholder="Company"
                      className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-fg2 sm:col-span-2">
                    Role
                    <input
                      required
                      maxLength={120}
                      value={form.role}
                      onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                      placeholder="Role or campaign"
                      className="rounded border border-line bg-bg px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={createLinkMutation.isPending}
                    aria-busy={createLinkMutation.isPending}
                    className="rounded-full bg-accent px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink disabled:opacity-50 sm:col-span-2"
                  >
                    {createLinkMutation.isPending ? "Creating..." : "Create tracked link"}
                  </button>
                </form>
              )}

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <label className="relative">
                  <span className="sr-only">Search tracked links</span>
                  <Search aria-hidden size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg2" />
                  <input
                    type="search"
                    value={linkSearch}
                    onChange={(event) => setLinkSearch(event.target.value)}
                    placeholder="Search links, company, role..."
                    className="w-full rounded border border-line bg-bg2 py-2 pl-9 pr-3 text-sm text-fg focus:border-accent focus:outline-none"
                  />
                </label>
                <label className="sr-only" htmlFor="tracked-link-status">Filter by status</label>
                <select
                  id="tracked-link-status"
                  value={linkStatus}
                  onChange={(event) => setLinkStatus(event.target.value as typeof linkStatus)}
                  className="rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {dashboardQuery.isPending && !dashboard ? (
                <VisitSummarySkeleton />
              ) : visibleLinks.length ? (
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {visibleLinks.map((link) => (
                    <li key={link.code} className="flex flex-wrap items-center justify-between gap-3 bg-bg2 px-3 py-3 sm:px-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium">{link.label}</p>
                          <span className={`rounded-full border px-2 py-0.5 text-[0.65rem] ${
                            link.active ? "border-accent/40 text-accent" : "border-line text-fg2"
                          }`}>
                            {link.active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-fg2">{link.company} · {link.role}</p>
                        <p className="mono mt-1 text-[0.68rem] text-fg2">/r/{link.code} · Created {formatDate(link.createdAt)}</p>
                      </div>
                      <LinkActions
                        link={link}
                        onCopy={(code) => void handleCopy(code)}
                        onDeactivate={(selected) => void handleDeactivate(selected)}
                        isDeactivating={deactivateLinkMutation.isPending}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-lg border border-dashed border-line px-4 py-10 text-center">
                  <p className="text-sm font-medium">{dashboard?.links.length ? "No links match these filters" : "No tracked links yet"}</p>
                  <p className="mt-1 text-xs text-fg2">
                    {dashboard?.links.length ? "Try a different search or status filter." : "Create a link to begin tracking visits."}
                  </p>
                </div>
              )}

              {filteredLinks.length > linksPageSize && (
                <div className="flex items-center justify-between border-t border-line pt-3 text-xs">
                  <span className="text-fg2">{filteredLinks.length} results</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setLinkPage((current) => Math.max(1, current - 1))}
                      disabled={linkPage === 1}
                      className="rounded border border-line px-3 py-1.5 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-fg2">Page {linkPage} of {linksPageCount}</span>
                    <button
                      type="button"
                      onClick={() => setLinkPage((current) => Math.min(linksPageCount, current + 1))}
                      disabled={linkPage === linksPageCount}
                      className="rounded border border-line px-3 py-1.5 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

function VisitsManager() {
  return (
    <QueryClientProvider client={queryClient}>
      <VisitsDashboard />
    </QueryClientProvider>
  );
}

export default memo(VisitsManager);
