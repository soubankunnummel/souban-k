export interface Capability { name: string; text: string; }
export interface CapabilityGroup { id: string; title: string; items: Capability[]; }

export const capabilityGroups: CapabilityGroup[] = [
  {
    id: "full-stack",
    title: "Full-stack engineering",
    items: [
      { name: "Frontend Engineering", text: "React, Next.js and TypeScript interfaces." },
      { name: "Backend Engineering", text: "Node.js, Express and NestJS services." },
      { name: "API Architecture", text: "REST and GraphQL contracts that hold up." },
      { name: "Database Design", text: "MongoDB, PostgreSQL, MySQL and Convex." },
      { name: "Application Development", text: "Complete products, first screen to release." },
      { name: "Cloud Deployment", text: "Docker, AWS, Linux, Nginx and VPS." },
    ],
  },
  {
    id: "ai",
    title: "AI & intelligent systems",
    items: [
      { name: "AI Integrations", text: "OpenAI, Anthropic and Gemini in real apps." },
      { name: "LLM Applications", text: "Assistants built on language models." },
      { name: "Vector Search", text: "Semantic search across application data." },
      { name: "MCP Integrations", text: "Connect models to the tools they need." },
      { name: "AI Agents", text: "Agentic workflows with tool use." },
      { name: "Workflow Automation", text: "n8n and API automation for repeat work." },
    ],
  },
];
