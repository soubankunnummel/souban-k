export type PreviewKey = "lean" | "ai" | "sign" | "voice" | "odoo";

export interface Project {
  id: string;
  name: string;
  number: string;
  category: string;
  title: string;
  description: string;
  capabilities: string[];
  tech: string[];
  contribution: string;
  preview: PreviewKey;
  theme: "light" | "dark";
  href?: string;
  previewNote: string;
}

export const projects: Project[] = [
  {
    id: "space-lean",
    name: "Space Lean",
    number: "01",
    category: "BIM technology / construction software",
    title: "Turning building models into structured construction plans.",
    description:
      "A BIM-focused platform that processes IFC building models and generates structured construction schedules to support construction planning workflows.",
    capabilities: [
      "IFC file upload and processing",
      "Automated construction schedule generation",
      "BIM visualization",
      "Quantity calculations for volume, area and length",
      "Schedule-to-tender workflows",
      "MCP integrations",
    ],
    tech: ["IFC", "BIM", "MCP"],
    contribution: "Lead Developer for spacelean.ai at Space AI.",
    preview: "lean",
    theme: "light",
    href: "https://spacelean.ai",
    previewNote: "Illustrative workspace, not a product screenshot",
  },
  {
    id: "space-ai",
    name: "Space AI",
    number: "02",
    category: "AI productivity / document intelligence",
    title: "Making document workflows more intelligent.",
    description:
      "An AI-powered productivity platform designed to simplify document management, intelligent search, collaboration, and scheduling.",
    capabilities: [
      "PDF annotations and comments",
      "AI-powered document comparison",
      "Metadata processing",
      "Application-wide global search",
      "Voice-assisted search",
      "Natural-language scheduling",
      "MCP assistant",
      "n8n automation",
      "Stripe integration",
    ],
    tech: ["MCP", "n8n", "Stripe", "AI comparison"],
    contribution: "Team Lead for core product modules at Space AI.",
    preview: "ai",
    theme: "light",
    previewNote: "Illustrative workspace, not a product screenshot",
  },
  {
    id: "space-sign",
    name: "Space Sign",
    number: "03",
    category: "Document management / digital signing",
    title: "Bringing document collaboration and signing together.",
    description:
      "A document signing platform designed to streamline document preparation, review, annotation, and signing workflows.",
    capabilities: [
      "Document uploads",
      "PDF annotations",
      "Commenting",
      "Signing workflows",
      "Mobile API integrations",
      "Document collaboration",
    ],
    tech: ["PDF annotations", "Mobile APIs"],
    contribution: "Full stack development at Space AI.",
    preview: "sign",
    theme: "light",
    previewNote: "Illustrative interface, not a product screenshot",
  },
  {
    id: "global-voice-search",
    name: "Voice Search",
    number: "04",
    category: "AI / voice / search",
    title: "Making information discovery more natural.",
    description:
      "A voice-assisted global search experience that enables users to discover relevant application information using natural language.",
    capabilities: [
      "Voice input",
      "Semantic search",
      "Vector database integration",
      "Relevant result retrieval",
      "Highlighted search results",
      "Application-wide discovery",
    ],
    tech: ["Voice input", "Semantic search", "Vector database"],
    contribution: "Full stack development at Space AI.",
    preview: "voice",
    theme: "light",
    previewNote: "Illustrative interface, not a product screenshot",
  },
  {
    id: "odoo-fmcg",
    name: "Odoo / FMCG",
    number: "05",
    category: "Enterprise software / ERP engineering",
    title: "Extending enterprise workflows through custom engineering.",
    description:
      "Working with Odoo-based enterprise workflows in the FMCG domain, focusing on business-specific customizations and operational processes.",
    // VERIFY before publishing: keep only the areas you personally implemented.
    capabilities: [
      "Wholesale sales workflow",
      "Customer credit validation",
      "Stock and inventory operations",
      "Returns workflow",
      "Custom reporting",
      "Business-specific validations",
    ],
    tech: ["Odoo", "ERP customisation"],
    contribution: "Odoo Developer at Trust Holding.",
    preview: "odoo",
    theme: "light",
    previewNote: "Illustrative interface, not company software",
  },
];
