import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ensurePublicXMemory, plannedWritePaths } from "./public-signals.mjs";

const files = ["SCHEMA.md", "tech_stack.md", "projects.md", "voice.md"];

const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

test("recent_memory is a workflow draft of public activity, not a personality file", () => {
  const text = readFileSync(new URL("../brain/recent_memory.md", import.meta.url), "utf8");
  assert.match(text, /status:\s*draft/);
  assert.match(text, /asserted_by:\s*workflow:sync-public-activity/);
  assert.doesNotMatch(text, /status:\s*active/);
  assert.match(text, /https:\/\/api\.github\.com\/users\/lukebest\/events\/public/);
  assert.match(text, /views\.md/);
  assert.match(text, /status: synced/);
  assert.match(text, /handle: Luke_Shanks_Liu/);
  assert.match(text, /https:\/\/x\.com\/Luke_Shanks_Liu/);
  assert.match(text, /outbound: draft_only/);
  assert.match(text, /publishes: no/);
  assert.match(text, /无所适从/);
  assert.match(text, /大概等了多久/);
  assert.equal((text.match(/https:\/\/x\.com\/Luke_Shanks_Liu\/status\//g) || []).length, 19);
  assert.doesNotMatch(text, /handle: not documented in this repository/);
  assert.doesNotMatch(text, /snapshot_handle/);
  assert.match(text, /lukebest/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /Shenzhen|深圳/);
  assert.doesNotMatch(text, /\bLiu\b|刘/);
  assert.doesNotMatch(text, /I think|in my opinion|catchphrase|my favorite/i);
});

test("public_x_memory is a sourced draft and not a personality file", () => {
  const text = readFileSync(new URL("../brain/public_x_memory.md", import.meta.url), "utf8");
  const snapshot = JSON.parse(readFileSync(new URL("../public/x-status.json", import.meta.url), "utf8"));
  const posts = snapshot.posts;
  assert.match(text, /status:\s*draft/);
  assert.match(text, /asserted_by:\s*workflow:sync-public-activity/);
  assert.doesNotMatch(text, /status:\s*active/);
  assert.match(text, /confirmed public X handle @Luke_Shanks_Liu/);
  assert.match(text, /fetched_at: 2026-12-04T09:37:02Z/);
  assert.match(text, /无所适从/);
  assert.match(text, /大概等了多久/);
  assert.match(text, /views\.md/);
  assert.match(text, /does not record that line as a nationality/);
  assert.match(text, /not a confirmed identity/);
  assert.equal((text.match(/https:\/\/x\.com\/Luke_Shanks_Liu\/status\//g) || []).length, 19);
  for (const post of posts) {
    assert.equal(text.includes(post.url), true, post.id);
    assert.equal(text.includes(post.created_at), true, post.id);
  }
  assert.doesNotMatch(text, /shenzhen|深圳|\bLiu\b|刘/i);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /I think|in my opinion|catchphrase|my favorite/i);
  assert.equal(ensurePublicXMemory(text, snapshot), text);
});

test("schema allows one sourced views draft and keeps the other stubs", () => {
  const text = readFileSync(new URL("../brain/SCHEMA.md", import.meta.url), "utf8");
  assert.match(text, /status:\s*stub/);
  assert.match(text, /WAITING FOR LUKE/);
  assert.match(text, /luke-request:2026-12-05/);
  assert.match(text, /A later sync must not rewrite `views\.md`/);
  assert.match(text, /`voice\.md`, `projects\.md`, and `tech_stack\.md` stay stubs until Luke writes them or asks/);
  assert.match(text, /The one exception is rule 8/);
  assert.doesNotMatch(text, /Liu/);
  assert.doesNotMatch(text, email);
});

test("views.md is a one-time sourced draft and not an autobiography", () => {
  const text = readFileSync(new URL("../brain/views.md", import.meta.url), "utf8");
  const snapshot = JSON.parse(readFileSync(new URL("../public/x-status.json", import.meta.url), "utf8"));
  assert.match(text, /status:\s*draft/);
  assert.doesNotMatch(text, /status:\s*active/);
  assert.doesNotMatch(text, /status:\s*stub/);
  assert.match(text, /asserted_by:\s*luke-request:2026-12-05/);
  assert.doesNotMatch(text, /workflow:sync-public-activity/);
  assert.match(text, /2026-12-04T09:37:02Z/);
  assert.match(text, /public\/x-status\.json/);
  assert.match(text, /@Luke_Shanks_Liu/);
  assert.match(text, /同步不得重写/);
  assert.doesNotMatch(text, /WAITING FOR LUKE/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /shenzhen|深圳|\bLiu\b|刘/i);
  assert.doesNotMatch(text, /芯片创业|技术合伙人|前 AI 时代|土耳其|认知扩展/);
  const included = [
    "2128665137624326307",
    "2128307400092659896",
    "2126692964718027073",
    "2126680655266451702",
    "2127786157568368859",
    "2127335408912736357",
    "2127782708663439502",
  ];
  const excluded = [
    "2128388085352370319",
    "2128312786342355262",
    "2128306544253219022",
    "2127919396756795514",
    "2127812579951309233",
    "2127337628425183283",
    "2126633737131807140",
    "2126531391886332109",
    "2126301566806143385",
    "2126249521374200140",
    "2126184259492978720",
    "2126182311456915498",
  ];
  assert.equal(included.length + excluded.length, snapshot.posts.length);
  for (const id of included) {
    const post = snapshot.posts.find((item) => item.id === id);
    assert.ok(post, id);
    assert.equal(text.includes(post.url), true, id);
    assert.equal(text.includes(post.created_at), true, id);
  }
  for (const id of excluded) assert.equal(text.includes(id), false, id);
  assert.match(text, /二代而亡/);
  assert.match(text, /97%/);
  assert.match(text, /连算比/);
  assert.match(text, /无所适从/);
  assert.match(text, /Impotence is the greatest blessing a middle-aged man can have/);
  assert.match(text, /不是居住地/);
  assert.equal(plannedWritePaths().includes("brain/views.md"), false);
});

for (const name of files) {
  test(`brain/${name} stays a public stub`, () => {
    const text = readFileSync(new URL(`../brain/${name}`, import.meta.url), "utf8");
    assert.match(text, /^---\n[\s\S]*?\n---\n/);
    assert.match(text, /status:\s*stub/);
    assert.match(text, /WAITING FOR LUKE/);
    assert.match(text, /lukebest/);
    assert.doesNotMatch(text, email);
    assert.doesNotMatch(text, /Shenzhen/);
    assert.doesNotMatch(text, /Liu/);
  });
}
