import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import ProjectMedia from "@/components/projects/ProjectMedia";
import TechTag from "@/components/ui/TechTag";
import WavyLine from "@/components/ui/WavyLine";
import { getPortfolioState } from "@/lib/portfolio-actions";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const state = await getPortfolioState({ includeProjectMedia: false });
  const project = state.projects.find((item) => item.id === slug);

  if (!project) notFound();

  const screenshots = project.screenshots?.length
    ? project.screenshots
    : project.imageUrl
      ? [{ id: `legacy-${project.id}`, fileName: `${project.name} project visual`, dataUrl: project.imageUrl }]
      : [];

  return (
    <div className="theme-light relative min-h-screen bg-bg text-fg">
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-0 right-4 top-0 z-40 w-[2px] bg-[#FF452E] md:right-7"
      />

      <main className="page relative z-10 py-14 pr-10 md:py-20 md:pr-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#work"
            className="label inline-flex items-center gap-2 text-fg2 transition-colors hover:text-accent"
          >
            <ArrowLeft size={14} aria-hidden /> Back to portfolio
          </Link>
          <span className="label text-fg2">{project.number} / {project.category}</span>
        </div>

        <header className="mt-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="label text-accent">{project.contribution}</p>
            {project.href && (
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="label inline-flex items-center gap-2 text-accent hover:underline"
              >
                Visit project <ArrowUpRight size={14} aria-hidden />
              </a>
            )}
          </div>
          <h1 className="display text-[15vw] md:text-[8vw]">{project.name}</h1>
          <p className="headline max-w-4xl text-2xl md:text-4xl">{project.title}</p>
          <p className="max-w-3xl text-lg leading-relaxed text-fg2">{project.description}</p>
          <WavyLine className="h-3 w-full text-accent pt-2" />
        </header>

        <section className="mt-12 space-y-6">
          <h2 className="label text-fg2">Project screenshots</h2>
          {screenshots.length ? (
            <div className="grid gap-6 md:grid-cols-2">
              {screenshots.map((screenshot) => (
                <figure key={screenshot.id} className="overflow-hidden rounded-[3px] border border-fg/15 bg-bg2">
                  <img
                    src={screenshot.dataUrl}
                    alt={`${project.name} — ${screenshot.fileName}`}
                    loading="lazy"
                    decoding="async"
                    className={`max-h-[560px] w-full ${screenshot.dataUrl.startsWith("/projects/") ? "object-contain" : "object-cover"}`}
                  />
                </figure>
              ))}
            </div>
          ) : (
            <div className="max-w-4xl">
              <ProjectMedia name={project.name} preview={project.preview} />
            </div>
          )}
        </section>

        <section className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            {project.details && (
              <div>
                <h2 className="label text-fg2">Project details</h2>
                <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-fg2">
                  {project.details}
                </p>
              </div>
            )}
            {project.capabilities.length > 0 && (
              <div>
                <h2 className="label text-fg2">What it does</h2>
                <ul className="mt-4 space-y-3">
                  {project.capabilities.map((capability) => (
                    <li key={capability} className="flex gap-3 leading-relaxed text-fg2">
                      <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-accent" />
                      {capability}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-fg/15 p-6">
              <h2 className="label text-fg2">Technology</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.tech.map((technology) => (
                  <li key={technology}>
                    <TechTag>{technology}</TechTag>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
