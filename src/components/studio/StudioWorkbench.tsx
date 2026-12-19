"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import {
  loginToStudio,
  logoutFromStudio,
  savePortfolioState,
} from "@/lib/portfolio-actions";
import type {
  PortfolioStateData,
  ProjectRecord,
  ProjectScreenshotRecord,
  ExperienceRecord,
  ResumeRecord,
  SkillGroupRecord,
} from "@/lib/models/PortfolioState";

interface Props {
  initiallyAuthenticated: boolean;
  initialState: PortfolioStateData | null;
}

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "resumes", label: "Resumes" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "visits", label: "Visits" },
] as const;

type StudioTab = (typeof tabs)[number]["id"];

const VisitsManager = dynamic(() => import("@/components/studio/VisitsManager"), {
  ssr: false,
  loading: () => (
    <section aria-label="Loading visits" className="animate-pulse space-y-5">
      <div className="h-36 rounded-xl border border-line bg-bg2" />
      <div className="h-72 rounded-xl border border-line bg-bg2" />
      <div className="h-56 rounded-xl border border-line bg-bg2" />
    </section>
  ),
});

const fileToDataUrl = (file: File, onProgress?: (progress: number) => void): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      onProgress?.(100);
      resolve(String(reader.result));
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };
    reader.readAsDataURL(file);
  });

const getProjectScreenshots = (project: ProjectRecord): ProjectScreenshotRecord[] => {
  if (project.screenshots?.length) return project.screenshots;
  return project.imageUrl
    ? [{ id: `legacy-${project.id}`, fileName: "Existing screenshot", dataUrl: project.imageUrl }]
    : [];
};

type ListTextInputProps = {
  value: string[];
  onChange: (value: string[]) => void;
  className: string;
  multiline?: boolean;
  rows?: number;
  splitOnComma?: boolean;
  placeholder?: string;
};

