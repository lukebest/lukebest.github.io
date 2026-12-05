import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ensurePublicXMemory } from "./public-signals.mjs";

const files = ["SCHEMA.md", "tech_stack.md", "projects.md", "voice.md", "views.md"];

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
