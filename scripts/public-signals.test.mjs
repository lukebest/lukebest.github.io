import assert from "node:assert/strict";
import test from "node:test";
import {
  fingerprintActivity,
  normalizeIssues,
  normalizePublicActivity,
  plannedWritePaths,
  ensurePublicXMemory,
  renderRecentMemory,
  unavailableActivity,
} from "./public-signals.mjs";

const fetchedAt = "2026-12-03T03:40:00.000Z";
const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const profileLeak = /Luke Liu|Shenzhen|深圳|\bLiu\b|刘/;

const raw = {
  fetchedAt,
  repoPageComplete: true,
  userPublicRepos: 2,
  profile: {
    name: "Luke Liu",
    location: "Shenzhen",
    bio: "AI infra",
    email: "secret@example.com",
  },
  events: [
    {
      id: "push-1",
      type: "PushEvent",
      public: true,
      created_at: "2026-12-01T01:09:19Z",
      repo: { name: "lukebest/lukebest.github.io" },
      payload: {
        ref: "refs/heads/master",
        head: "abcdef1234567890",
        before: "1234567890abcdef",
      },
    },
    {
      id: "star-1",
      type: "WatchEvent",
      public: true,
      created_at: "2026-11-30T10:06:19Z",
      repo: { name: "NVIDIA/nccl" },
      payload: { action: "started" },
    },
    {
      id: "pr-1",
      type: "PullRequestEvent",
      public: true,
      created_at: "2026-12-03T03:00:34Z",
      repo: { name: "lukebest/lukebest.github.io" },
      payload: { action: "merged", number: 2 },
    },
    {
      id: "issue-1",
      type: "IssuesEvent",
      public: true,
      created_at: "2026-11-01T00:00:00Z",
      repo: { name: "lukebest/lukebest.github.io" },
      payload: {
        action: "opened",
        issue: {
          number: 9,
          title: "Ask about buffers",
          body: "mail secret@example.com from Shenzhen",
        },
      },
    },
    {
      id: "hidden",
      type: "PushEvent",
      public: false,
      created_at: "2026-12-03T04:00:00Z",
      repo: { name: "lukebest/private-notes" },
      payload: { ref: "refs/heads/master", head: "ffffffffffffffff" },
    },
  ],
  repos: [
    {
      full_name: "lukebest/lukebest.github.io",
      private: false,
      pushed_at: "2026-12-03T03:00:33Z",
      stargazers_count: 0,
      language: "TypeScript",
      html_url: "https://github.com/lukebest/lukebest.github.io",
      description: "Luke Liu in Shenzhen secret@example.com",
    },
    {
      full_name: "lukebest/AI_infra_LLM_wiki",
      private: false,
      pushed_at: "2026-12-02T01:05:54Z",
      stargazers_count: 5,
      language: "HTML",
      html_url: "https://github.com/lukebest/AI_infra_LLM_wiki",
    },
    {
      full_name: "lukebest/secret-notes",
      private: true,
      pushed_at: "2026-12-03T00:00:00Z",
      stargazers_count: 99,
      language: "Markdown",
      html_url: "https://github.com/lukebest/secret-notes",
    },
  ],
  stars: [
    {
      starred_at: "2026-11-30T10:06:19Z",
      repo: {
        full_name: "NVIDIA/nccl",
        html_url: "https://github.com/NVIDIA/nccl",
        description: "Luke Liu Shenzhen",
      },
    },
  ],
  languages: {
    "lukebest/lukebest.github.io": { TypeScript: 300, JavaScript: 100 },
  },
  compares: {
    "lukebest/lukebest.github.io@abcdef1234567890": {
      total_commits: 2,
      subjects: ["adjust clock", "Luke Liu lives in Shenzhen <a@b.co>"],
    },
  },
};

