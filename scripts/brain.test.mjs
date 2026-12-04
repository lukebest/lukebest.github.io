import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const files = ["SCHEMA.md", "tech_stack.md", "projects.md", "voice.md", "views.md"];

const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

test("recent_memory is a workflow draft of public activity, not a personality file", () => {
  const text = readFileSync(new URL("../brain/recent_memory.md", import.meta.url), "utf8");
  assert.match(text, /status:\s*draft/);
  assert.match(text, /asserted_by:\s*workflow:sync-public-activity/);
  assert.doesNotMatch(text, /status:\s*active/);
  assert.match(text, /https:\/\/api\.github\.com\/users\/lukebest\/events\/public/);
  assert.match(text, /views\.md/);
  assert.match(text, /handle: not documented in this repository/);
  assert.match(text, /publishes: no/);
  assert.doesNotMatch(text, /snapshot_handle/);
  assert.match(text, /lukebest/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /Shenzhen|深圳/);
  assert.doesNotMatch(text, /\bLiu\b|刘/);
  assert.doesNotMatch(text, /I think|in my opinion|catchphrase|my favorite/i);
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
