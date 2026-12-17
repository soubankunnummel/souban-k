export interface Experience {
  company: string;
  companyNote: string;
  role: string;
  period: string;
  responsibilities: string[];
  tech: string[];
  notable?: string[];
}

// Source of truth: Muhammed's resume. Add or edit entries here only with verified facts.
export const experience: Experience[] = [
  {
    company: "Trust Holding",
    companyNote: "UAE FMCG group",
    role: "Odoo Developer",
    period: "Jul 2026 – Dec 2026",
    responsibilities: [
      "Developing and customising Odoo for FMCG business workflows.",
      "Moved from a JavaScript / MERN full stack background into enterprise ERP engineering.",
    ],
    tech: ["Odoo", "ERP customisation"],
  },
  {
    company: "Space AI",
    companyNote: "AEC product company",
    role: "Full Stack Developer",
    period: "Jun 2025 – Jun 2026",
    responsibilities: [
      "Team Lead for the core product modules.",
      "Lead Developer for spacelean.ai.",
      "Built full stack features across web interfaces, backend APIs and AI integrations.",
    ],
    tech: ["React", "Next.js", "TypeScript", "Node.js", "MCP", "n8n"],
    notable: [
      "Space Lean — IFC processing and construction scheduling",
      "Space AI — document intelligence and global search",
      "Space Sign — document review and signing",
    ],
  },
];
