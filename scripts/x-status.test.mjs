import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

test("note text and posts beyond a card row are kept whole", () => {
  const note = `line one\n\n${"详细".repeat(200)}`;
  const posts = Array.from({ length: 9 }, (_, index) => ({
    id: String(index + 1),
    url: `https://x.com/snapshot_handle/status/${index + 1}`,
    created_at: "2026-12-01T00:00:00Z",
    text: index === 8 ? note : `post ${index + 1}`,
  }));
  const status = normalizeXStatus({
    handle: "@snapshot_handle",
    posts,
    outbound: { publishes: true, mode: "draft_only", drafts: [] },
  });
  assert.equal(status.posts.length, 9);
  assert.equal(status.posts[8].text, note);
  assert.equal(status.posts[8].text.length > 280, true);
  assert.equal(status.outbound.publishes, false);
  assert.equal(status.outbound.mode, "draft_only");
  assert.equal(xSummary(status).post_count, 9);
});

test("the committed public snapshot is the synced Luke_Shanks_Liu file", () => {
  const raw = JSON.parse(readFileSync(new URL("../public/x-status.json", import.meta.url), "utf8"));
  const status = normalizeXStatus(raw);
  assert.equal(raw.schema, 1);
  assert.equal(raw.kind, "x-public-posts");
  assert.equal(status.status, "synced");
  assert.equal(status.handle, "Luke_Shanks_Liu");
  assert.equal(status.profile_url, "https://x.com/Luke_Shanks_Liu");
  assert.equal(status.reason, null);
  assert.equal(status.source, "x_api:get_users_posts");
  assert.equal(raw.fetched_at, "2026-12-10T13:42:20Z");
  assert.equal(status.posts.length, 55);
  assert.equal(status.posts[0].id, "2131017499949023260");
  assert.deepEqual(
    status.posts.slice(0, 9).map((post) => post.id),
    [
      "2131017499949023260",
      "2131015892624617963",
      "2130920581017255944",
      "2130844533739205049",
      "2130831743204851903",
      "2130654418999849113",
      "2130562916227355078",
      "2130547017634152681",
      "2130506923401486550",
    ],
  );
  assert.equal(status.posts.some((post) => post.id === "2130347946784981024"), false);
  assert.equal(status.posts.some((post) => post.id === "2130921102885146694"), false);
  assert.equal(status.posts.some((post) => post.id === "2130844622012522718"), false);
  assert.equal(raw.posts.some((post) => String(post.text).includes("Guangzhou, China also has a large Black population")), false);
  assert.deepEqual(
    status.posts.map((post) => post.text),
    raw.posts.map((post) => post.text),
  );
  assert.deepEqual(
    status.posts.map((post) => post.url),
    raw.posts.map((post) => post.url),
  );
  const harness = status.posts.find((post) => post.id === "2126680655266451702");
  const neon = status.posts.find((post) => post.id === "2126301566806143385");
  const article = status.posts.find((post) => post.id === "2129102531527876777");
  const anthropic = status.posts.find((post) => post.id === "2129554378520666526");
  const brussels = status.posts.find((post) => post.id === "2129410171545985443");
  const brainArticle = status.posts.find((post) => post.id === "2129754337450889659");
  const shortNvidia = status.posts.find((post) => post.id === "2129887293427376171");
  const quote = status.posts.find((post) => post.id === "2130319474767376441");
  const nice = status.posts.find((post) => post.id === "2131017499949023260");
  const tela = status.posts.find((post) => post.id === "2131015892624617963");
  const trace = status.posts.find((post) => post.id === "2130920581017255944");
  const blue = status.posts.find((post) => post.id === "2130844533739205049");
  const exa = status.posts.find((post) => post.id === "2130831743204851903");
  const braess = status.posts.find((post) => post.id === "2130481213085548849");
  const correct = status.posts.find((post) => post.id === "2130506923401486550");
  assert.equal(article.text.includes("进化的“能源墙”"), true);
  assert.equal(article.text.includes("https://t.co/cF3gZmMvFT"), true);
  assert.equal(article.text.length > 280, true);
  assert.equal(anthropic.text.includes("Peak hypocrisy"), true);
  assert.equal(anthropic.text.length > 280, true);
  assert.equal(brussels.text.includes("布鲁塞尔效应"), true);
  assert.equal(brussels.text.includes("https://t.co/ptldl9gYoL"), true);
  assert.equal(brussels.text.length > 280, true);
  assert.equal(brainArticle.text.includes("Your Brain’s PR Department: Why Reason Follows Action"), true);
  assert.equal(brainArticle.text.length > 280, true);
  assert.equal(shortNvidia.text, "I think everyone should seriously consider shorting Nvidia in 2027–2028.");
  assert.equal(quote.text, "Absolutely right https://t.co/QjAUCEgyTB");
  assert.equal(nice.text, "nice angle！ https://t.co/J38QCojwKt");
  assert.equal(nice.url, "https://x.com/Luke_Shanks_Liu/status/2131017499949023260");
  assert.equal(nice.created_at, "2026-12-10T13:25:39.000Z");
  assert.equal(tela.text.includes("Agents do not connect nodes with wires. They run code."), true);
  assert.equal(tela.text.length > 280, true);
  assert.equal(trace.text.includes("TRACE Act"), true);
  assert.equal(trace.text.length > 280, true);
  assert.equal(blue.text.startsWith('Why Almost Every Ancient Language Invented "Blue" Last\n\n'), true);
  assert.equal(blue.text.endsWith("\n\nhttps://t.co/PavT9YwT79"), true);
  assert.equal(blue.text.length > 280, true);
  assert.equal(exa.text.startsWith("Exa just raised $500M at a $7B valuation"), true);
  assert.equal(exa.text.length > 280, true);
  assert.equal(correct.text, "If something has to be called 'politically correct,' it's usually because it isn't factually correct. What is inherently right doesn't need politics to enforce it.");
  assert.equal(braess.text.startsWith("Braess's Paradox: Why Building a Free, Zero-Delay Shortcut Can Make Everyone's Commute Slower\n\n"), true);
  assert.equal(braess.text.endsWith("\n\nhttps://t.co/aCOsGepbVN"), true);
  assert.equal(braess.text.length > 280, true);
  assert.equal(harness.text.includes("无所适从"), true);
  assert.equal(harness.text.length > 280, true);
  assert.equal(neon.text.includes("大概等了多久"), true);
  assert.equal(neon.text.length > 280, true);
  assert.equal(status.outbound.mode, "draft_only");
  assert.equal(status.outbound.publishes, false);
  assert.deepEqual(status.outbound.drafts, []);
  assert.deepEqual(status.posts, normalizeXStatus(status).posts);
});
