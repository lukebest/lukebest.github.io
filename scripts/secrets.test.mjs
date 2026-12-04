import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skip = new Set(["node_modules", "dist", ".git", "public/brain", ".wrangler"]);
const keyPattern = /xai-[A-Za-z0-9_-]{16,}|sk-[A-Za-z0-9_-]{16,}/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = path.join(dir, name);
    const rel = path.relative(root, full);
    if (skip.has(rel)) continue;
    const info = statSync(full);
    if (info.isDirectory()) walk(full, out);
    else if (info.size < 1_000_000 && !full.endsWith(".svg") && !full.endsWith(".woff2")) out.push(full);
  }
  return out;
}

test("the tree has no API key material", () => {
  const hits = [];
  for (const file of walk(root)) {
    const text = readFileSync(file, "utf8");
    if (keyPattern.test(text)) hits.push(path.relative(root, file));
  }
  assert.deepEqual(hits, []);
});

test("wrangler declares XAI_API_KEY as a required secret and does not store a value", () => {
  const toml = readFileSync(new URL("../worker/neural-link/wrangler.toml", import.meta.url), "utf8");
  assert.match(toml, /name\s*=\s*"neural-link"/);
  assert.match(toml, /workers_dev\s*=\s*true/);
  assert.match(toml, /XAI_MODEL\s*=\s*"grok-4\.7"/);
  assert.match(toml, /\[secrets\]/);
  assert.match(toml, /required\s*=\s*\[\s*"XAI_API_KEY"\s*\]/);
  assert.doesNotMatch(toml, /XAI_API_KEY\s*=\s*"/);
  assert.doesNotMatch(toml, keyPattern);
});

test("the sync script does not call X or publish", () => {
  const sync = readFileSync(new URL("./sync-public-activity.mjs", import.meta.url), "utf8");
  const workflow = readFileSync(new URL("../.github/workflows/sync-public-activity.yml", import.meta.url), "utf8");
  assert.match(sync, /does not post/);
  assert.doesNotMatch(sync, /api\.x\.com|api\.twitter|publish/i);
  assert.doesNotMatch(workflow, /X_TOKEN|TWITTER|api\.x\.com/);
});
