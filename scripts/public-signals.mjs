/**
 * Turn official GitHub API payloads into factual public-activity records.
 * Profile fields, mail, and private repos are dropped. Missing counts stay null.
 */

import { xSummary } from "./x-status.mjs";

export const ACTOR = "lukebest";
export const WORKFLOW_ASSERTION = "workflow:sync-public-activity";

const EVENT_CAP = 100;
const MEMORY_EVENT_CAP = 12;
const MEMORY_REPO_CAP = 8;
const MEMORY_STAR_CAP = 8;

const SOURCES = [
  "https://api.github.com/users/lukebest/events/public",
  "https://api.github.com/users/lukebest/repos?type=owner&sort=pushed&per_page=100",
  "https://api.github.com/users/lukebest/starred?per_page=10&sort=created",
];

function emailPattern() {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
}

function hasEmail(text) {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
}

function hasProfileToken(text) {
  return /shenzhen|深圳|\bLiu\b|刘/i.test(text);
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function clip(text, max) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

function safePhrase(text, max) {
  const cleaned = clip(String(text ?? "").replace(emailPattern(), "[redacted]"), max);
  if (!cleaned || cleaned === "[redacted]") return null;
  if (hasEmail(cleaned) || hasProfileToken(cleaned)) return null;
  return cleaned;
}

function repoWeb(name) {
  return name ? `https://github.com/${name}` : null;
}

export function unavailableActivity(fetchedAt, reason) {
  return {
    schema: 1,
    ok: false,
    reason: String(reason || "unavailable"),
    actor: ACTOR,
    fetched_at: fetchedAt,
    sources: SOURCES,
    window_event_count: 0,
    events_retained: 0,
    public_repo_count: null,
    repo_list_complete: false,
    public_star_sum: null,
    events: [],
    repos: [],
    stars_given: { state: "unavailable", items: [] },
    languages: {},
  };
}

function normalizeRepos(repos) {
  const list = Array.isArray(repos) ? repos : [];
  return list
    .filter((repo) => repo && repo.private !== true && typeof repo.full_name === "string")
    .map((repo) => ({
      full_name: repo.full_name,
      pushed_at: typeof repo.pushed_at === "string" ? repo.pushed_at : null,
      stargazers_count: Number.isFinite(repo.stargazers_count) ? repo.stargazers_count : null,
      language: typeof repo.language === "string" && repo.language ? repo.language : null,
      html_url: typeof repo.html_url === "string" ? repo.html_url : repoWeb(repo.full_name),
    }))
    .sort((a, b) => String(b.pushed_at).localeCompare(String(a.pushed_at)));
}

function normalizeLanguages(languages, repos) {
  const allowed = new Set(repos.map((repo) => repo.full_name));
  const out = {};
  if (!languages || typeof languages !== "object") return out;
  for (const [name, bytes] of Object.entries(languages)) {
    if (!allowed.has(name) || !bytes || typeof bytes !== "object") continue;
    const clean = {};
    for (const [lang, count] of Object.entries(bytes)) {
      if (typeof lang === "string" && Number.isFinite(count) && count >= 0) clean[lang] = count;
    }
    if (Object.keys(clean).length > 0) out[name] = clean;
  }
  return out;
}

function normalizeStars(stars) {
  if (!Array.isArray(stars)) return { state: "unavailable", items: [] };
  const items = stars
    .map((entry) => {
      const name = entry?.repo?.full_name;
      if (typeof name !== "string" || !name) return null;
      return {
        at: typeof entry.starred_at === "string" ? entry.starred_at : null,
        repo: name,
        url: typeof entry.repo.html_url === "string" ? entry.repo.html_url : repoWeb(name),
      };
    })
    .filter(Boolean)
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, MEMORY_STAR_CAP);
  return { state: items.length ? "ok" : "empty", items };
}

function compareRecord(compares, repo, head) {
  if (!head || !compares || typeof compares !== "object") return null;
  const record = compares[`${repo}@${head}`];
  if (!record || typeof record !== "object") return null;
  return record;
}

