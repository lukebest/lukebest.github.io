import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ensurePublicXMemory, plannedWritePaths } from "./public-signals.mjs";

const files = ["SCHEMA.md"];

const publicRepos = [
  "AI_infra_LLM_wiki",
  "ArchTeam",
  "LispCircuit",
  "Vibe-UB",
  "Vibe-UB-Switch",
  "agentic_circuit_optimizer",
  "ai-infra-book",
  "booksim2",
  "chia",
  "codex",
  "deepseek-harness",
  "DeepTutor",
  "dsh-plugin-profile-sync",
  "dsh-wordlink",
  "dyn_latency",
  "easyread",
  "everyone-can-use-english",
  "gap-urgenet",
  "grokbot-field-notes",
  "guizang-ppt-skill",
  "hccl",
  "lukebest.github.io",
  "normative_language",
  "omarcs",
  "omarsync",
  "omartwins",
  "openbilibili-go-common",
  "PaperQuay",
  "pyCircuit",
  "rtl-agent-team",
  "ul-unas",
  "uvm-python",
  "wafer3d",
  "weread.koplugin",
];

const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

const isoTimestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

function withoutCopiedPostText(text, snapshot) {
  let rest = text;
  for (const post of snapshot.posts ?? []) {
    if (typeof post.text === "string" && post.text.length > 0) rest = rest.split(post.text).join("");
  }
  return rest;
}

function fetchedAtValues(section) {
  return [...section.matchAll(/^- fetched_at: (.+)$/gm)].map((match) => match[1]);
}

function statusUrls(text) {
  return [...text.matchAll(/https:\/\/x\.com\/Luke_Shanks_Liu\/status\/\d+/g)].map((match) => match[0]);
}

