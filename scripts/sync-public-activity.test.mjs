import assert from "node:assert/strict";
import test from "node:test";
import { syncPublicActivity } from "./sync-public-activity.mjs";

const profileLeak = /Luke Liu|Shenzhen|深圳|\bLiu\b|刘|secret@example.com/;

function fixtureFetch() {
  return async (pathname) => {
    if (pathname.startsWith("/users/lukebest/events/public")) {
      return [
        {
          id: "push-1",
          type: "PushEvent",
          public: true,
          created_at: "2026-12-01T01:09:19Z",
          repo: { name: "lukebest/hccl" },
          payload: { ref: "refs/heads/master", head: "abc123abc123abc1", before: "def456def456def4" },
        },
      ];
    }
    if (pathname.startsWith("/users/lukebest/repos")) {
      return [
        {
          full_name: "lukebest/hccl",
          private: false,
          pushed_at: "2026-12-01T03:01:02Z",
          stargazers_count: 0,
          language: "C++",
          html_url: "https://github.com/lukebest/hccl",
          description: "Luke Liu in Shenzhen secret@example.com",
        },
      ];
    }
    if (pathname === "/users/lukebest") {
      return {
        public_repos: 1,
        name: "Luke Liu",
        location: "Shenzhen",
        email: "secret@example.com",
        bio: "AI infra",
        twitter_username: "gh_twitter_field",
      };
    }
    if (pathname.startsWith("/repos/lukebest/lukebest.github.io/issues")) {
      return [
        {
          number: 4,
          title: "ping the twin",
          state: "open",
          created_at: "2026-12-02T00:00:00Z",
          body: "status please",
          html_url: "https://github.com/lukebest/lukebest.github.io/issues/4",
          labels: [{ name: "ping_me" }],
        },
        {
          number: 2,
          title: "a pull request",
          state: "closed",
          created_at: "2026-12-03T00:00:00Z",
          html_url: "https://github.com/lukebest/lukebest.github.io/pull/2",
          pull_request: {},
        },
      ];
    }
    if (pathname.startsWith("/users/lukebest/starred")) return [];
    if (pathname.startsWith("/repos/lukebest/hccl/languages")) return { "C++": 10 };
    if (pathname.includes("/compare/")) {
      return { total_commits: 1, commits: [{ commit: { message: "adjust clock\n\nmore" } }] };
    }
    throw new Error(`unexpected ${pathname}`);
  };
}

test("a failed GitHub read does not write snapshots", async () => {
  const writes = [];
  const result = await syncPublicActivity({
    fetchJson: async () => {
      throw new Error("events request failed");
    },
    readText: () => "",
    writeText: (file, contents) => writes.push([file, contents]),
    now: () => "2026-12-03T03:40:00.000Z",
  });
  assert.equal(result.wrote, false);
  assert.match(result.error, /events request failed/);
  assert.deepEqual(writes, []);
});

test("sync writes only activity artifacts and drops profile fields", async () => {
  const files = new Map();
  const result = await syncPublicActivity({
    fetchJson: fixtureFetch(),
    readText: (file) => files.get(file) ?? "",
    writeText: (file, contents) => files.set(file, contents),
    now: () => "2026-12-03T03:40:00.000Z",
  });
  assert.equal(result.wrote, true);
  assert.deepEqual(result.paths.sort(), [
    "brain/recent_memory.md",
    "public/hud.en.svg",
    "public/hud.svg",
    "public/issues.json",
    "public/neural-status.json",
    "public/x-status.json",
  ]);
  const dumped = [...files.values()].join("\n");
  assert.doesNotMatch(dumped, profileLeak);
  assert.match(files.get("brain/recent_memory.md"), /asserted_by:\s*workflow:sync-public-activity/);
  assert.match(files.get("brain/recent_memory.md"), /adjust clock/);
  const issues = JSON.parse(files.get("public/issues.json"));
  assert.deepEqual(
    issues.issues.map((issue) => issue.number),
    [4],
  );
  assert.match(files.get("public/hud.en.svg"), /NOT YET SYNCED/);
  assert.match(files.get("brain/recent_memory.md"), /handle: not documented in this repository/);
  assert.doesNotMatch(dumped, /gh_twitter_field/);
  assert.equal(JSON.parse(files.get("public/x-status.json")).handle, null);
  assert.equal(JSON.parse(files.get("public/x-status.json")).outbound.publishes, false);
  assert.doesNotMatch(files.get("public/hud.svg"), /<script/i);
});

