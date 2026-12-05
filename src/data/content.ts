const issue = "https://github.com/lukebest/lukebest.github.io/issues/new";

export function issueHref(title: string, body: string): string {
  const params = new URLSearchParams({ title, body });
  return `${issue}?${params.toString()}`;
}

export const wikiSource = "https://github.com/lukebest/AI_infra_LLM_wiki";
export const profile = "https://github.com/lukebest";
