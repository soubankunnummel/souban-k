import ProjectShowcase from "@/components/projects/ProjectShowcase";
import type { ProjectRecord } from "@/lib/models/PortfolioState";

export default function Projects({ projects }: { projects: ProjectRecord[] }) {
  return (
    <div id="work">
      {projects.map((p, i) => (
        <ProjectShowcase key={p.id} project={p} index={i} prevId={projects[i - 1]?.id} nextId={projects[i + 1]?.id} />
      ))}
    </div>
  );
}