test("sync keeps a supplied X snapshot and ignores a GitHub twitter field", async () => {
  const files = new Map();
  files.set(
    "public/x-status.json",
    JSON.stringify({
      status: "synced",
      handle: "snapshot_handle",
      posts: [
        {
          id: "1",
          url: "https://x.com/snapshot_handle/status/99",
          created_at: "2026-12-01T00:00:00Z",
          text: "public snapshot line",
        },
      ],
      outbound: { publishes: true, drafts: [] },
    }),
  );
  await syncPublicActivity({
    fetchJson: fixtureFetch(),
    readText: (file) => files.get(file) ?? "",
    writeText: (file, contents) => files.set(file, contents),
    now: () => "2026-12-03T03:40:00.000Z",
  });
  const status = JSON.parse(files.get("public/x-status.json"));
  assert.equal(status.handle, "snapshot_handle");
  assert.equal(status.posts.length, 1);
  assert.equal(status.posts[0].text, "public snapshot line");
  assert.equal(status.outbound.publishes, false);
  assert.match(files.get("public/hud.en.svg"), /public snapshot line/);
  assert.match(files.get("brain/recent_memory.md"), /public snapshot line/);
  assert.doesNotMatch([...files.values()].join("\n"), /gh_twitter_field/);
});

test("sync keeps every supplied post, including note text past 280 characters", async () => {
  const note = `opening line\n\n${"详细".repeat(160)}`;
  const posts = Array.from({ length: 9 }, (_, index) => ({
    id: String(index + 1),
    url: `https://x.com/snapshot_handle/status/${index + 1}`,
    created_at: "2026-12-01T00:00:00Z",
    text: index === 8 ? note : `post ${index + 1}`,
  }));
  const files = new Map();
  files.set(
    "public/x-status.json",
    JSON.stringify({
      status: "synced",
      handle: "snapshot_handle",
      posts,
      outbound: { publishes: true, drafts: [] },
    }),
  );
  await syncPublicActivity({
    fetchJson: fixtureFetch(),
    readText: (file) => files.get(file) ?? "",
    writeText: (file, contents) => files.set(file, contents),
    now: () => "2026-12-03T03:40:00.000Z",
  });
  const status = JSON.parse(files.get("public/x-status.json"));
  assert.equal(status.posts.length, 9);
  assert.equal(status.posts[8].text, note);
  assert.equal(status.outbound.publishes, false);
  assert.equal(status.outbound.mode, "draft_only");
  assert.match(files.get("brain/recent_memory.md"), /opening line/);
  assert.match(files.get("brain/recent_memory.md"), /详细详细/);
  assert.doesNotMatch([...files.values()].join("\n"), /gh_twitter_field/);
});

test("an unchanged public snapshot is not rewritten", async () => {
  const files = new Map();
  const deps = {
    fetchJson: fixtureFetch(),
    readText: (file) => files.get(file) ?? "",
    writeText: (file, contents) => files.set(file, contents),
  };
  await syncPublicActivity({ ...deps, now: () => "2026-12-03T03:40:00.000Z" });
  let writes = 0;
  const second = await syncPublicActivity({
    ...deps,
    writeText: () => {
      writes += 1;
    },
    now: () => "2026-12-04T03:40:00.000Z",
  });
  assert.equal(second.wrote, false);
  assert.equal(second.reason, "unchanged");
  assert.equal(writes, 0);
});
