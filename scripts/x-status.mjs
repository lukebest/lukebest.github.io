/**
 * Public X snapshot schema.
 * This module does not call X, does not read an X token, and does not publish.
 * A missing or undocumented handle stays not_synced. Posts are copied only
 * from a snapshot file the caller already has. Nothing here invents a handle.
 */

export function emptyXStatus() {
  return {
    schema: 1,
    kind: "x-public-posts",
    status: "not_synced",
    handle: null,
    profile_url: null,
    fetched_at: null,
    source: null,
    reason: "handle_not_documented",
    posts: [],
    outbound: {
      mode: "draft_only",
      publishes: false,
      drafts: [],
    },
  };
}

function cleanHandle(value) {
  if (typeof value !== "string") return null;
  const bare = value.trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9_]{1,15}$/.test(bare)) return null;
  return bare;
}

function clip(text, max) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!value) return "";
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1)}…`;
}

function postUrl(url, handle) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (parsed.hostname !== "x.com" && parsed.hostname !== "twitter.com") return null;
  const match = parsed.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/(\d+)/);
  if (!match) return null;
  if (handle && match[1].toLowerCase() !== handle.toLowerCase()) return null;
  return `https://x.com/${match[1]}/status/${match[2]}`;
}

function profileUrl(url, handle) {
  if (typeof url !== "string" || !url) return `https://x.com/${handle}`;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return `https://x.com/${handle}`;
    if (parsed.hostname !== "x.com" && parsed.hostname !== "twitter.com") return `https://x.com/${handle}`;
    if (parsed.pathname.replace(/^\//, "").toLowerCase() !== handle.toLowerCase()) return `https://x.com/${handle}`;
    return `https://x.com/${handle}`;
  } catch {
    return `https://x.com/${handle}`;
  }
}

function normalizeDrafts(raw) {
  if (!Array.isArray(raw)) return [];
  const drafts = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const text = clip(item.text, 240);
    if (!text) continue;
    drafts.push({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim().slice(0, 64) : `draft-${drafts.length + 1}`,
      text,
      created_at: typeof item.created_at === "string" ? item.created_at : null,
    });
    if (drafts.length >= 8) break;
  }
  return drafts;
}

/**
 * Keep a supplied public snapshot. Drop anything that is not a public post
 * URL for the documented handle. Force outbound publishing off.
 * Post text is copied as stored: note tweets stay whole, and later posts
 * are not dropped to fit a card. If the handle is absent, posts are dropped
 * instead of implying an account.
 */
function postText(value) {
  return typeof value === "string" ? value : "";
}

export function normalizeXStatus(raw) {
  const drafts = normalizeDrafts(raw?.outbound?.drafts ?? raw?.drafts);
  const handle = cleanHandle(raw?.handle);
  if (!handle) {
    return {
      ...emptyXStatus(),
      outbound: { mode: "draft_only", publishes: false, drafts },
    };
  }

  const posts = [];
  const seen = new Set();
  for (const item of Array.isArray(raw?.posts) ? raw.posts : []) {
    if (!item || typeof item !== "object") continue;
    const url = postUrl(item.url, handle);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    posts.push({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim().slice(0, 64) : url,
      url,
      created_at: typeof item.created_at === "string" ? item.created_at : null,
      text: postText(item.text),
    });
  }

  return {
    schema: 1,
    kind: "x-public-posts",
    status: "synced",
    handle,
    profile_url: profileUrl(raw?.profile_url, handle),
    fetched_at: typeof raw?.fetched_at === "string" ? raw.fetched_at : null,
    source: typeof raw?.source === "string" ? clip(raw.source, 180) : null,
    reason: null,
    posts,
    outbound: { mode: "draft_only", publishes: false, drafts },
  };
}

export function xSummary(status) {
  const synced = status?.status === "synced" && status.handle;
  return {
    schema: 1,
    status: synced ? "synced" : "not_synced",
    handle: synced ? status.handle : null,
    reason: synced ? null : status?.reason || "handle_not_documented",
    post_count: synced ? (status.posts?.length ?? 0) : 0,
    outbound: "draft_only",
    publishes: false,
  };
}