test("recent_memory is a workflow draft of public activity, not a personality file", () => {
  const text = readFileSync(new URL("../brain/recent_memory.md", import.meta.url), "utf8");
  const activity = JSON.parse(readFileSync(new URL("../public/neural-status.json", import.meta.url), "utf8"));
  const snapshot = JSON.parse(readFileSync(new URL("../public/x-status.json", import.meta.url), "utf8"));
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
  assert.match(text, /^- drafts: none$/m);
  assert.match(text, /^## Not written$/m);
  const xHeading = text.indexOf("## Public X posts");
  assert.ok(xHeading > 0);
  assert.match(activity.fetched_at, isoTimestamp);
  assert.match(snapshot.fetched_at, isoTimestamp);
  assert.deepEqual(fetchedAtValues(text.slice(0, xHeading)), [activity.fetched_at]);
  assert.deepEqual(fetchedAtValues(text.slice(xHeading)), [snapshot.fetched_at]);
  assert.match(text, /yzddmr6\/onepluspad-2pro-macos/);
  assert.match(text, /lukebest\/omarsync/);
  assert.match(text, /nice angle！/);
  assert.match(text, /More agents in an autoresearch loop mostly buy wall-clock time\./);
  assert.match(text, /The Stradivarius Myth: Why World-Class Soloists and Concert Hall Audiences Prefer Modern Violins in /);
  assert.match(text, /Antigravity SUCKS!!!/);
  assert.match(text, /human-in-the-loop/);
  assert.match(text, /DFlash speculative decoding/);
  assert.match(text, /carbon-based SLM/);
  assert.match(text, /MUFU\.EX2/);
  assert.match(text, /If JEPA solved, the story of HBM and DDR will be end\./);
  assert.match(text, /Deepseek need a Naming Engineer\./);
  assert.match(text, /Caching an agent's history makes re-reading it nearly free\./);
  assert.match(text, /6 J per call/);
  assert.match(text, /Distributed Shared Memory \(DSMEM\)/);
  assert.match(text, /My Gemini quota is collecting dust while my Antigravity quota is on life support\./);
  assert.match(text, /US20260330199A1/);
  assert.match(text, /CloudMatrix 384/);
  assert.match(text, /arXiv:2612\.13801/);
  assert.match(text, /What a insane issues\.\.\./);
  assert.match(text, /raw floorsweeping broke SKU uniformity/);
  assert.match(text, /https:\/\/t\.co\/qqB5PUilj5/);
  assert.match(text, /hardware-pipelined dataflow machine/);
  assert.match(text, /gpt ada, opus 5\.6, everything in tech is over/);
  assert.match(text, /US 2026\/0310750 A1/);
  assert.match(text, /US 2025\/0358091 A1/);
  assert.match(text, /at the exact same time\./);
  assert.match(text, /US 12,519,544 B2/);
  assert.match(text, /Spectrum-X Photonics/);
  assert.match(text, /US 2026\/0037134 A1/);
  assert.match(text, /72-GPU NVLink domains/);
  assert.match(text, /US 2026\/0203103 A1/);
  assert.match(text, /Mixture-of-Experts \(MoE\) cuts FLOPs per token/);
  assert.match(text, /embodied AI edge chips/);
  assert.match(text, /Ever wondered how Attention actually runs on Huawei Ascend 950/);
  assert.match(text, /Ascend Cluster 3D Interactive Lab/);
  assert.match(text, /DeepSeek V4.1 MoE teaching code/);
  assert.match(text, /Everyone thinks of a GPU as a pure 32-wide parallel vector machine/);
  assert.match(text, /US 12,405,801 B2/);
  assert.match(text, /scalarizing SIMT warp instructions/);
  assert.match(text, /96.9% of the vector pipe idle/);
  assert.match(text, /NVIDIA's CUDA moat is going to erode faster than most people expect/);
  assert.match(text, /CUDA, cuBLAS, Triton/);
  assert.match(text, /what does NVIDIA actually have left/);
  assert.match(text, /Spec sheets sell 67 TOPS on an 8 GB edge board/);
  assert.match(text, /450M VLA takes 4.2 GB/);
  assert.match(text, /Edge robotics is a memory problem disguised as a TOPS contest/);
  assert.match(text, /Most people think of AI accelerators in terms of FLOPs/);
  assert.match(text, /dense contiguous access versus sparse Gather\/Scatter/);
  assert.match(text, /mem\[idx\[i\]\]/);
  assert.match(text, /waiting on scattered HBM reads/);
  assert.doesNotMatch(text, /Required changes:/);
  assert.deepEqual(statusUrls(text), snapshot.posts.map((post) => post.url));
  assert.doesNotMatch(text, /2138107163793052053/);
  assert.doesNotMatch(text, /2138107201789309368/);
  assert.doesNotMatch(text, /2130347946784981024/);
  assert.doesNotMatch(text, /2130921102885146694/);
  assert.doesNotMatch(text, /2130844622012522718/);
  assert.doesNotMatch(text, /2131210399651696647/);
  assert.doesNotMatch(text, /2131209762855682188/);
  assert.doesNotMatch(text, /2132406868266176727/);
  assert.doesNotMatch(text, /2132405913990697038/);
  assert.doesNotMatch(text, /2132292350374220084/);
  assert.doesNotMatch(text, /2133012812997841144/);
  assert.doesNotMatch(text, /2133750990952411494/);
  assert.doesNotMatch(text, /2133751061320245291/);
  assert.doesNotMatch(text, /2133751095172493353/);
  assert.doesNotMatch(text, /handle: not documented in this repository/);
  assert.doesNotMatch(text, /snapshot_handle/);
  assert.match(text, /lukebest/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /Shenzhen|深圳/);
  assert.doesNotMatch(text, /\bLiu\b|刘/);
  assert.doesNotMatch(withoutCopiedPostText(text, snapshot), /I think|in my opinion|catchphrase|my favorite/i);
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
  assert.match(text, /## 2026-12-06/);
  assert.match(text, /fetched_at: 2026-12-06T13:40:14Z/);
  assert.match(text, /## 2026-12-07/);
  assert.match(text, /fetched_at: 2026-12-07T13:43:23Z/);
  assert.match(text, /## 2026-12-08/);
  assert.match(text, /fetched_at: 2026-12-08T13:44:23Z/);
  assert.match(text, /## 2026-12-09/);
  assert.match(text, /fetched_at: 2026-12-09T13:33:30Z/);
  assert.match(text, /## 2026-12-10/);
  assert.match(text, /fetched_at: 2026-12-10T13:42:20Z/);
  assert.match(text, /## 2026-12-11/);
  assert.match(text, /fetched_at: 2026-12-11T13:35:00Z/);
  assert.match(text, /## 2026-12-12/);
  assert.match(text, /fetched_at: 2026-12-12T13:36:00Z/);
  assert.match(text, /## 2026-12-14/);
  assert.match(text, /fetched_at: 2026-12-14T13:43:39\.310Z/);
  assert.match(text, /## 2026-12-15/);
  assert.match(text, /fetched_at: 2026-12-15T13:39:13\.213Z/);
  assert.match(text, /## 2026-12-16/);
  assert.match(text, /fetched_at: 2026-12-16T13:38:46\.789Z/);
  assert.match(text, new RegExp(`^## ${snapshot.fetched_at.slice(0, 10)}$`, "m"));
  assert.equal(fetchedAtValues(text).includes(snapshot.fetched_at), true);
  assert.match(text, /posts in this snapshot: 55/);
  assert.match(text, /posts in this snapshot: 59/);
  assert.match(text, /posts in this snapshot: 63/);
  assert.match(text, /posts in this snapshot: 68/);
  assert.match(text, /posts in this snapshot: 72/);
  assert.match(text, /posts in this snapshot: 73/);
  assert.match(text, new RegExp(`^- posts in this snapshot: ${posts.length}$`, "m"));
  assert.match(text, /nice angle！/);
  assert.match(text, /MAI Code 2\.1/);
  assert.match(text, /Vera Rubin NVL72/);
  assert.match(text, /Stradivarius/);
  assert.match(text, /blockReadsOutsideWorkingDirectories/);
  assert.match(text, /Infire/);
  assert.match(text, /#DeepSeekIPO/);
  assert.match(text, /Antigravity SUCKS!!!/);
  assert.match(text, /human-in-the-loop/);
  assert.match(text, /DFlash speculative decoding/);
  assert.match(text, /latent vectors/);
  assert.match(text, /carbon-based SLM/);
  assert.match(text, /MUFU\.EX2/);
  assert.match(text, /If JEPA solved/);
  assert.match(text, /Naming Engineer/);
  assert.match(text, /6 J per call/);
  assert.match(text, /GPU energy only/);
  assert.match(text, /Distributed Shared Memory \(DSMEM\)/);
  assert.match(text, /2610\.37466v1/);
  assert.match(text, /Gemini and Antigravity quotas/);
  assert.match(text, /US20260330199A1/);
  assert.match(text, /CloudMatrix 384/);
  assert.match(text, /arXiv:2612\.13801/);
  assert.match(text, /What a insane issues\.\.\./);
  assert.match(text, /raw floorsweeping broke SKU uniformity/);
  assert.match(text, /You just need to sleep/);
  assert.match(text, /hardware-pipelined dataflow machine/);
  assert.match(text, /gpt ada, opus 5\.6, everything in tech is over/);
  assert.match(text, /US 2026\/0310750 A1/);
  assert.match(text, /US 2025\/0358091 A1/);
  assert.match(text, /at the exact same time\./);
  assert.match(text, /US 12,519,544 B2/);
  assert.match(text, /Spectrum-X Photonics/);
  assert.match(text, /US 2026\/0037134 A1/);
  assert.match(text, /72-GPU NVLink domains/);
  assert.match(text, /US 2026\/0203103 A1/);
  assert.match(text, /Mixture-of-Experts \(MoE\) cuts FLOPs per token/);
  assert.match(text, /embodied AI edge chips/);
  assert.match(text, /Ever wondered how Attention actually runs on Huawei Ascend 950/);
  assert.match(text, /Ascend Cluster 3D Interactive Lab/);
  assert.match(text, /DeepSeek V4.1 MoE teaching code/);
  assert.match(text, /Everyone thinks of a GPU as a pure 32-wide parallel vector machine/);
  assert.match(text, /US 12,405,801 B2/);
  assert.match(text, /US 2025\/0383879 A1/);
  assert.match(text, /scalarizing SIMT warp instructions/);
  assert.match(text, /96.9% of the vector pipe idle/);
  assert.match(text, /NVIDIA's CUDA moat is going to erode faster than most people expect/);
  assert.match(text, /CUDA, cuBLAS, Triton/);
  assert.match(text, /what does NVIDIA actually have left/);
  assert.match(text, /Spec sheets sell 67 TOPS on an 8 GB edge board/);
  assert.match(text, /450M VLA takes 4.2 GB/);
  assert.match(text, /Edge robotics is a memory problem disguised as a TOPS contest/);
  assert.match(text, /Most people think of AI accelerators in terms of FLOPs/);
  assert.match(text, /dense contiguous access versus sparse Gather\/Scatter/);
  assert.match(text, /mem\[idx\[i\]\]/);
  assert.match(text, /waiting on scattered HBM reads/);
  assert.doesNotMatch(text, /Required changes:/);
  assert.match(text, /posts in this snapshot: 85/);
  assert.match(text, /posts in this snapshot: 86/);
  assert.match(text, /posts in this snapshot: 87/);
  assert.match(text, /posts in this snapshot: 89/);
  assert.match(text, /posts in this snapshot: 90/);
  assert.match(text, /posts in this snapshot: 91/);
  assert.match(text, /posts in this snapshot: 93/);
  assert.match(text, /posts in this snapshot: 94/);
  assert.match(text, /无所适从/);
  assert.match(text, /大概等了多久/);
  assert.match(text, /views\.md/);
  assert.match(text, /does not record that line as a nationality/);
  assert.match(text, /not a confirmed identity/);
  assert.deepEqual([...statusUrls(text)].sort(), posts.map((post) => post.url).sort());
  assert.doesNotMatch(text, /2130347946784981024/);
  assert.doesNotMatch(text, /2130921102885146694/);
  assert.doesNotMatch(text, /2130844622012522718/);
  assert.doesNotMatch(text, /2131210399651696647/);
  assert.doesNotMatch(text, /2131209762855682188/);
  assert.doesNotMatch(text, /2132406868266176727/);
  assert.doesNotMatch(text, /2132405913990697038/);
  assert.doesNotMatch(text, /2132292350374220084/);
  assert.doesNotMatch(text, /2133012812997841144/);
  assert.doesNotMatch(text, /2133750990952411494/);
  assert.doesNotMatch(text, /2133751061320245291/);
  assert.doesNotMatch(text, /2133751095172493353/);
  assert.doesNotMatch(text, /2138107163793052053/);
  assert.doesNotMatch(text, /2138107201789309368/);
  for (const post of posts) {
    assert.equal(text.includes(post.url), true, post.id);
    assert.equal(text.includes(post.created_at), true, post.id);
  }
  assert.doesNotMatch(text, /shenzhen|深圳|\bLiu\b|刘/i);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(withoutCopiedPostText(text, snapshot), /I think|in my opinion|catchphrase|my favorite/i);
  assert.equal(ensurePublicXMemory(text, snapshot), text);
});

test("schema records the sourced drafts and does not let sync rewrite them", () => {
  const text = readFileSync(new URL("../brain/SCHEMA.md", import.meta.url), "utf8");
  assert.match(text, /status:\s*stub/);
  assert.match(text, /WAITING FOR LUKE/);
  assert.match(text, /luke-request:2026-12-05/);
  assert.match(text, /Later syncs must not write or rewrite `tech_stack\.md`, `projects\.md`, `voice\.md`, or `views\.md`/);
  assert.match(text, /The exceptions are rule 8 and rule 9/);
  assert.match(text, /are not empty stubs after the 2026-12-05 asks/);
  assert.doesNotMatch(text, /stay empty on purpose/);
  assert.doesNotMatch(text, /`voice\.md`, `projects\.md`, and `tech_stack\.md` stay stubs until Luke writes them or asks/);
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
    "2129182700540223978",
    "2129106612690497671",
    "2129103282966827028",
    "2129102638772109631",
    "2129102531527876777",
    "2128855078241280271",
    "2129554378520666526",
    "2129410171545985443",
    "2129904028561903768",
    "2129891897367798187",
    "2129887293427376171",
    "2129886641389256823",
    "2129845167662522680",
    "2129771216143831191",
    "2129754495253184652",
    "2129754337450889659",
    "2130277097461686629",
    "2130219575782633891",
    "2130184290214531408",
    "2130131569247654079",
    "2130114552088199511",
    "2130111268555981187",
    "2130654418999849113",
    "2130562916227355078",
    "2130547017634152681",
    "2130506923401486550",
    "2130502882319602077",
    "2130481213085548849",
    "2130346726892646517",
    "2130329837126746463",
    "2130319474767376441",
    "2131017499949023260",
    "2131015892624617963",
    "2130920581017255944",
    "2130844533739205049",
    "2130831743204851903",
    "2131290646665200054",
    "2131280480595304648",
    "2131277477951762720",
    "2131209552934969393",
    "2131710554351788542",
    "2131709227756605866",
    "2131668929668166121",
    "2131647279442559392",
    "2132408338050879555",
    "2132405674718204107",
    "2132311127493402719",
    "2132292224947732559",
    "2132287248154624079",
    "2132673806556946505",
    "2132665373246021774",
    "2132505838489366703",
    "2132481383159189565",
    "2133009322409922898",
    "2133499688943022476",
    "2133762991262990779",
    "2133750928641855571",
    "2134112344196485414",
    "2133948188599922904",
    "2134619055827169581",
    "2134873110117818597",
    "2135314250797322581",
    "2135195649272598881",
    "2135195359165215206",
    "2135568754159559015",
    "2135919727696658935",
    "2136279107382219165",
    "2136744397727502725",
    "2137469753086394626",
    "2137491370113950019",
    "2137841523857457599",
    "2138107070855725446",
    "2138459079194632248",
    "2138559523841310877",
    "2138994802004041952",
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

function readBrain(name) {
  return readFileSync(new URL(`../brain/${name}`, import.meta.url), "utf8");
}

function assertDraftFrontmatter(text) {
  assert.match(text, /^---\n[\s\S]*?\n---\n/);
  assert.match(text, /status:\s*draft/);
  assert.doesNotMatch(text, /status:\s*active/);
  assert.doesNotMatch(text, /status:\s*stub/);
  assert.match(text, /asserted_by:\s*luke-request:2026-12-05/);
  assert.doesNotMatch(text, /workflow:sync-public-activity/);
  assert.doesNotMatch(text, /WAITING FOR LUKE/);
  assert.match(text, /以后的 X 同步或 GitHub 同步不得重写本文件/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /shenzhen|深圳|\bLiu\b|刘/i);
  assert.doesNotMatch(text, /芯片创业|技术合伙人|前 AI 时代|土耳其|认知扩展/);
  assert.doesNotMatch(text, /2128312786342355262/);
  assert.doesNotMatch(text, /omarchy-config/);
}

function assertOnlyPublicLukebestRepos(text) {
  const slugs = new Set();
  for (const match of text.matchAll(/github\.com\/lukebest\/([A-Za-z0-9._-]+)/g)) slugs.add(match[1]);
  for (const match of text.matchAll(/api\.github\.com\/repos\/lukebest\/([A-Za-z0-9._-]+)/g)) slugs.add(match[1]);
  for (const slug of slugs) assert.equal(publicRepos.includes(slug), true, slug);
}

test("tech_stack.md is a one-time sourced draft and not a professional stack", () => {
  const text = readBrain("tech_stack.md");
  assertDraftFrontmatter(text);
  assert.match(text, /2026-12-05T07:24:58Z/);
  assert.match(text, /https:\/\/api\.github\.com\/users\/lukebest\/repos\?type=public&per_page=100/);
  assert.match(text, /2026-12-04T09:37:02Z/);
  assert.match(text, /不是完整技术栈/);
  assert.match(text, /不是雇主/);
  assert.match(text, /不是居住地/);
  assert.match(text, /不把这三种语言写成本人的技术栈/);
  for (const language of ["TypeScript", "C++", "HTML", "JavaScript", "Racket", "Python", "Shell", "Lua", "Go", "Verilog"]) {
    assert.equal(text.includes(language), true, language);
  }
  assert.match(text, /vite build/);
  assert.match(text, /数字孪生/);
  for (const id of ["2126692964718027073", "2126680655266451702", "2126633737131807140", "2127786157568368859", "2128388085352370319", "2127335408912736357", "2126531391886332109", "2126301566806143385"]) {
    assert.equal(text.includes(`https://x.com/Luke_Shanks_Liu/status/${id}`), true, id);
  }
  assertOnlyPublicLukebestRepos(text);
  assert.equal(plannedWritePaths().includes("brain/tech_stack.md"), false);
});

test("projects.md lists the public repos from the 2026-12-05 listing", () => {
  const text = readBrain("projects.md");
  assertDraftFrontmatter(text);
  assert.match(text, /2026-12-05T07:24:58Z/);
  assert.match(text, /https:\/\/api\.github\.com\/users\/lukebest\/repos\?type=public&per_page=100/);
  assert.match(text, /## A\. 原创公开仓库/);
  assert.match(text, /## B\. 公开 fork/);
  assert.match(text, /不把这些 fork 写成 Luke 的原创产品/);
  assert.equal((text.match(/fork: false/g) || []).length, 14);
  assert.equal((text.match(/fork: true/g) || []).length, 20);
  assert.match(text, /a ub controller via vibe coding/);
  assert.match(text, /没有进一步的公开描述/);
  assert.match(text, /没有公开描述/);
  assert.match(text, /HTTP 451/);
  assert.match(text, /Lightweight coding agent that runs in your terminal/);
  for (const name of publicRepos) {
    assert.equal(text.includes(`https://github.com/lukebest/${name}`), true, name);
  }
  assertOnlyPublicLukebestRepos(text);
  for (const path of ["brain/tech_stack.md", "brain/projects.md", "brain/voice.md", "brain/views.md"]) {
    assert.equal(plannedWritePaths().includes(path), false, path);
  }
});

test("voice.md records observable public-post style and not a manifesto", () => {
  const text = readBrain("voice.md");
  assertDraftFrontmatter(text);
  assert.match(text, /2026-12-04T09:37:02Z/);
  assert.match(text, /不是人格宣言/);
  assert.match(text, /不把任何一句收成口头禅/);
  assert.match(text, /终端皮肤上的机器口吻不是本文件/);
  assert.match(text, /Impotence is the greatest blessing a middle-aged man can have/);
  assert.match(text, /see you again~~~~~/) ;
  assert.match(text, /降智的前提是他得有智/);
  for (const id of ["2127782708663439502", "2126184259492978720", "2127919396756795514", "2127812579951309233", "2126680655266451702", "2126301566806143385", "2128306544253219022", "2126182311456915498", "2126692964718027073", "2127786157568368859"]) {
    assert.equal(text.includes(`https://x.com/Luke_Shanks_Liu/status/${id}`), true, id);
  }
  const snapshot = JSON.parse(readFileSync(new URL("../public/x-status.json", import.meta.url), "utf8"));
  for (const id of ["2127782708663439502", "2126184259492978720", "2127919396756795514", "2127812579951309233", "2126680655266451702", "2126301566806143385", "2128306544253219022", "2126182311456915498", "2126692964718027073", "2127786157568368859"]) {
    const post = snapshot.posts.find((item) => item.id === id);
    assert.equal(text.includes(post.created_at), true, id);
  }
  assert.match(text, /一个用 Racket 实现的硬件编译器/);
  assertOnlyPublicLukebestRepos(text);
  assert.equal(plannedWritePaths().includes("brain/voice.md"), false);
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
