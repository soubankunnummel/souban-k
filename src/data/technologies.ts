export interface ToolCategory { name: string; tools: string[]; }

export const toolkit: ToolCategory[] = [
  { name: "Frontend", tools: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Material UI"] },
  { name: "Backend", tools: ["Node.js", "Express", "NestJS", "GraphQL"] },
  { name: "Data", tools: ["MongoDB", "PostgreSQL", "MySQL", "Convex"] },
  { name: "AI", tools: ["OpenAI", "Anthropic", "Gemini", "MCP"] },
  { name: "Infrastructure", tools: ["Docker", "AWS", "Linux", "Nginx"] },
  { name: "Automation", tools: ["n8n", "API integrations"] },
];