function normalizeEvents(events, compares) {
  const list = Array.isArray(events) ? events : [];
  const accepted = [];
  for (const event of list) {
    if (!event || event.public === false) continue;
    const repo = event.repo?.name;
    if (typeof repo !== "string" || !repo) continue;
    const at = typeof event.created_at === "string" ? event.created_at : null;
    if (!at) continue;
    const payload = event.payload && typeof event.payload === "object" ? event.payload : {};
    const base = { id: String(event.id ?? `${event.type}-${at}`), repo, at };
    let next = null;
    if (event.type === "PushEvent") {
      const head = typeof payload.head === "string" ? payload.head : null;
      const compare = compareRecord(compares, repo, head);
      const knownCount = compare && Number.isFinite(compare.total_commits);
      const subjects = [];
      if (compare && Array.isArray(compare.subjects)) {
        for (const subject of compare.subjects) {
          const safe = safePhrase(subject, 80);
          if (safe) subjects.push(safe);
        }
      }
      next = {
        ...base,
        kind: "push",
        ref: typeof payload.ref === "string" ? payload.ref : null,
        head,
        before: typeof payload.before === "string" ? payload.before : null,
        commit_count: knownCount ? compare.total_commits : null,
        commit_count_state: knownCount ? "known" : "unavailable",
        subjects: subjects.slice(0, 3),
        url: head ? `${repoWeb(repo)}/commit/${head}` : repoWeb(repo),
      };
    } else if (event.type === "WatchEvent") {
      next = {
        ...base,
        kind: "star",
        action: typeof payload.action === "string" ? payload.action : null,
        url: repoWeb(repo),
      };
    } else if (event.type === "PullRequestEvent") {
      const number = Number.isFinite(payload.number) ? payload.number : null;
      next = {
        ...base,
        kind: "pull_request",
        action: typeof payload.action === "string" ? payload.action : null,
        number,
        url: number ? `${repoWeb(repo)}/pull/${number}` : repoWeb(repo),
      };
    } else if (event.type === "IssuesEvent") {
      const number = Number.isFinite(payload.issue?.number) ? payload.issue.number : null;
      next = {
        ...base,
        kind: "issue",
        action: typeof payload.action === "string" ? payload.action : null,
        number,
        title: safePhrase(payload.issue?.title, 120),
        url: number ? `${repoWeb(repo)}/issues/${number}` : repoWeb(repo),
      };
    } else if (event.type === "CreateEvent") {
      next = {
        ...base,
        kind: "create",
        ref_type: typeof payload.ref_type === "string" ? payload.ref_type : null,
        ref: typeof payload.ref === "string" ? payload.ref : null,
        url: repoWeb(repo),
      };
    } else if (event.type === "ForkEvent") {
      const forkee = typeof payload.forkee?.full_name === "string" ? payload.forkee.full_name : null;
      next = {
        ...base,
        kind: "fork",
        forkee,
        url: forkee ? repoWeb(forkee) : repoWeb(repo),
      };
    } else if (event.type === "PublicEvent") {
      next = { ...base, kind: "public", url: repoWeb(repo) };
    } else if (event.type === "PullRequestReviewEvent") {
      const number = Number.isFinite(payload.pull_request?.number) ? payload.pull_request.number : null;
      next = {
        ...base,
        kind: "pull_request_review",
        action: typeof payload.action === "string" ? payload.action : null,
        number,
        url: number ? `${repoWeb(repo)}/pull/${number}` : repoWeb(repo),
      };
    } else if (event.type === "DiscussionEvent") {
      next = {
        ...base,
        kind: "discussion",
        action: typeof payload.action === "string" ? payload.action : null,
        url: repoWeb(repo),
      };
    } else if (event.type === "ReleaseEvent") {
      next = {
        ...base,
        kind: "release",
        action: typeof payload.action === "string" ? payload.action : null,
        tag: safePhrase(payload.release?.tag_name, 40),
        url: repoWeb(repo),
      };
    } else {
      next = { ...base, kind: "other", type: String(event.type || "event"), url: repoWeb(repo) };
    }
    accepted.push(next);
  }
  accepted.sort((a, b) => b.at.localeCompare(a.at) || String(b.id).localeCompare(String(a.id)));
  return { window_event_count: accepted.length, events: accepted.slice(0, EVENT_CAP) };
}

