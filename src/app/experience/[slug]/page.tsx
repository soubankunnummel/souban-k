import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPortfolioState } from "@/lib/portfolio-actions";
import TechTag from "@/components/ui/TechTag";
import WavyLine from "@/components/ui/WavyLine";
import ProjectMedia from "@/components/projects/ProjectMedia";

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const state = await getPortfolioState({ includeProjectMedia: false });
  const item = state.experience.find((e) => e.slug === slug);

  if (!item) {
    notFound();
  }

  const relatedProjects = state.projects.filter(
    (p) => p.experienceSlug === item.slug || p.id === item.slug
  );

  return (
    <div className="theme-light relative min-h-screen bg-bg text-fg">
      {/* Straight vertical orange line fixed along the right edge of experience/project detail pages */}
      <div
        aria-hidden
        className="pointer-events-none fixed bottom-0 right-4 top-0 z-40 w-[2px] bg-[#FF452E] md:right-7"
      />

      <main className="page relative z-10 py-14 pr-10 md:py-20 md:pr-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#experience"
            className="label inline-flex items-center gap-2 text-fg2 transition-colors hover:text-accent"
          >
            <ArrowLeft size={14} aria-hidden /> Back to portfolio
          </Link>
          <span className="label text-fg2">{item.period}</span>
        </div>

        <header className="mt-10 space-y-5">
          <p className="label text-accent">
            {item.companyLinkedIn && /^https?:\/\//i.test(item.companyLinkedIn) ? (
              <a href={item.companyLinkedIn} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {item.company}
              </a>
            ) : item.company}
            {item.companyNote ? ` · ${item.companyNote}` : ""}
          </p>
          <h1 className="display text-[11vw] md:text-[6.2vw]">{item.role}</h1>
          {item.summary && (
            <p className="max-w-3xl text-lg leading-relaxed text-fg2">{item.summary}</p>
          )}
          <WavyLine className="h-3 w-full text-accent pt-2" />
        </header>

        <section className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h2 className="label text-fg2">Key Responsibilities</h2>
              <ul className="mt-4 space-y-3">
                {(item.responsibilities ?? []).map((r, idx) => (
                  <li key={idx} className="flex gap-3 text-fg2 leading-relaxed">
                    <span className="mono text-accent">0{idx + 1}</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {Array.isArray(item.notable) && item.notable.length > 0 && (
              <div className="rounded-xl border border-fg/15 bg-bg2/60 p-6">
                <h2 className="label text-fg2">Notable Work &amp; Impact</h2>
                <ul className="mono mt-3 space-y-2 text-sm">
                  {item.notable.map((n, idx) => (
                    <li key={idx}>• {n}</li>
                  ))}
                </ul>
              </div>
            )}
            {Array.isArray(item.skillsLearned) && item.skillsLearned.length > 0 && (
              <div>
                <h2 className="label text-fg2">Skills developed</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {item.skillsLearned.map((skill) => (
                    <li key={skill}><TechTag>{skill}</TechTag></li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-fg/15 p-6">
              <h2 className="label text-fg2">Tools Used</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {(item.tools?.length ? item.tools : item.tech ?? []).map((t) => (
                  <li key={t}>
                    <TechTag>{t}</TechTag>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        <section className="mt-20 space-y-10">
          <div className="space-y-3">
            <h2 className="headline text-3xl md:text-4xl">Projects &amp; Deliverables</h2>
            <WavyLine className="h-3 w-full max-w-md text-fg/30" />
          </div>

          {relatedProjects.length === 0 ? (
            <p className="text-fg2">
              No projects are assigned to this role yet. You can add or link projects in{" "}
              <Link href="/studio" className="underline hover:text-accent">
                Studio
              </Link>
              .
            </p>
          ) : (
            <div className="grid gap-10 md:grid-cols-2">
              {relatedProjects.map((proj) => (
                <article
                  key={proj.id}
                  className="flex flex-col justify-between rounded-xl border border-fg/15 bg-bg2/40 p-6"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="label text-fg2">
                        {proj.number} / {proj.category}
                      </span>
                      {proj.href && (
                        <a
                          href={proj.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="label inline-flex items-center gap-1 text-accent hover:underline"
                        >
                          Live <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>

                    <ProjectMedia
                      name={proj.name}
                      preview={proj.preview}
                      imageUrl={proj.screenshots?.[0]?.dataUrl ?? proj.imageUrl}
                    />

                    <div>
                      <Link href={`/projects/${encodeURIComponent(proj.id)}`} className="group/project">
                        <h3 className="headline text-2xl transition-colors group-hover/project:text-accent">{proj.name}</h3>
                      </Link>
                      <p className="mt-1 text-sm font-medium text-fg">{proj.title}</p>
                      <p className="mt-3 text-sm leading-relaxed text-fg2">
                        {proj.description}
                      </p>
                    </div>

                    {(proj.capabilities ?? []).length > 0 && (
                      <ul className="space-y-1.5 text-sm text-fg2">
                        {proj.capabilities.map((cap, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <ul className="mt-6 flex flex-wrap gap-2 border-t border-fg/10 pt-4">
                    {(proj.tech ?? []).map((t) => (
                      <li key={t}>
                        <TechTag>{t}</TechTag>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
