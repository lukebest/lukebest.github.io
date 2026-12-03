import rawSnapshot from "../../public/issues.json";

export type IssueRecord = {
  number: number;
  title: string;
  state: "open" | "closed";
  created_at: string;
  html_url: string;
  excerpt: string;
  labels: string[];
};

export type IssueSnapshot = {
  schema: 1;
  kind: "github-issues";
  source: string;
  repository: string;
  fetched_at: string;
  issues: IssueRecord[];
};

const ISSUE_SOURCE =
  "https://api.github.com/repos/lukebest/lukebest.github.io/issues?state=all&per_page=30&sort=created&direction=desc";

export const issueSnapshot = rawSnapshot as IssueSnapshot;

function clip(text: string, max: number): string {
  const value = text.replace(/\s+/g, " ").trim();
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}

function excerpt(body: unknown): string {
  const text = clip(String(body ?? "").replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]"), 140);
  if (!text || text === "[redacted]" || /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) return "";
  return text;
}

function titleOf(value: unknown): string {
  const text = clip(String(value ?? "").replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[redacted]"), 120);
  if (!text || text === "[redacted]" || /shenzhen|深圳|\bLiu\b|刘/i.test(text)) return "[title omitted]";
  return text;
}

/** Same issue rules as scripts/public-signals.mjs, for the optional browser refresh. */
export function normalizeLiveIssues(
  raw: unknown,
  meta: { fetchedAt: string; repository: string; source: string },
): IssueSnapshot {
  const list = Array.isArray(raw) ? raw : [];
  const issues = list
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .filter((item) => !item.pull_request && Number.isFinite(item.number))
    .filter((item) => typeof item.html_url === "string" && item.html_url.startsWith("https://github.com/") && !item.html_url.includes("/pull/"))
    .map((item) => ({
      number: item.number as number,
      title: titleOf(item.title),
      state: item.state === "closed" ? ("closed" as const) : ("open" as const),
      created_at: typeof item.created_at === "string" ? item.created_at : "",
      html_url: item.html_url as string,
      excerpt: excerpt(item.body),
      labels: (Array.isArray(item.labels) ? item.labels : [])
        .map((label) => (typeof label === "string" ? label : (label as { name?: unknown })?.name))
        .filter((label): label is string => typeof label === "string" && label.length > 0)
        .slice(0, 6),
    }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.number - a.number)
    .slice(0, 3);
  return {
    schema: 1,
    kind: "github-issues",
    source: meta.source,
    repository: meta.repository,
    fetched_at: meta.fetchedAt,
    issues,
  };
}

export async function refreshIssueLog(
  current: IssueSnapshot,
  fetcher: typeof fetch = fetch,
): Promise<IssueSnapshot> {
  try {
    const response = await fetcher(ISSUE_SOURCE, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return current;
    const next = normalizeLiveIssues(await response.json(), {
      fetchedAt: new Date().toISOString(),
      repository: "lukebest/lukebest.github.io",
      source: ISSUE_SOURCE,
    });
    return Array.isArray(next.issues) ? next : current;
  } catch {
    return current;
  }
}