const parseListText = (value: string, splitOnComma: boolean) =>
  value
    .split(splitOnComma ? /[\r\n,]+/ : /\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

function ListTextInput({
  value,
  onChange,
  className,
  multiline = false,
  rows = 3,
  splitOnComma = false,
  placeholder,
}: ListTextInputProps) {
  const [draft, setDraft] = useState(() => value.join(multiline ? "\n" : ", "));
  const [editing, setEditing] = useState(false);
  const normalizedValue = value.join(multiline ? "\n" : ", ");

  useEffect(() => {
    if (!editing) setDraft(normalizedValue);
  }, [editing, normalizedValue]);

  const handleChange = (nextValue: string) => {
    setDraft(nextValue);
    onChange(parseListText(nextValue, splitOnComma));
  };

  const handleBlur = () => {
    const items = parseListText(draft, splitOnComma);
    setDraft(items.join(multiline ? "\n" : ", "));
    setEditing(false);
    onChange(items);
  };

  const sharedProps = {
    value: draft,
    onFocus: () => setEditing(true),
    onBlur: handleBlur,
    placeholder,
    className,
  };

  return multiline ? (
    <textarea
      {...sharedProps}
      rows={rows}
      onChange={(event) => handleChange(event.target.value)}
    />
  ) : (
    <input
      {...sharedProps}
      type="text"
      onChange={(event) => handleChange(event.target.value)}
    />
  );
}

export default function StudioWorkbench({ initiallyAuthenticated, initialState }: Props) {
  const [authed, setAuthed] = useState(initiallyAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [state, setState] = useState<PortfolioStateData | null>(initialState);
  const [statusMsg, setStatusMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>("overview");
  const [visitedTabs, setVisitedTabs] = useState<Set<StudioTab>>(
    () => new Set(["overview"])
  );
  const [draggedExperienceId, setDraggedExperienceId] = useState<string | null>(null);
  const [dropTargetExperienceId, setDropTargetExperienceId] = useState<string | null>(null);
  const experiencePointerDragRef = useRef<{ id: string; pointerId: number } | null>(null);
  const [expandedExperienceId, setExpandedExperienceId] = useState<string | null>(null);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (loggingIn) return;
    setLoggingIn(true);
    setAuthError("");
    try {
      const res = await loginToStudio(password);
      if (!res || typeof res.ok !== "boolean") {
        throw new Error("Sign-in request failed. Please try again.");
      }
      if (!res.ok) {
        setAuthError(res.error ?? "Access denied.");
        return;
      }
      if (!state) {
        const response = await fetch("/api/studio-state");
        if (!response.ok) {
          throw new Error(`Could not load Studio data (${response.status}).`);
        }
        const fresh = (await response.json()) as PortfolioStateData;
        setState(fresh);
      }
      setAuthed(true);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Sign-in failed. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setStatusMsg("");
    try {
      await logoutFromStudio();
      setAuthed(false);
      setState(null);
      setActiveTab("overview");
      setVisitedTabs(new Set(["overview"]));
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Sign out failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleSave() {
    if (!state || saving) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await savePortfolioState(state);
      setStatusMsg(res.ok ? "Saved to MongoDB and revalidated." : res.error ?? "Save failed.");
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  if (!authed || !state) {
    return (
      <main className="theme-dark flex min-h-screen items-center justify-center bg-bg px-6 text-fg">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md space-y-5 rounded-xl border border-line bg-bg2 p-8"
        >
          <p className="label text-accent">Restricted Studio</p>
          <h1 className="headline text-2xl">Owner Sign In</h1>
          <p className="text-sm text-fg2">
            Only authenticated studio sessions connected to your MongoDB URI can edit content.
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Studio access password"
            className="w-full rounded border border-line bg-bg px-3.5 py-2.5 text-sm text-fg"
          />
          {authError && <p className="text-sm text-accent">{authError}</p>}
          <button
            type="submit"
            disabled={loggingIn}
            aria-busy={loggingIn}
            className="w-full rounded-full bg-accent py-3 text-xs font-semibold uppercase tracking-widest text-ink disabled:cursor-wait disabled:opacity-60"
          >
            {loggingIn ? "Signing in..." : "Enter Studio"}
          </button>
        </form>
      </main>
    );
  }

  const addExperience = () => {
    const id = crypto.randomUUID();
    const newExp: ExperienceRecord = {
      id,
      slug: `role-${Date.now()}`,
      period: "2026 – Present",
      company: "New Company",
      companyNote: "",
      role: "Full Stack Engineer",
      summary: "",
      responsibilities: ["Built key product workflows."],
      notable: [],
      skillsLearned: [],
      tools: [],
      tech: ["Next.js", "TypeScript", "MongoDB"],
    };
    setState({ ...state, experience: [newExp, ...state.experience] });
    setExpandedExperienceId(id);
  };

  const updateExperience = (
    experienceId: string,
    update: (experience: ExperienceRecord) => ExperienceRecord
  ) => {
    setState((current) =>
      current
        ? {
            ...current,
            experience: current.experience.map((experience) =>
              experience.id === experienceId ? update(experience) : experience
            ),
          }
        : current
    );
  };

  const moveExperience = (experienceId: string, offset: number) => {
    setState((current) => {
      if (!current) return current;
      const currentIndex = current.experience.findIndex((experience) => experience.id === experienceId);
      const targetIndex = currentIndex + offset;
      if (currentIndex < 0 || targetIndex < 0 || targetIndex >= current.experience.length) return current;
      const experience = [...current.experience];
      const [moved] = experience.splice(currentIndex, 1);
      experience.splice(targetIndex, 0, moved);
      return { ...current, experience };
    });
  };

  const moveExperienceTo = (sourceId: string, targetId: string) => {
    if (!state || sourceId === targetId) return;
    const sourceIndex = state.experience.findIndex((item) => item.id === sourceId);
    const targetIndex = state.experience.findIndex((item) => item.id === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;
    const moved = state.experience[sourceIndex];
    setState((current) => {
      if (!current) return current;
      const currentSourceIndex = current.experience.findIndex((item) => item.id === sourceId);
      const currentTargetIndex = current.experience.findIndex((item) => item.id === targetId);
      if (currentSourceIndex < 0 || currentTargetIndex < 0) return current;
      const experience = [...current.experience];
      const [currentMoved] = experience.splice(currentSourceIndex, 1);
      experience.splice(currentTargetIndex, 0, currentMoved);
      return { ...current, experience };
    });
    setStatusMsg(`${moved.company} moved. Save to publish the new timeline order.`);
  };

  const handleExperiencePointerDown = (id: string, event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    experiencePointerDragRef.current = { id, pointerId: event.pointerId };
    setDraggedExperienceId(id);
    setDropTargetExperienceId(null);
  };

  const handleExperiencePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const activeDrag = experiencePointerDragRef.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-experience-id]");
    const targetId = target?.dataset.experienceId ?? null;
    setDropTargetExperienceId(targetId === activeDrag.id ? null : targetId);
  };

  const finishExperiencePointerDrag = (event: PointerEvent<HTMLButtonElement>, commit: boolean) => {
    const activeDrag = experiencePointerDragRef.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-experience-id]");
    const targetId = target?.dataset.experienceId;
    if (commit && targetId) moveExperienceTo(activeDrag.id, targetId);
    experiencePointerDragRef.current = null;
    setDraggedExperienceId(null);
    setDropTargetExperienceId(null);
  };

  const removeExperience = (id: string) => {
    setState({
      ...state,
      experience: state.experience.filter((e) => e.id !== id),
    });
    if (expandedExperienceId === id) setExpandedExperienceId(null);
  };

  const addSkillGroup = () => {
    const group: SkillGroupRecord = {
      id: crypto.randomUUID(),
      name: "New category",
      tools: [],
    };
    setState({ ...state, skills: [...state.skills, group] });
  };

  const updateSkillGroup = (
    groupId: string,
    update: (group: SkillGroupRecord) => SkillGroupRecord
  ) => {
    setState((current) =>
      current
        ? {
            ...current,
            skills: current.skills.map((group) => group.id === groupId ? update(group) : group),
          }
        : current
    );
  };

  const removeSkillGroup = (groupId: string) => {
    setState({ ...state, skills: state.skills.filter((group) => group.id !== groupId) });
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    const nextTab = tabs[nextIndex].id;
    activateTab(nextTab);
    document.getElementById(`studio-tab-${nextTab}`)?.focus();
  };

  const activateTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setVisitedTabs((visited) => {
      if (visited.has(tab)) return visited;
      const next = new Set(visited);
      next.add(tab);
      return next;
    });
  };

  const prefetchVisits = () => {
    void import("@/components/studio/VisitsManager")
      .then((module) => module.prefetchVisitsDashboard())
      .catch((error: unknown) => {
        setStatusMsg(error instanceof Error ? error.message : "Could not prefetch visit statistics.");
      });
  };

  const addProject = () => {
    const firstSlug = state.experience[0]?.slug ?? "";
    const newProj: ProjectRecord = {
      id: `proj-${Date.now()}`,
      name: "New Project",
      number: String(state.projects.length + 1).padStart(2, "0"),
      category: "Product / Full Stack",
      experienceSlug: firstSlug,
      title: "Practical solution built for real users.",
      description: "",
      details: "",
      capabilities: ["Core workflow"],
      tech: ["Next.js", "MongoDB"],
      contribution: "Full stack development.",
      preview: "ai",
      screenshots: [],
      previewNote: "Illustrative workspace or uploaded screenshot",
    };
    setState({ ...state, projects: [...state.projects, newProj] });
  };

  const updateProject = (
    projId: string,
    update: (project: ProjectRecord) => ProjectRecord
  ) => {
    setState((current) =>
      current
        ? {
            ...current,
            projects: current.projects.map((project) =>
              project.id === projId ? update(project) : project
            ),
          }
        : current
    );
  };

  const removeProject = (id: string) => {
    setState({
      ...state,
      projects: state.projects.filter((p) => p.id !== id),
    });
  };

  const handleProjectImageUpload = async (
    projId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.currentTarget.files ?? []);
    e.currentTarget.value = "";
    if (!files.length) return;

    setUploading(true);
    setUploadProgress(0);
    try {
      const fileProgress = files.map(() => 0);
      const totalBytes = files.reduce((total, file) => total + file.size, 0);
      const addedScreenshots = await Promise.all(
        files.map(async (file, index) => ({
          id: crypto.randomUUID(),
          fileName: file.name,
          dataUrl: await fileToDataUrl(file, (progress) => {
            fileProgress[index] = (file.size * progress) / 100;
            setUploadProgress(
              totalBytes === 0
                ? 100
                : Math.round((fileProgress.reduce((total, loaded) => total + loaded, 0) / totalBytes) * 100)
            );
          }),
        }))
      );
      updateProject(projId, (project) => ({
        ...project,
        imageUrl: undefined,
        screenshots: [...getProjectScreenshots(project), ...addedScreenshots],
      }));
      setStatusMsg(`${addedScreenshots.length} screenshot${addedScreenshots.length === 1 ? "" : "s"} added. Save to publish.`);
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Could not read uploaded screenshots.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const clearProjectImage = (projId: string) => {
    updateProject(projId, (project) => ({
      ...project,
      imageUrl: undefined,
      screenshots: [],
    }));
  };

  const removeProjectScreenshot = (projId: string, screenshotId: string) => {
    updateProject(projId, (project) => ({
      ...project,
      imageUrl: undefined,
      screenshots: getProjectScreenshots(project).filter((screenshot) => screenshot.id !== screenshotId),
    }));
  };

  const setProjectCover = (projId: string, screenshotId: string) => {
    updateProject(projId, (project) => {
      const screenshots = getProjectScreenshots(project);
      const coverIndex = screenshots.findIndex((screenshot) => screenshot.id === screenshotId);
      if (coverIndex < 0) return project;
      return {
        ...project,
        imageUrl: undefined,
        screenshots: [
          screenshots[coverIndex],
          ...screenshots.slice(0, coverIndex),
          ...screenshots.slice(coverIndex + 1),
        ],
      };
    });
  };

  const handleResumeUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const dataUrl = await fileToDataUrl(file, setUploadProgress);
      const newResume: ResumeRecord = {
        id: `res-${Date.now()}`,
        label: file.name.replace(/\.[^.]+$/, ""),
        fileName: file.name,
        mimeType: file.type || "application/pdf",
        dataUrl,
        active: false,
        uploadedAt: new Date().toISOString(),
      };
      setState((current) =>
        current
          ? {
              ...current,
              resumes: [
                ...current.resumes,
                { ...newResume, active: current.resumes.length === 0 },
              ],
            }
          : current
      );
      setStatusMsg(`${file.name} added. Save to publish.`);
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Could not read uploaded resume.");
    } finally {
      setUploading(false);
      setUploadProgress(null);
    }
  };

  const setActiveResume = (resumeId: string) => {
    setState({
      ...state,
      resumes: state.resumes.map((r) => ({ ...r, active: r.id === resumeId })),
    });
  };

  return (
    <main className="theme-dark min-h-screen bg-bg px-6 py-12 text-fg">
      <div className="mx-auto max-w-5xl space-y-12">
        <div className="-mx-6 sticky top-0 z-30 border-b border-line bg-bg/95 px-6 py-4 backdrop-blur">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
            <div>
              <p className="label text-accent">Portfolio CMS Studio</p>
              <h1 className="headline mt-1 text-2xl">Manage Portfolio</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {activeTab === "projects" && (
                <button
                  type="button"
                  onClick={addProject}
                  className="rounded-full border border-line px-4 py-2.5 text-xs uppercase tracking-widest text-fg2 transition-colors hover:border-accent hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  + Add Project
                </button>
              )}
              {activeTab !== "visits" && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  aria-label="Save all Studio changes"
                  aria-busy={saving}
                  className="rounded-full bg-accent px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-ink disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={loggingOut}
                aria-busy={loggingOut}
                className="rounded-full border border-line px-4 py-2.5 text-xs uppercase tracking-widest text-fg2 disabled:opacity-50"
              >
                {loggingOut ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          </div>
          {statusMsg && (
            <p role="status" aria-live="polite" aria-atomic="true" className="mx-auto mt-2 max-w-5xl text-sm text-accent">
              {statusMsg}
            </p>
          )}
          {uploadProgress !== null && (
            <div className="mx-auto mt-3 max-w-5xl space-y-1">
              <div className="flex justify-between text-xs text-fg2">
                <span>Reading selected file{activeTab === "projects" ? "s" : ""}…</span>
                <span>{uploadProgress}%</span>
              </div>
              <progress
                aria-label="File reading progress"
                value={uploadProgress}
                max={100}
                className="h-1 w-full accent-accent"
              />
            </div>
          )}
          <div
            role="tablist"
            aria-label="Studio sections"
            onKeyDown={handleTabKeyDown}
            className="-mb-4 mt-4 flex gap-2 overflow-x-auto border-b border-line"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`studio-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={visitedTabs.has(tab.id) ? `studio-panel-${tab.id}` : undefined}
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => activateTab(tab.id)}
                onMouseEnter={tab.id === "visits" ? prefetchVisits : undefined}
                onFocus={tab.id === "visits" ? prefetchVisits : undefined}
                className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id ? "border-accent text-fg" : "border-transparent text-fg2 hover:text-fg"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visitedTabs.has("overview") && (
        <div
          role="tabpanel"
          id="studio-panel-overview"
          aria-labelledby="studio-tab-overview"
          tabIndex={0}
          hidden={activeTab !== "overview"}
        >
        <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
          <h2 className="label text-fg2">Hero &amp; Landing Copy</h2>
          <label className="block text-xs text-fg2">
            Hero Headline Lines (one per line)
            <ListTextInput
              value={state.heroHeadlineLines}
              onChange={(heroHeadlineLines) => setState({ ...state, heroHeadlineLines })}
              multiline
              rows={4}
              className="mt-1.5 w-full rounded border border-line bg-bg p-3 text-sm text-fg"
            />
          </label>
          <label className="block text-xs text-fg2">
            Hero Subtext
            <input
              value={state.heroSubtext}
              onChange={(e) => setState({ ...state, heroSubtext: e.target.value })}
              className="mt-1.5 w-full rounded border border-line bg-bg p-2.5 text-sm text-fg"
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs text-fg2">
              Availability
              <input
                value={state.availability}
                onChange={(e) => setState({ ...state, availability: e.target.value })}
                className="mt-1.5 w-full rounded border border-line bg-bg p-2.5 text-sm text-fg"
              />
            </label>
            <label className="block text-xs text-fg2">
              Location
              <input
                value={state.location}
                onChange={(e) => setState({ ...state, location: e.target.value })}
                className="mt-1.5 w-full rounded border border-line bg-bg p-2.5 text-sm text-fg"
              />
            </label>
          </div>
        </section>
        </div>
        )}

        {visitedTabs.has("resumes") && (
        <div
          role="tabpanel"
          id="studio-panel-resumes"
          aria-labelledby="studio-tab-resumes"
          tabIndex={0}
          hidden={activeTab !== "resumes"}
        >
        <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
          <div className="flex items-center justify-between">
            <h2 className="label text-fg2">Resumes (Choose Active Portfolio Resume)</h2>
            <label className="cursor-pointer rounded-full border border-line px-4 py-1.5 text-xs hover:border-accent">
              Upload Resume
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          {state.resumes.length === 0 ? (
            <p className="text-sm text-fg2">No resumes uploaded yet.</p>
          ) : (
            <ul className="space-y-2">
              {state.resumes.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded border border-line bg-bg px-4 py-3 text-sm"
                >
                  <div>
                    <span className="font-medium">{r.label}</span>{" "}
                    <span className="text-xs text-fg2">({r.fileName})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveResume(r.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        r.active
                          ? "bg-accent text-ink"
                          : "border border-line text-fg2 hover:text-fg"
                      }`}
                    >
                      {r.active ? "Active on Portfolio" : "Set Active"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        </div>
        )}

        {visitedTabs.has("experience") && (
        <div
          role="tabpanel"
          id="studio-panel-experience"
          aria-labelledby="studio-tab-experience"
          tabIndex={0}
          hidden={activeTab !== "experience"}
        >
        <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="label text-fg2">Experience Entries</h2>
              <p className="mt-2 text-sm text-fg2">New roles appear first. Drag entries or use the move buttons to change timeline order.</p>
            </div>
            <button
              type="button"
              onClick={addExperience}
              className="rounded-full border border-line px-4 py-1.5 text-xs hover:border-accent"
            >
              + Add Experience
            </button>
          </div>
          <div className="space-y-4">
            {state.experience.map((exp, idx) => (
              <article
                key={exp.id}
                data-experience-id={exp.id}
                className={`space-y-4 rounded border bg-bg p-4 ${
                  dropTargetExperienceId === exp.id ? "border-accent" : "border-line"
                } ${draggedExperienceId === exp.id ? "opacity-50" : ""}`}
              >
                <div
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    aria-label={`Drag ${exp.company} to reorder`}
                    onPointerDown={(event) => handleExperiencePointerDown(exp.id, event)}
                    onPointerMove={handleExperiencePointerMove}
                    onPointerUp={(event) => finishExperiencePointerDrag(event, true)}
                    onPointerCancel={(event) => finishExperiencePointerDrag(event, false)}
                    className="flex touch-none cursor-grab items-center gap-2 active:cursor-grabbing"
                  >
                    <GripVertical aria-hidden size={16} className="text-fg2" />
                    <span className="label text-fg2">Role #{idx + 1} · Drag to reorder</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={expandedExperienceId === exp.id}
                      aria-controls={`experience-fields-${exp.id}`}
                      onClick={() => setExpandedExperienceId(expandedExperienceId === exp.id ? null : exp.id)}
                      className="rounded border border-line px-3 py-2 text-xs text-fg2 hover:text-fg"
                    >
                      {expandedExperienceId === exp.id ? "Hide details" : "Edit details"}
                    </button>
                    <div role="group" aria-label={`Reorder ${exp.company} experience`}>
                      <button
                        type="button"
                        aria-label={`Move ${exp.company} up`}
                        disabled={idx === 0}
                        onClick={() => moveExperience(exp.id, -1)}
                        className="rounded border border-line p-2 text-fg2 hover:text-fg disabled:opacity-40"
                      >
                        <ArrowUp aria-hidden size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${exp.company} down`}
                        disabled={idx === state.experience.length - 1}
                        onClick={() => moveExperience(exp.id, 1)}
                        className="ml-2 rounded border border-line p-2 text-fg2 hover:text-fg disabled:opacity-40"
                      >
                        <ArrowDown aria-hidden size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="px-2 text-xs text-accent hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                {expandedExperienceId === exp.id && (
                <div id={`experience-fields-${exp.id}`} className="grid gap-3 border-t border-line pt-4 md:grid-cols-2">
                  <label className="block text-xs text-fg2">
                    Organization
                    <input
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, company: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Role
                    <input
                      value={exp.role}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, role: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Period
                    <input
                      value={exp.period}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, period: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Organization note
                    <input
                      value={exp.companyNote ?? ""}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, companyNote: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Organization LinkedIn URL
                    <input
                      type="url"
                      value={exp.companyLinkedIn ?? ""}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, companyLinkedIn: e.target.value || undefined }))}
                      placeholder="https://www.linkedin.com/company/..."
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Page slug
                    <input
                      value={exp.slug}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, slug: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2 md:col-span-2">
                    Summary
                    <textarea
                      rows={2}
                      value={exp.summary ?? ""}
                      onChange={(e) => updateExperience(exp.id, (current) => ({ ...current, summary: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Responsibilities (one per line)
                    <ListTextInput
                      value={exp.responsibilities}
                      onChange={(responsibilities) =>
                        updateExperience(exp.id, (current) => ({ ...current, responsibilities }))
                      }
                      multiline
                      rows={4}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Additional points (one per line)
                    <ListTextInput
                      value={exp.notable ?? []}
                      onChange={(notable) =>
                        updateExperience(exp.id, (current) => ({ ...current, notable }))
                      }
                      multiline
                      rows={4}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Skills developed (one per line or comma separated)
                    <ListTextInput
                      value={exp.skillsLearned ?? []}
                      onChange={(skillsLearned) =>
                        updateExperience(exp.id, (current) => ({ ...current, skillsLearned }))
                      }
                      multiline
                      splitOnComma
                      rows={3}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Tools used (one per line or comma separated)
                    <ListTextInput
                      value={exp.tools?.length ? exp.tools : exp.tech}
                      onChange={(tools) =>
                        updateExperience(exp.id, (current) => ({ ...current, tools, tech: tools }))
                      }
                      multiline
                      splitOnComma
                      rows={3}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                </div>
                )}
              </article>
            ))}
          </div>
        </section>
        </div>
        )}

        {visitedTabs.has("projects") && (
        <div
          role="tabpanel"
          id="studio-panel-projects"
          aria-labelledby="studio-tab-projects"
          tabIndex={0}
          hidden={activeTab !== "projects"}
        >
        <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
          <h2 className="label text-fg2">Projects &amp; Screenshots</h2>
          <div className="space-y-4">
            {state.projects.map((proj) => (
              <div key={proj.id} className="space-y-3 rounded border border-line bg-bg p-4">
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={proj.name}
                    onChange={(e) => updateProject(proj.id, (current) => ({ ...current, name: e.target.value }))}
                    className="rounded border border-line bg-bg2 px-3 py-1.5 text-sm font-semibold"
                  />
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer rounded border border-line px-3 py-1 text-xs hover:border-accent">
                      Upload Screenshots
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleProjectImageUpload(proj.id, e)}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    {getProjectScreenshots(proj).length > 0 && (
                      <button
                        type="button"
                        onClick={() => clearProjectImage(proj.id)}
                        className="text-xs text-fg2 hover:text-fg"
                      >
                        Remove All Screenshots
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      className="text-xs text-accent hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <input
                    value={proj.category}
                    onChange={(e) => updateProject(proj.id, (current) => ({ ...current, category: e.target.value }))}
                    placeholder="Category"
                    className="rounded border border-line bg-bg2 px-3 py-2 text-sm"
                  />
                  <input
                    value={proj.contribution}
                    onChange={(e) => updateProject(proj.id, (current) => ({ ...current, contribution: e.target.value }))}
                    placeholder="Your contribution"
                    className="rounded border border-line bg-bg2 px-3 py-2 text-sm"
                  />
                  <input
                    value={proj.title}
                    onChange={(e) => updateProject(proj.id, (current) => ({ ...current, title: e.target.value }))}
                    placeholder="Project headline"
                    className="rounded border border-line bg-bg2 px-3 py-2 text-sm md:col-span-2"
                  />
                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => updateProject(proj.id, (current) => ({ ...current, description: e.target.value }))}
                    placeholder="Short description shown on the portfolio"
                    className="rounded border border-line bg-bg2 p-2.5 text-sm md:col-span-2"
                  />
                  <textarea
                    rows={5}
                    value={proj.details ?? ""}
                    onChange={(e) => updateProject(proj.id, (current) => ({ ...current, details: e.target.value }))}
                    placeholder="Long-form case study details"
                    className="rounded border border-line bg-bg2 p-2.5 text-sm md:col-span-2"
                  />
                  <label className="block text-xs text-fg2">
                    Project features (one per line)
                    <ListTextInput
                      value={proj.capabilities}
                      onChange={(capabilities) =>
                        updateProject(proj.id, (current) => ({ ...current, capabilities }))
                      }
                      multiline
                      rows={4}
                      placeholder="Add each feature on a new line"
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                  <div className="space-y-3">
                    <label className="block text-xs text-fg2">
                      Technologies (comma or line separated)
                      <ListTextInput
                        value={proj.tech}
                        onChange={(tech) => updateProject(proj.id, (current) => ({ ...current, tech }))}
                        multiline
                        splitOnComma
                        rows={3}
                        placeholder="React, TypeScript, MongoDB"
                        className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                      />
                    </label>
                    <input
                      value={proj.href ?? ""}
                      onChange={(e) => updateProject(proj.id, (current) => ({ ...current, href: e.target.value || undefined }))}
                      placeholder="Live project URL (optional)"
                      className="w-full rounded border border-line bg-bg2 px-3 py-2 text-sm"
                    />
                    <select
                      value={proj.experienceSlug ?? ""}
                      onChange={(e) => updateProject(proj.id, (current) => ({ ...current, experienceSlug: e.target.value || undefined }))}
                      className="w-full rounded border border-line bg-bg2 px-3 py-2 text-sm"
                    >
                      <option value="">Not linked to an experience entry</option>
                      {state.experience.map((experience) => (
                        <option key={experience.id} value={experience.slug}>{experience.company} — {experience.role}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {getProjectScreenshots(proj).length > 0 && (
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {getProjectScreenshots(proj).map((screenshot, screenshotIndex) => (
                      <li key={screenshot.id} className="space-y-2 rounded border border-line p-2">
                        <img src={screenshot.dataUrl} alt={`${proj.name} screenshot ${screenshotIndex + 1}`} className="h-36 w-full rounded object-cover" />
                        <p className="truncate text-xs text-fg2">{screenshot.fileName}</p>
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => setProjectCover(proj.id, screenshot.id)}
                            disabled={screenshotIndex === 0}
                            className="text-xs text-fg2 hover:text-fg disabled:text-accent"
                          >
                            {screenshotIndex === 0 ? "Portfolio cover" : "Set as cover"}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProjectScreenshot(proj.id, screenshot.id)}
                            className="text-xs text-accent hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
        </div>
        )}

        {visitedTabs.has("skills") && (
        <div
          role="tabpanel"
          id="studio-panel-skills"
          aria-labelledby="studio-tab-skills"
          tabIndex={0}
          hidden={activeTab !== "skills"}
        >
          <section className="space-y-4 rounded-xl border border-line bg-bg2 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="label text-fg2">Skills &amp; tools</h2>
                <p className="mt-2 text-sm text-fg2">Manage the categories and skills shown in the portfolio.</p>
              </div>
              <button
                type="button"
                onClick={addSkillGroup}
                className="shrink-0 rounded-full border border-line px-4 py-1.5 text-xs hover:border-accent"
              >
                + Add category
              </button>
            </div>
            <div className="space-y-4">
              {state.skills.map((group) => (
                <div key={group.id} className="grid gap-3 rounded border border-line bg-bg p-4 md:grid-cols-[1fr_2fr_auto]">
                  <label className="block text-xs text-fg2">
                    Category
                    <input
                      value={group.name}
                      onChange={(e) => updateSkillGroup(group.id, (current) => ({ ...current, name: e.target.value }))}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 px-3 py-2 text-sm text-fg"
                    />
                  </label>
                  <label className="block text-xs text-fg2">
                    Skills and tools (one per line or comma separated)
                    <ListTextInput
                      value={group.tools}
                      onChange={(tools) =>
                        updateSkillGroup(group.id, (current) => ({ ...current, tools }))
                      }
                      multiline
                      splitOnComma
                      rows={3}
                      className="mt-1.5 w-full rounded border border-line bg-bg2 p-2.5 text-sm text-fg"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeSkillGroup(group.id)}
                    className="self-end pb-2 text-xs text-accent hover:underline"
                  >
                    Remove category
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
        )}

        <div
          role="tabpanel"
          id="studio-panel-visits"
          aria-labelledby="studio-tab-visits"
          tabIndex={0}
          hidden={activeTab !== "visits"}
        >
          {visitedTabs.has("visits") && <VisitsManager />}
        </div>
      </div>
    </main>
  );
}