export function normalizePublicActivity(input) {
  const {
    fetchedAt,
    events = [],
    repos = [],
    stars = null,
    languages = {},
    compares = {},
    repoPageComplete = false,
    userPublicRepos = null,
  } = input ?? {};
  const publicRepos = normalizeRepos(repos);
  let repoListComplete = Boolean(repoPageComplete);
  if (
    repoListComplete &&
    typeof userPublicRepos === "number" &&
    userPublicRepos !== publicRepos.length
  ) {
    repoListComplete = false;
  }
  const starsKnown = publicRepos.every((repo) => repo.stargazers_count !== null);
  const publicStarSum =
    repoListComplete && starsKnown
      ? publicRepos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
      : null;
  const normalizedEvents = normalizeEvents(events, compares);
  return {
    schema: 1,
    ok: true,
    reason: null,
    actor: ACTOR,
    fetched_at: fetchedAt,
    sources: SOURCES,
    window_event_count: normalizedEvents.window_event_count,
    events_retained: normalizedEvents.events.length,
    public_repo_count: repoListComplete ? publicRepos.length : null,
    repo_list_complete: repoListComplete,
    public_star_sum: publicStarSum,
    events: normalizedEvents.events,
    repos: publicRepos,
    stars_given: normalizeStars(stars),
    languages: normalizeLanguages(languages, publicRepos),
  };
}

export function fingerprintActivity(activity) {
  const { fetched_at: _fetchedAt, ...rest } = activity ?? {};
  return stableStringify(rest);
}

export function fingerprintIssues(snapshot) {
  const { fetched_at: _fetchedAt, ...rest } = snapshot ?? {};
  return stableStringify(rest);
}

function excerpt(body) {
  const text = clip(String(body ?? "").replace(emailPattern(), "[redacted]"), 140);
  if (!text || text === "[redacted]" || hasEmail(text)) return "";
  return text;
}

export function normalizeIssues(raw, meta) {
  const list = Array.isArray(raw) ? raw : [];
  const issues = list
    .filter((item) => item && !item.pull_request && Number.isFinite(item.number))
    .filter((item) => typeof item.html_url === "string" && item.html_url.startsWith("https://github.com/"))
    .filter((item) => !item.html_url.includes("/pull/"))
    .map((item) => ({
      number: item.number,
      title: safePhrase(item.title, 120) ?? "[title omitted]",
      state: item.state === "closed" ? "closed" : "open",
      created_at: typeof item.created_at === "string" ? item.created_at : "",
      html_url: item.html_url,
      excerpt: excerpt(item.body),
      labels: (Array.isArray(item.labels) ? item.labels : [])
        .map((label) => (typeof label === "string" ? label : label?.name))
        .filter((label) => typeof label === "string" && label)
        .slice(0, 6),
    }))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)) || b.number - a.number)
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

function eventLine(event) {
  const bits = [event.at, event.kind];
  if (event.action) bits.push(event.action);
  if (event.repo) bits.push(event.repo);
  if (event.number) bits.push(`#${event.number}`);
  if (event.ref) bits.push(`ref ${event.ref}`);
  if (event.head) bits.push(`head ${event.head.slice(0, 7)}`);
  if (event.kind === "other" && event.type) bits.push(event.type);
  if (event.kind === "push") {
    bits.push(
      event.commit_count_state === "known" ? `commits ${event.commit_count}` : "commit count unavailable",
    );
    for (const subject of event.subjects ?? []) bits.push(`subject: ${subject}`);
  }
  if (event.title) bits.push(`title: ${event.title}`);
  if (event.tag) bits.push(`tag ${event.tag}`);
  if (event.forkee) bits.push(event.forkee);
  if (event.url) bits.push(event.url);
  return `- ${bits.join(" · ")}`;
}

function renderXMemory(xStatus) {
  const lines = [
    "",
    "## Public X posts",
    "",
    "- outbound: draft_only",
    "- publishes: no",
    "- This workflow does not call the X API and does not publish.",
  ];
  if (!xStatus || xStatus.status !== "synced" || !xStatus.handle) {
    lines.push("- status: not_synced");
    lines.push("- handle: not documented in this repository");
    lines.push("- posts: none");
    lines.push(`- reason: ${xStatus?.reason || "handle_not_documented"}`);
    return lines;
  }
  lines.push("- status: synced");
  lines.push(`- handle: ${xStatus.handle}`);
  lines.push(`- profile_url: ${xStatus.profile_url ?? "unavailable"}`);
  lines.push(`- fetched_at: ${xStatus.fetched_at ?? "unavailable"}`);
  lines.push(`- source: ${xStatus.source ?? "snapshot file"}`);
  const posts = Array.isArray(xStatus.posts) ? xStatus.posts : [];
  if (posts.length === 0) lines.push("- posts: none in the snapshot");
  else {
    for (const post of posts) {
      lines.push(`- ${post.created_at ?? "date unavailable"} · ${post.text || "no text"} · ${post.url}`);
    }
  }
  const drafts = xStatus.outbound?.drafts ?? [];
  if (drafts.length === 0) lines.push("- drafts: none");
  else {
    lines.push("- drafts recorded in the snapshot (not published by this repository):");
    for (const draft of drafts) {
      lines.push(`- draft · ${draft.created_at ?? "undated"} · ${draft.text}`);
    }
  }
  return lines;
}

