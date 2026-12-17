import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { hudView, renderHudSvg } from "./generate-hud.mjs";
import { normalizePublicActivity, unavailableActivity } from "./public-signals.mjs";
import { normalizeXStatus } from "./x-status.mjs";

const fetchedAt = "2026-12-03T03:40:00.000Z";

function activityWithOnePush() {
  return normalizePublicActivity({
    fetchedAt,
    repoPageComplete: true,
    userPublicRepos: 1,
    events: [
      {
        id: "push-1",
        type: "PushEvent",
        public: true,
        created_at: "2026-12-01T01:09:19Z",
        repo: { name: "lukebest/hccl" },
        payload: { ref: "refs/heads/master", head: "abc123abc123abc1", before: "def456def456def4" },
      },
    ],
    repos: [
      {
        full_name: "lukebest/hccl",
        private: false,
        pushed_at: "2026-12-01T03:01:02Z",
        stargazers_count: 0,
        language: "C++",
        html_url: "https://github.com/lukebest/hccl",
      },
    ],
    stars: [],
    languages: { "lukebest/hccl": { "C++": 80, Python: 20 } },
    compares: {},
  });
}

function assertSafeSvg(svg) {
  assert.match(svg, /^<\?xml version="1.0"/);
  assert.match(svg, /<svg\b/);
  assert.match(svg, /<\/svg>\s*$/);
  assert.match(svg, /<style[\s>]/);
  assert.match(svg, /prefers-reduced-motion:\s*reduce/);
  assert.match(svg, /class="reduced-only"/);
  assert.match(svg, /class="motion"/);
  assert.match(svg, /<animate[\s>]/);
  assert.match(svg, /<animateTransform[\s>]/);
  assert.match(svg, /id="tw-clip"/);
  assert.match(svg, /id="radar"/);
  assert.match(svg, /id="code-core"/);
  assert.match(svg, /id="signal-core"/);
  assert.match(svg, /id="activity-grid"/);
  assert.match(svg, /class="scanlines"/);
  assert.doesNotMatch(svg, /<script/i);
  assert.doesNotMatch(svg, /foreignObject/i);
  assert.doesNotMatch(svg, /javascript:/i);
  assert.doesNotMatch(svg, /\son[a-z]+=/i);
  assert.doesNotMatch(svg, /PLACEHOLDER/);
  assert.doesNotMatch(svg, /占位数据/);
  assert.ok(svg.length < 220_000, `svg is unexpectedly large (${svg.length})`);
}

function assertWellFormed(svg) {
  const dir = mkdtempSync(path.join(tmpdir(), "hud-"));
  const file = path.join(dir, "hud.svg");
  writeFileSync(file, svg);
  execFileSync("python3", [
    "-c",
    "import xml.etree.ElementTree as ET, sys; ET.parse(sys.argv[1])",
    file,
  ]);
}

function tagHistogram(svg) {
  const counts = {};
  for (const match of svg.matchAll(/<([a-zA-Z]+)\b/g)) {
    counts[match[1]] = (counts[match[1]] || 0) + 1;
  }
  return counts;
}

test("unavailable cards stay empty instead of inventing sample numbers", () => {
  const activity = unavailableActivity(fetchedAt, "events request failed");
  const en = renderHudSvg(hudView(activity, "en"));
  const zh = renderHudSvg(hudView(activity, "zh"));
  assertSafeSvg(en);
  assertSafeSvg(zh);
  assert.match(en, /DATA UNAVAILABLE/);
  assert.match(en, /CODE CORE/);
  assert.match(en, /SIGNAL CORE/);
  assert.match(en, /public repo stars: unavailable/);
  assert.match(en, /NOT YET SYNCED/);
  assert.match(en, /NO POSTS/);
  assert.match(en, /events request failed/);
  assert.doesNotMatch(en, /public repo stars \d/);
  assert.match(zh, /数据不可用/);
  assert.match(zh, /代码核/);
  assert.match(zh, /信号核/);
  assert.match(zh, /尚未同步/);
  assert.match(zh, /星标合计：不可用/);
  assert.doesNotMatch(zh, /CODE CORE/);
  assert.doesNotMatch(en, /代码核/);
  assert.deepEqual(tagHistogram(en), tagHistogram(zh));
  assertWellFormed(en);
  assertWellFormed(zh);
});

