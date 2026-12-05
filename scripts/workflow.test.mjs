import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const sync = readFileSync(new URL("../.github/workflows/sync-public-activity.yml", import.meta.url), "utf8");
const pages = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");

test("public activity sync is schedule and dispatch only, with contents write", () => {
  const header = sync.split(/^jobs:/m)[0];
  assert.match(header, /workflow_dispatch:/);
  assert.match(header, /schedule:/);
  assert.match(header, /cron:/);
  assert.doesNotMatch(header, /^\s*push:/m);
  assert.match(sync, /contents:\s*write/);
  assert.doesNotMatch(sync, /pages:\s*write/);
  assert.doesNotMatch(sync, /id-token:\s*write/);
  assert.match(sync, /Do not add a push trigger/);
  assert.match(sync, /pull requests/);
  assert.match(sync, /views\.md/);
  assert.match(sync, /git push origin HEAD:master/);
  assert.match(sync, /public\/x-status\.json/);
  assert.match(sync, /brain\/public_x_memory\.md/);
  assert.match(sync, /does not call the X API/);
  assert.doesNotMatch(sync, /X_API|TWITTER_TOKEN|api\.x\.com|api\.twitter\.com/);
});

test("Pages still deploys only from master and follows a successful sync", () => {
  assert.match(pages, /pull_request:/);
  assert.match(pages, /workflow_run:/);
  assert.match(pages, /Sync public activity/);
  assert.match(pages, /contents:\s*read/);
  assert.match(pages, /pages:\s*write/);
  assert.match(pages, /id-token:\s*write/);
  assert.match(pages, /github\.event_name != 'pull_request'/);
  assert.match(pages, /workflow_run\.conclusion == 'success'/);
  assert.match(pages, /refs\/heads\/master/);
});