export function renderRecentMemory(activity, xStatus) {
  const starSum =
    typeof activity.public_star_sum === "number" ? String(activity.public_star_sum) : "unavailable";
  const repoCount =
    typeof activity.public_repo_count === "number" ? String(activity.public_repo_count) : "unavailable";
  const events = (activity.events ?? []).slice(0, MEMORY_EVENT_CAP);
  const repos = (activity.repos ?? []).slice(0, MEMORY_REPO_CAP);
  const stars = activity.stars_given?.state === "ok" ? activity.stars_given.items : [];
  const starState = activity.stars_given?.state ?? "unavailable";
  const lines = [
    "---",
    "id: recent_memory",
    "status: draft",
    "owner: lukebest",
    `asserted_by: ${WORKFLOW_ASSERTION}`,
    "---",
    "",
    "# recent_memory",
    "",
    "Factual public GitHub activity for `lukebest`, written by the `sync-public-activity` workflow.",
    "This file is not a biography. It is not Luke speaking. Personality, views, email, and names beyond the GitHub login are not stored here.",
    "",
    `- source_events: ${SOURCES[0]}`,
    `- source_repos: ${SOURCES[1]}`,
    `- source_stars: ${SOURCES[2]}`,
    `- fetched_at: ${activity.fetched_at ?? "unavailable"}`,
    `- ok: ${activity.ok ? "yes" : "no"}`,
    `- reason: ${activity.ok ? "none" : activity.reason || "unavailable"}`,
    `- events_in_window: ${activity.window_event_count ?? 0}`,
    `- events_recorded_below: ${events.length}`,
    `- public_repo_count: ${repoCount}`,
    `- repo_list_complete: ${activity.repo_list_complete ? "yes" : "no"}`,
    `- public_star_sum: ${starSum}`,
    "",
    "## Public events",
    "",
  ];
  if (!activity.ok) {
    lines.push("- No events were written. The fetch did not succeed, so this section is empty on purpose.");
  } else if (events.length === 0) {
    lines.push("- No public events were in this fetch.");
  } else {
    lines.push(...events.map(eventLine));
  }
  lines.push("", "## Public repos by recent push", "");
  if (repos.length === 0) {
    lines.push(activity.ok ? "- No public repos were returned." : "- Repo list unavailable.");
  } else {
    for (const repo of repos) {
      const starsLabel = repo.stargazers_count === null ? "stars unavailable" : `stars ${repo.stargazers_count}`;
      const language = repo.language ?? "unset";
      lines.push(
        `- ${repo.full_name} · pushed ${repo.pushed_at ?? "unavailable"} · ${starsLabel} · language ${language} · ${repo.html_url}`,
      );
    }
  }
  lines.push("", "## Stars given", "");
  if (starState === "unavailable") {
    lines.push("- Unavailable. The starred-repo request did not succeed, so nothing is listed.");
  } else if (stars.length === 0) {
    lines.push("- The starred-repo request succeeded and returned no rows.");
  } else {
    for (const star of stars) {
      lines.push(`- ${star.at ?? "date unavailable"} · ${star.repo} · ${star.url}`);
    }
  }
  lines.push(...renderXMemory(xStatus));
  lines.push(
    "",
    "## Not written",
    "",
    "No personality, opinions, email, legal name, or location.",
    "No X handle or X post is invented. A missing snapshot stays not_synced.",
    "`views.md`, `voice.md`, `projects.md`, and `tech_stack.md` are not updated by this workflow.",
    "Those files stay stubs until Luke edits them. This file stays `draft` when a workflow wrote it. It is not `active`.",
    "",
  );
  const text = `${lines.join("\n")}`;
  if (hasEmail(text) || hasProfileToken(text)) {
    throw new Error("recent_memory refused profile or contact text");
  }
  return text;
}