test("normalizes public activity without inventing counts or copying profile text", () => {
  const activity = normalizePublicActivity(raw);
  const dumped = JSON.stringify(activity);

  assert.equal(activity.ok, true);
  assert.equal(activity.actor, "lukebest");
  assert.equal(activity.fetched_at, fetchedAt);
  assert.equal(activity.public_star_sum, 5);
  assert.equal(activity.repo_list_complete, true);
  assert.equal(activity.repos.map((repo) => repo.full_name).join(","), "lukebest/lukebest.github.io,lukebest/AI_infra_LLM_wiki");
  assert.equal(activity.repos[0].stargazers_count, 0);
  assert.equal(activity.repos[0].language, "TypeScript");
  assert.deepEqual(activity.languages["lukebest/lukebest.github.io"], {
    TypeScript: 300,
    JavaScript: 100,
  });

  const push = activity.events.find((event) => event.kind === "push");
  assert.ok(push);
  assert.equal(push.commit_count, 2);
  assert.deepEqual(push.subjects, ["adjust clock"]);
  assert.equal(push.at, "2026-12-01T01:09:19Z");
  assert.equal(activity.events[0].kind, "pull_request");
  assert.equal(activity.events[0].at, "2026-12-03T03:00:34Z");

  assert.doesNotMatch(dumped, email);
  assert.doesNotMatch(dumped, profileLeak);
  assert.doesNotMatch(dumped, /secret-notes/);
  assert.doesNotMatch(dumped, /private-notes/);
  assert.equal(dumped.includes("99"), false);
});

test("leaves commit_count unavailable when the events payload has no commit list", () => {
  const activity = normalizePublicActivity({
    ...raw,
    compares: {},
  });
  const push = activity.events.find((event) => event.kind === "push");
  assert.equal(push.commit_count, null);
  assert.equal(push.commit_count_state, "unavailable");
  assert.equal(JSON.stringify(push).includes('"commit_count":0'), false);
});

test("does not total stars when the public repo list is incomplete", () => {
  const activity = normalizePublicActivity({
    ...raw,
    repoPageComplete: false,
    userPublicRepos: 34,
  });
  assert.equal(activity.repo_list_complete, false);
  assert.equal(activity.public_star_sum, null);
});

test("unavailable activity has no fabricated counts", () => {
  const activity = unavailableActivity(fetchedAt, "events request failed");
  assert.equal(activity.ok, false);
  assert.equal(activity.reason, "events request failed");
  assert.equal(activity.public_star_sum, null);
  assert.equal(activity.public_repo_count, null);
  assert.deepEqual(activity.events, []);
  assert.deepEqual(activity.repos, []);
});

test("memory writer records sourced facts and refuses personality", () => {
  const activity = normalizePublicActivity(raw);
  const memory = renderRecentMemory(activity);

  assert.match(memory, /status:\s*draft/);
  assert.match(memory, /asserted_by:\s*workflow:sync-public-activity/);
  assert.doesNotMatch(memory, /status:\s*active/);
  assert.match(memory, /https:\/\/api\.github\.com\/users\/lukebest\/events\/public/);
  assert.match(memory, /2026-12-03T03:00:34Z/);
  assert.match(memory, /pull_request/);
  assert.match(memory, /lukebest\/lukebest\.github\.io/);
  assert.match(memory, /stars 0/);
  assert.match(memory, /stars 5/);
  assert.match(memory, /adjust clock/);
  assert.match(memory, /NVIDIA\/nccl/);
  assert.match(memory, /views\.md/);
  assert.doesNotMatch(memory, email);
  assert.doesNotMatch(memory, profileLeak);
  assert.doesNotMatch(memory, /I think|in my opinion|catchphrase|my favorite/i);
  assert.doesNotMatch(memory, /secret-notes/);
});

test("a push without a compare is not written as zero commits", () => {
  const memory = renderRecentMemory(normalizePublicActivity({ ...raw, compares: {} }));
  assert.match(memory, /commit count unavailable/);
  assert.doesNotMatch(memory, /commits 0/);
});

test("fingerprint ignores the fetch timestamp and notices a new event", () => {
  const activity = normalizePublicActivity(raw);
  const later = normalizePublicActivity({ ...raw, fetchedAt: "2026-12-04T00:00:00.000Z" });
  assert.equal(fingerprintActivity(activity), fingerprintActivity(later));

  const extra = normalizePublicActivity({
    ...raw,
    events: [
      ...raw.events,
      {
        id: "create-1",
        type: "CreateEvent",
        public: true,
        created_at: "2026-12-03T05:00:00Z",
        repo: { name: "lukebest/hccl" },
        payload: { ref_type: "branch", ref: "master" },
      },
    ],
  });
  assert.notEqual(fingerprintActivity(activity), fingerprintActivity(extra));
});

