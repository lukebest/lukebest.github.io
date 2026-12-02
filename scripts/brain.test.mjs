import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const files = [
  "SCHEMA.md",
  "tech_stack.md",
  "projects.md",
  "voice.md",
  "views.md",
  "recent_memory.md",
];

const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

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
