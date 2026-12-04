const issue = "https://github.com/lukebest/lukebest.github.io/issues/new";

export function issueHref(title: string, body: string): string {
  const params = new URLSearchParams({ title, body });
  return `${issue}?${params.toString()}`;
}

export const memoryFiles = [
  { file: "SCHEMA.md", role: "rules" },
  { file: "tech_stack.md", role: "stub" },
  { file: "projects.md", role: "stub" },
  { file: "voice.md", role: "stub" },
  { file: "views.md", role: "stub" },
  { file: "recent_memory.md", role: "draft" },
  { file: "public_x_memory.md", role: "draft" },
] as const;

export const wikiSource = "https://github.com/lukebest/AI_infra_LLM_wiki";
export const profile = "https://github.com/lukebest";
