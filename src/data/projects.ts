export type PreviewKey = "lean" | "ai" | "sign" | "voice" | "odoo";

export interface Project {
  id: string;
  name: string;
  number: string;
  category: string;
  title: string;
  description: string;
  details?: string;
  capabilities: string[];
  tech: string[];
  contribution: string;
  preview: PreviewKey;
  theme: "light" | "dark";
  href?: string;
  imageUrl?: string;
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
  {
    id: "space-sustainability",
    name: "Sustainability",
    number: "06",
    category: "BIM sustainability / construction analysis",
    title: "Analyzing construction sustainability through BIM.",
    description:
      "A sustainability analysis module that uses uploaded IFC building models to help users explore environmental factors across building components and construction activities.",
    details:
      "Developed a sustainability analysis module that utilizes uploaded IFC building models to generate construction-related sustainability insights. Integrated BIM model data to analyze building components and support the evaluation of environmental and sustainability-related factors throughout the construction process. The module helps users understand sustainability considerations associated with different building elements and construction activities. Also integrated an AI-powered chat assistant, allowing users to ask questions and explore sustainability information using natural language.",
    capabilities: [
      "IFC model-based sustainability analysis",
      "Environmental insights across building components",
      "Construction activity sustainability review",
      "AI-powered natural-language assistant",
    ],
    tech: ["IFC", "BIM", "Sustainability analysis", "AI assistant"],
    contribution: "Full stack development at Space AI.",
    preview: "ai",
    theme: "light",
    imageUrl: "/projects/sustainability.png",
    previewNote: "Space AI sustainability analysis interface",
  },
  {
    id: "space-boq",
    name: "BOQ Generator",
    number: "07",
    category: "BIM quantity takeoff / construction estimation",
    title: "Generating structured quantities from IFC models.",
    description:
      "A BIM-integrated Bill of Quantities module that extracts construction quantities from IFC models and organizes them into structured breakdowns.",
    details:
      "Developed a BIM-integrated Bill of Quantities (BOQ) generation module that extracts construction-related quantity information from uploaded IFC building models. The module integrates with Space Lean to utilize existing BIM data and generate structured quantity breakdowns for different construction elements and activities. It helps users organize and review construction quantities directly from the building model, reducing the need for manual quantity extraction. Integrated an AI-powered chat assistant to help users interact with BOQ data and retrieve relevant construction information through natural language queries.",
    capabilities: [
      "IFC model quantity extraction",
      "Integration with Space Lean BIM data",
      "Structured construction quantity breakdowns",
      "AI-powered natural-language assistant",
    ],
    tech: ["IFC", "BIM", "Quantity takeoff", "AI assistant"],
    contribution: "Full stack development at Space AI.",
    preview: "ai",
    theme: "light",
    imageUrl: "/projects/boq.png",
    previewNote: "Space AI BOQ generation interface",
  },
  {
    id: "space-specifications",
    name: "Specifications",
    number: "08",
    category: "BIM specification / construction documentation",
    title: "Connecting technical specifications to BIM elements.",
    description:
      "A BIM-integrated construction specification module that organizes technical work categories and links component specifications to the 3D model.",
    details:
      "Developed a construction specification generation module that uses uploaded IFC building models to generate structured technical specifications for different construction works. The module organizes specifications by construction categories, such as concrete works, and provides detailed information about individual building components, including foundations and walls with their respective dimensions and properties. Implemented BIM element linking, allowing users to select an associated element within a specification and open the corresponding component directly in the 3D BIM viewer in a new tab. Integrated an AI-powered chat assistant to help users explore specifications and retrieve relevant construction details through natural language interactions.",
    capabilities: [
      "IFC model-based construction specifications",
      "Construction work and trade categorization",
      "Component dimensions and property details",
      "Direct BIM element linking to the 3D viewer",
      "AI-powered natural-language assistant",
    ],
    tech: ["IFC", "BIM", "Construction specifications", "AI assistant"],
    contribution: "Full stack development at Space AI.",
    preview: "ai",
    theme: "light",
    imageUrl: "/projects/specifications.png",
    previewNote: "Space AI construction specifications interface",
  },
];