test("issue snapshot keeps the latest issues, drops pull requests, and redacts mail", () => {
  const snapshot = normalizeIssues(
    [
      {
        number: 2,
        title: "A pull request",
        state: "closed",
        created_at: "2026-12-03T02:59:02Z",
        body: "not an issue",
        html_url: "https://github.com/lukebest/lukebest.github.io/pull/2",
        pull_request: { url: "https://api.github.com/repos/lukebest/lukebest.github.io/pulls/2" },
        labels: [],
      },
      {
        number: 8,
        title: "Older question",
        state: "closed",
        created_at: "2026-11-01T00:00:00Z",
        body: "older",
        html_url: "https://github.com/lukebest/lukebest.github.io/issues/8",
        labels: [],
      },
      {
        number: 11,
        title: "ping the twin",
        state: "open",
        created_at: "2026-12-02T00:00:00Z",
        body: "hello secret@example.com\n\nneed a status",
        html_url: "https://github.com/lukebest/lukebest.github.io/issues/11",
        labels: [{ name: "ping_me" }, "ask_tech"],
        user: { login: "someone" },
        comments: 3,
      },
      {
        number: 12,
        title: "third",
        state: "open",
        created_at: "2026-12-02T01:00:00Z",
        body: "",
        html_url: "https://github.com/lukebest/lukebest.github.io/issues/12",
        labels: [],
      },
      {
        number: 13,
        title: "fourth should be outside the terminal window",
        state: "open",
        created_at: "2026-12-02T02:00:00Z",
        body: "extra",
        html_url: "https://github.com/lukebest/lukebest.github.io/issues/13",
        labels: [],
      },
    ],
    {
      fetchedAt,
      repository: "lukebest/lukebest.github.io",
      source: "https://api.github.com/repos/lukebest/lukebest.github.io/issues?state=all&per_page=30",
    },
  );

  assert.deepEqual(
    snapshot.issues.map((issue) => issue.number),
    [13, 12, 11],
  );
  assert.equal(snapshot.issues[2].excerpt.includes("secret@example.com"), false);
  assert.match(snapshot.issues[2].excerpt, /hello/);
  assert.deepEqual(snapshot.issues[2].labels, ["ping_me", "ask_tech"]);
  assert.equal(snapshot.issues[1].excerpt, "");
  assert.equal(JSON.stringify(snapshot).includes("pull/2"), false);
  assert.equal(JSON.stringify(snapshot).includes("someone"), false);
});

test("an empty issue payload stays an empty list", () => {
  const snapshot = normalizeIssues(
    [
      {
        number: 1,
        title: "Only a PR",
        pull_request: {},
        state: "closed",
        created_at: fetchedAt,
        html_url: "https://github.com/lukebest/lukebest.github.io/pull/1",
      },
    ],
    {
      fetchedAt,
      repository: "lukebest/lukebest.github.io",
      source: "https://api.github.com/repos/lukebest/lukebest.github.io/issues?state=all",
    },
  );
  assert.deepEqual(snapshot.issues, []);
});

test("the sync plan may only write activity artifacts", () => {
  assert.deepEqual(plannedWritePaths(), [
    "public/neural-status.json",
    "public/issues.json",
    "public/x-status.json",
    "public/hud.svg",
    "public/hud.en.svg",
    "brain/recent_memory.md",
    "brain/public_x_memory.md",
  ]);
});

test("public x memory appends one sourced section and keeps a section already present", () => {
  const status = {
    status: "synced",
    handle: "snapshot_handle",
    profile_url: "https://x.com/snapshot_handle",
    fetched_at: "2026-12-04T09:37:02Z",
    posts: [
      {
        id: "9",
        url: "https://x.com/snapshot_handle/status/9",
        created_at: "2026-12-04T00:00:00Z",
        text: "public snapshot line",
      },
    ],
  };
  const first = ensurePublicXMemory("", status);
  assert.match(first, /status:\s*draft/);
  assert.match(first, /asserted_by:\s*workflow:sync-public-activity/);
  assert.doesNotMatch(first, /status:\s*active/);
  assert.match(first, /confirmed public X handle @snapshot_handle/);
  assert.match(first, /fetched_at: 2026-12-04T09:37:02Z/);
  assert.match(first, /https:\/\/x\.com\/snapshot_handle\/status\/9/);
  assert.match(first, /views\.md/);
  assert.equal(ensurePublicXMemory(first, status), first);
  const seeded = "fetched_at: 2026-12-04T09:37:02Z\nkeep this essay\n";
  assert.equal(ensurePublicXMemory(seeded, status), seeded);
  const blocked = ensurePublicXMemory("", {
    ...status,
    fetched_at: "2026-12-05T00:00:00Z",
    posts: [{ ...status.posts[0], text: "lives in Shenzhen" }],
  });
  assert.equal(blocked, "");
  assert.equal(ensurePublicXMemory("keep\n", { status: "not_synced", handle: null, posts: [] }), "keep\n");
});
