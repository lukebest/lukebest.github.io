import assert from "node:assert/strict";
import test from "node:test";
import { emptyXStatus, normalizeXStatus, xSummary } from "./x-status.mjs";

test("an undocumented handle stays not synced and keeps no invented posts", () => {
  const status = normalizeXStatus({
    handle: null,
    posts: [{ id: "1", url: "https://x.com/someone/status/1", text: "not ours" }],
    outbound: { publishes: true, drafts: [] },
  });
  assert.equal(status.status, "not_synced");
  assert.equal(status.handle, null);
  assert.equal(status.reason, "handle_not_documented");
  assert.deepEqual(status.posts, []);
  assert.equal(status.outbound.publishes, false);
  assert.equal(status.outbound.mode, "draft_only");
  assert.deepEqual(xSummary(status).handle, null);
});

test("a supplied snapshot is kept and a publish flag cannot be turned on", () => {
  const status = normalizeXStatus({
    schema: 1,
    status: "synced",
    handle: "@snapshot_handle",
    profile_url: "https://x.com/snapshot_handle",
    fetched_at: "2026-12-01T00:00:00Z",
    source: "supplied-snapshot",
    posts: [
      {
        id: "1",
        url: "https://twitter.com/snapshot_handle/status/99",
        created_at: "2026-12-01T00:00:00Z",
        text: "public snapshot line",
      },
      {
        id: "other",
        url: "https://x.com/different/status/3",
        text: "dropped because the handle does not match",
      },
    ],
    outbound: {
      publishes: true,
      drafts: [{ id: "d1", text: "local draft only", created_at: null }],
    },
  });
  assert.equal(status.status, "synced");
  assert.equal(status.handle, "snapshot_handle");
  assert.equal(status.posts.length, 1);
  assert.equal(status.posts[0].url, "https://x.com/snapshot_handle/status/99");
  assert.equal(status.posts[0].text, "public snapshot line");
  assert.equal(status.outbound.publishes, false);
  assert.equal(status.outbound.drafts[0].text, "local draft only");
  assert.equal(xSummary(status).post_count, 1);
});

test("a documented handle with no posts stays synced and does not invent a post", () => {
  const status = normalizeXStatus({ handle: "snapshot_handle", posts: [], status: "synced" });
  assert.equal(status.status, "synced");
  assert.equal(status.handle, "snapshot_handle");
  assert.deepEqual(status.posts, []);
  assert.equal(xSummary(status).post_count, 0);
  assert.equal(status.outbound.publishes, false);
});

test("the empty document is the not-yet-synced schema", () => {
  const status = emptyXStatus();
  assert.equal(status.status, "not_synced");
  assert.equal(status.handle, null);
  assert.deepEqual(status.posts, []);
  assert.equal(normalizeXStatus(null).reason, "handle_not_documented");
});
