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
  assert.equal(raw.fetched_at, "2026-12-11T13:35:00Z");
  assert.equal(status.posts.length, 59);
  assert.equal(status.posts[0].id, "2131290646665200054");
  assert.deepEqual(
    status.posts.slice(0, 9).map((post) => post.id),
    [
      "2131290646665200054",
      "2131280480595304648",
      "2131277477951762720",
      "2131209552934969393",
      "2131017499949023260",
      "2131015892624617963",
      "2130920581017255944",
      "2130844533739205049",
      "2130831743204851903",
    ],
  );
  assert.equal(status.posts.some((post) => post.id === "2130347946784981024"), false);
  assert.equal(status.posts.some((post) => post.id === "2130921102885146694"), false);
  assert.equal(status.posts.some((post) => post.id === "2130844622012522718"), false);
  assert.equal(status.posts.some((post) => post.id === "2131210399651696647"), false);
  assert.equal(status.posts.some((post) => post.id === "2131209762855682188"), false);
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
  const autoresearch = status.posts.find((post) => post.id === "2131290646665200054");
  const catastrophic = status.posts.find((post) => post.id === "2131280480595304648");
  const mai = status.posts.find((post) => post.id === "2131277477951762720");
  const rubin = status.posts.find((post) => post.id === "2131209552934969393");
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
  assert.equal(
    autoresearch.text,
    "More agents in an autoresearch loop mostly buy wall-clock time.\n\nIn a Meta/Princeton paper on verifier-scored code optimization, a tuned single agent often needed less compute, unless it anchored on one idea.\n\nIf a team wins at equal compute, the solo agent probably got stuck.",
  );
  assert.equal(autoresearch.url, "https://x.com/Luke_Shanks_Liu/status/2131290646665200054");
  assert.equal(autoresearch.created_at, "2026-12-11T07:31:02.000Z");
  assert.equal(
    catastrophic.text,
    "Anthropic just raised its catastrophic-risk rating for automated AI research—models helping train their own successors—from \"low\" to \"uncertain,\" and delayed its next training run until January.\n\nIn a new 60 Minutes excerpt, Dario Amodei took a pointed swipe at leaders from chip and traditional software backgrounds (agreeing when asked if that includes Jensen Huang and Mark Zuckerberg): \"I don't think they understand the nature of these systems, that there's no one specific bug. The issue is that this is a more complex and unpredictable technology.\"\n\nOn the engineering epistemology, he has a real point. Silicon and classical software are designed and decomposable: when something breaks, there is a root cause—a timing violation, a race condition, a bad pointer. Frontier models are grown, not written, and self-referential research loops turn emergent behavior into a feedback system you cannot unit-test away.\n\nThat said, upgrading catastrophic risk to \"uncertain\" and responding by delaying the next training run until January is peak Silicon Valley: we're no longer sure it's safe, so let's circle back after the holidays.",
  );
  assert.equal(catastrophic.url, "https://x.com/Luke_Shanks_Liu/status/2131280480595304648");
  assert.equal(catastrophic.created_at, "2026-12-11T06:50:38.000Z");
  assert.equal(
    mai.text,
    "Microsoft's in-house MAI Code 2.1 just scored 53 on Artificial Analysis's Coding Agent Index (running in GitHub Copilot CLI)—tying OpenAI's GPT-6.2 Astra in Codex at around 52 cents a task on Microsoft's published promo pricing.\n\nThe real signal isn't the tie. It's the delta: +14 points over MAI Code 2, which shipped at Ignite only three weeks ago.\n\nNobody pretrains a new frontier base model in 21 days. A +14 point jump across FrontierCode, Terminal-Bench, and SWE-Atlas in three weeks is what happens when you own the entire vertical loop—GitHub, VS Code, Copilot CLI—and run tight RL post-training directly against your own agent harness.\n\nThe leaderboard is quietly shifting from \"who has the biggest base model\" to \"who controls the cleanest execution environment and trajectory data.\"\n\nAlso, nothing strengthens your hand in an OpenAI partnership like matching their flagship coding model inside your own CLI for half a dollar a task.",
  );
  assert.equal(mai.url, "https://x.com/Luke_Shanks_Liu/status/2131277477951762720");
  assert.equal(mai.created_at, "2026-12-11T06:38:42.000Z");
  assert.equal(
    rubin.text,
    "Meta and NVIDIA just posted a 4x speedup on a Muse Spark Open pretraining workload using early-access Vera Rubin NVL72 racks and open-source TorchTitan—compared against an \"initial\" GB300 NVL72 baseline.",
  );
  assert.equal(rubin.url, "https://x.com/Luke_Shanks_Liu/status/2131209552934969393");
  assert.equal(rubin.created_at, "2026-12-11T02:08:48.000Z");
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