export function buildHeatmap(events, fetchedAt, weeks = 16) {
  const endKey = String(fetchedAt || "").slice(0, 10);
  const end = /^\d{4}-\d{2}-\d{2}$/.test(endKey) ? new Date(`${endKey}T00:00:00Z`) : null;
  const counts = new Map();
  for (const event of events ?? []) {
    const day = String(event.at || "").slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    counts.set(day, (counts.get(day) || 0) + 1);
  }
  if (!end) return [];
  const days = weeks * 7;
  const cells = [];
  for (let age = days - 1; age >= 0; age -= 1) {
    const date = new Date(end.getTime() - age * 86400000).toISOString().slice(0, 10);
    cells.push({ date, count: counts.get(date) || 0 });
  }
  return cells;
}

function publicXMarker(xStatus) {
  if (typeof xStatus?.fetched_at === "string" && xStatus.fetched_at) return `fetched_at: ${xStatus.fetched_at}`;
  const ids = (Array.isArray(xStatus?.posts) ? xStatus.posts : []).map((post) => post?.id).join(",");
  return `snapshot-posts: ${ids}`;
}

function renderAutoPublicXEntry(xStatus) {
  const marker = publicXMarker(xStatus);
  const lines = [
    `## Snapshot ${xStatus.fetched_at || "undated"}`,
    "",
    `- source: public posts on the confirmed public X handle @${xStatus.handle}`,
    `- ${marker}`,
    `- profile_url: ${xStatus.profile_url || `https://x.com/${xStatus.handle}`}`,
    "- This section indexes public posts already stored in public/x-status.json.",
    "- It is not a biography. It does not confirm a display name, an X bio, or a location.",
    "- It is not permission to edit views.md, voice.md, projects.md, or tech_stack.md.",
    "- status stays draft.",
    "",
  ];
  for (const post of Array.isArray(xStatus.posts) ? xStatus.posts : []) {
    const text = String(post?.text ?? "").replace(/\s+/g, " ").trim() || "no text";
    lines.push(`- ${post?.created_at || "date unavailable"} · ${text} · ${post?.url}`);
  }
  return lines.join("\n");
}

/**
 * Append a sourced section when the stored snapshot is new.
 * An existing section for the same fetched_at is kept verbatim.
 * This does not call X and does not rewrite earlier entries.
 */
export function ensurePublicXMemory(existing, xStatus) {
  const text = typeof existing === "string" ? existing : "";
  if (!xStatus || xStatus.status !== "synced" || !xStatus.handle) return text;
  const marker = publicXMarker(xStatus);
  if (text.includes(marker)) return text;
  const entry = renderAutoPublicXEntry(xStatus);
  if (hasEmail(entry) || hasProfileToken(entry)) return text;
  if (!text.trim()) {
    return [
      "---",
      "id: public_x_memory",
      "status: draft",
      "owner: lukebest",
      `asserted_by: ${WORKFLOW_ASSERTION}`,
      "---",
      "",
      "# public_x_memory",
      "",
      "Sourced public posts from the confirmed public X handle stored in public/x-status.json.",
      "This file is a draft public-signal memory. It is not an active personal-views file.",
      "Later syncs may append a snapshot section. They must not edit views.md, voice.md, projects.md, or tech_stack.md.",
      "",
      entry,
      "",
    ].join("\n");
  }
  return `${text.replace(/\s*$/, "")}\n\n${entry}\n`;
}

export function plannedWritePaths() {
  return [
    "public/neural-status.json",
    "public/issues.json",
    "public/x-status.json",
    "public/hud.svg",
    "public/hud.en.svg",
    "brain/recent_memory.md",
    "brain/public_x_memory.md",
  ];
}

export function snapshotFiles(activity, issues, xStatus) {
  const recorded = { ...activity, x: xSummary(xStatus) };
  return {
    "public/neural-status.json": `${stableStringify(recorded)}\n`,
    "public/issues.json": `${stableStringify(issues)}\n`,
    "public/x-status.json": `${stableStringify(xStatus)}\n`,
    "brain/recent_memory.md": renderRecentMemory(recorded, xStatus),
  };
}
