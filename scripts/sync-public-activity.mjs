/**
 * Refresh factual public GitHub snapshots.
 * This script does not post, comment, call a chat model, or call the X API.
 * A new fetched_at in public/x-status.json may append brain/public_x_memory.md.
 * On failure it writes nothing, so a bad response cannot wipe the last good snapshot.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderHudFiles } from "./generate-hud.mjs";
import {
  ensurePublicXMemory,
  fingerprintActivity,
  fingerprintIssues,
  normalizeIssues,
  normalizePublicActivity,
  plannedWritePaths,
  snapshotFiles,
} from "./public-signals.mjs";
import { normalizeXStatus } from "./x-status.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const USER = "lukebest";
const REPO = "lukebest/lukebest.github.io";

function parseJson(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function syncPublicActivity({ fetchJson, readText, writeText, now }) {
  const fetchedAt = now();
  let events;
  let repos;
  let user;
  let issuePayload;
  try {
    events = await fetchJson(`/users/${USER}/events/public?per_page=100`);
    repos = await fetchJson(`/users/${USER}/repos?type=owner&sort=pushed&per_page=100`);
    user = await fetchJson(`/users/${USER}`);
    issuePayload = await fetchJson(
      `/repos/${REPO}/issues?state=all&per_page=30&sort=created&direction=desc`,
    );
  } catch (error) {
    return { wrote: false, error: error instanceof Error ? error.message : String(error) };
  }
  if (!Array.isArray(events) || !Array.isArray(repos) || !Array.isArray(issuePayload)) {
    return { wrote: false, error: "GitHub payload was not a list" };
  }

  let stars = null;
  try {
    const starred = await fetchJson(`/users/${USER}/starred?per_page=10&sort=created&direction=desc`, {
      accept: "application/vnd.github.star+json",
    });
    stars = Array.isArray(starred) ? starred : null;
  } catch {
    stars = null;
  }

  const languages = {};
  for (const repo of repos.filter((item) => item && item.private !== true).slice(0, 3)) {
    if (typeof repo.full_name !== "string") continue;
    try {
      const bytes = await fetchJson(`/repos/${repo.full_name}/languages`);
      if (bytes && typeof bytes === "object" && !Array.isArray(bytes)) languages[repo.full_name] = bytes;
    } catch {
      /* byte share stays unavailable for this repo */
    }
  }

  const compares = {};
  const pushes = events.filter((event) => event?.type === "PushEvent" && event.public !== false).slice(0, 5);
  for (const event of pushes) {
    const name = event.repo?.name;
    const head = event.payload?.head;
    const before = event.payload?.before;
    if (typeof name !== "string" || typeof head !== "string" || typeof before !== "string") continue;
    if (/^0+$/.test(before)) continue;
    try {
      const compared = await fetchJson(`/repos/${name}/compare/${before}...${head}`);
      const subjects = Array.isArray(compared?.commits)
        ? compared.commits.slice(0, 3).map((commit) => String(commit?.commit?.message ?? "").split("\n")[0])
        : [];
      compares[`${name}@${head}`] = {
        total_commits: Number.isFinite(compared?.total_commits) ? compared.total_commits : null,
        subjects,
      };
    } catch {
      /* commit list stays unavailable */
    }
  }

  const activity = normalizePublicActivity({
    fetchedAt,
    events,
    repos,
    stars,
    languages,
    compares,
    repoPageComplete: repos.length < 100,
    userPublicRepos: Number.isFinite(user?.public_repos) ? user.public_repos : null,
  });
  const issues = normalizeIssues(issuePayload, {
    fetchedAt,
    repository: REPO,
    source: `https://api.github.com/repos/${REPO}/issues?state=all&per_page=30&sort=created&direction=desc`,
  });

  const xStatus = normalizeXStatus(parseJson(readText("public/x-status.json")));
  const previousActivity = parseJson(readText("public/neural-status.json"));
  const previousIssues = parseJson(readText("public/issues.json"));
  const previousXMemory = readText("brain/public_x_memory.md");
  const nextXMemory = ensurePublicXMemory(previousXMemory, xStatus);
  const recorded = snapshotFiles(activity, issues, xStatus);
  const nextActivity = JSON.parse(recorded["public/neural-status.json"]);
  if (
    previousActivity &&
    previousIssues &&
    fingerprintActivity(previousActivity) === fingerprintActivity(nextActivity) &&
    fingerprintIssues(previousIssues) === fingerprintIssues(issues) &&
    nextXMemory === previousXMemory
  ) {
    return { wrote: false, reason: "unchanged" };
  }

  const files = {
    ...recorded,
    ...renderHudFiles(activity, xStatus),
  };
  if (nextXMemory.trim()) {
    files["brain/public_x_memory.md"] = nextXMemory.endsWith("\n") ? nextXMemory : `${nextXMemory}\n`;
  }
  const allowed = new Set(plannedWritePaths());
  for (const file of Object.keys(files)) {
    if (!allowed.has(file)) throw new Error(`refusing to write ${file}`);
  }
  for (const [file, contents] of Object.entries(files)) writeText(file, contents);
  return { wrote: true, paths: Object.keys(files) };
}

function readText(rel) {
  try {
    return readFileSync(path.join(root, rel), "utf8");
  } catch {
    return "";
  }
}

function writeText(rel, contents) {
  writeFileSync(path.join(root, rel), contents);
}

async function fetchJson(pathname, options = {}) {
  const headers = {
    Accept: options.accept || "application/vnd.github+json",
    "User-Agent": "lukebest-digital-twin-sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`https://api.github.com${pathname}`, { headers });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${response.status} ${pathname} ${detail.slice(0, 180)}`);
  }
  return response.json();
}

function isMain() {
  const self = fileURLToPath(import.meta.url);
  const invoked = process.argv[1] ? path.resolve(process.argv[1]) : "";
  return invoked === self;
}

if (isMain()) {
  const result = await syncPublicActivity({
    fetchJson,
    readText,
    writeText,
    now: () => new Date().toISOString(),
  });
  process.stdout.write(`${JSON.stringify(result)}\n`);
  if (result.error) process.exitCode = 1;
}
