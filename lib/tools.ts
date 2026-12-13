import { catalogueTools } from "./catalogue";

export type ToolCategory =
  | "image"
  | "audio"
  | "video"
  | "files"
  | "text"
  | "developer"
  | "security"
  | "color"
  | "calculator"
  | "pdf"
  | "social"
  | "print"
  | "typography"
  | "nerd";

export type Tool = {
  slug: string;
  name: string;
  seoTitle: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  /** Extra kinds this tool also answers to, such as a converter for images and audio. */
  also?: ToolCategory[];
  keywords: string[];
  faq: { q: string; a: string }[];
};

export const categories: { id: ToolCategory; label: string }[] = [
  { id: "image", label: "images" },
  { id: "audio", label: "audio" },
  { id: "video", label: "video" },
  { id: "files", label: "files" },
  { id: "text", label: "text" },
  { id: "developer", label: "developer" },
  { id: "security", label: "security" },
  { id: "color", label: "colour" },
  { id: "calculator", label: "calculators" },
  { id: "pdf", label: "pdf" },
  { id: "social", label: "social" },
  { id: "print", label: "print" },
  { id: "typography", label: "typography" },
  { id: "nerd", label: "nerd" },
];

export const tools: Tool[] = catalogueTools;

export type ToolSummary = Pick<Tool, "slug" | "name" | "tagline" | "category">;

export function inCategory(tool: Tool, kind: ToolCategory): boolean {
  return tool.category === kind || (tool.also?.includes(kind) ?? false);
}

/** How many tools each kind holds. A tool with more than one kind counts in each. */
export const categoryCounts: Map<ToolCategory, number> = new Map(
  categories.map((item) => [item.id, tools.filter((tool) => inCategory(tool, item.id)).length]),
);

export const toolSummaries: ToolSummary[] = tools.map(({ slug, name, tagline, category }) => ({
  slug,
  name,
  tagline,
  category,
}));

export function getTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}