test("code core renders dated public GitHub facts and leaves X disconnected", () => {
  const activity = activityWithOnePush();
  const en = renderHudSvg(hudView(activity, "en"));
  const zh = renderHudSvg(hudView(activity, "zh"));
  assertSafeSvg(en);
  assertSafeSvg(zh);
  assert.match(en, /data-date="2026-12-01" data-count="1"/);
  assert.match(en, /data-date="2026-12-02" data-count="0"/);
  assert.match(en, /lukebest\/hccl/);
  assert.match(en, /commit count unavailable/);
  assert.match(en, /source GitHub API · 2026-12-03/);
  assert.match(en, /not a contribution graph/);
  assert.match(en, /public repo stars 0/);
  assert.match(en, /C\+\+ 80%/);
  assert.match(en, /NOT YET SYNCED/);
  assert.match(en, /no handle recorded/);
  assert.doesNotMatch(en, /SAMPLE GRID/);
  assert.match(zh, /2026-12-01/);
  assert.match(zh, /来源 GitHub API · 2026-12-03/);
  assert.match(zh, /尚未同步/);
  assert.doesNotMatch(zh, /NOT YET SYNCED/);
  assert.deepEqual(tagHistogram(en), tagHistogram(zh));
  assertWellFormed(en);
  assertWellFormed(zh);
});

test("committed cards match the generator and the checked-in snapshot", () => {
  const activity = JSON.parse(readFileSync(new URL("../public/neural-status.json", import.meta.url), "utf8"));
  const signal = normalizeXStatus(JSON.parse(readFileSync(new URL("../public/x-status.json", import.meta.url), "utf8")));
  const zh = readFileSync(new URL("../public/hud.svg", import.meta.url), "utf8");
  const en = readFileSync(new URL("../public/hud.en.svg", import.meta.url), "utf8");
  assert.equal(zh, renderHudSvg(hudView(activity, "zh", signal)));
  assert.equal(en, renderHudSvg(hudView(activity, "en", signal)));
  assertSafeSvg(zh);
  assertSafeSvg(en);
  if (activity.ok && activity.events?.length) {
    assert.match(zh, /来源 GitHub API/);
    assert.match(en, /source GitHub API/);
    assert.match(zh, new RegExp(activity.events[0].repo.replaceAll("/", "\\/")));
  } else {
    assert.match(zh, /数据不可用/);
    assert.match(en, /DATA UNAVAILABLE/);
  }
  assert.match(en, /Luke_Shanks_Liu/);
  assert.match(en, new RegExp(`\\b${signal.posts.length} posts\\b`));
  assert.doesNotMatch(en, /NOT YET SYNCED/);
  assert.match(zh, /Luke_Shanks_Liu/);
  assert.match(zh, new RegExp(`帖子 ${signal.posts.length} 条`));
  assert.doesNotMatch(zh, /尚未同步/);
  assert.equal(signal.status, "synced");
  assert.equal(signal.handle, "Luke_Shanks_Liu");
  assert.equal(signal.posts.length > 0, true);
  assert.equal(signal.outbound.publishes, false);
});

test("a supplied X snapshot is drawn and extra posts are not invented", () => {
  const activity = unavailableActivity(fetchedAt, "events request failed");
  const signal = normalizeXStatus({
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
  });
  const en = renderHudSvg(hudView(activity, "en", signal));
  const zh = renderHudSvg(hudView(activity, "zh", signal));
  assertSafeSvg(en);
  assertSafeSvg(zh);
  assert.match(en, /public snapshot line/);
  assert.match(en, /snapshot_handle/);
  assert.match(en, /DRAFT ONLY/);
  assert.doesNotMatch(en, /NOT YET SYNCED/);
  assert.match(zh, /public snapshot line/);
  assert.match(zh, /已同步|snapshot_handle/);
  assert.doesNotMatch(en, /invented post/);
  assertWellFormed(en);
});
