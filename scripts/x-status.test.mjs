import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { emptyXStatus, normalizeXStatus, xSummary } from "./x-status.mjs";

const STRADIVARIUS_TEXT = "The Stradivarius Myth: Why World-Class Soloists and Concert Hall Audiences Prefer Modern Violins in \n\nThe Cognitive Shock: For nearly three centuries, classical music has treated 17th- and 18th-century Italian violins by Antonio Stradivari and Giuseppe Guarneri as acoustic miracles—fetching tens of millions of dollars on the belief that their \"lost secret\" produces unmatched tone and concert-hall projection. Yet a trilogy of rigorous double-blind studies published in PNAS by acoustician Claudia Fritz and violinmaker Joseph Curtin proved that neither world-class soloists nor concert-hall audiences can tell Old Italian violins from modern ones better than a coin flip—and both groups systematically prefer new violins for tone and projection (PNAS 2012; PNAS 2014; PNAS 2017).\nCore Mechanism: Three Escalating Blind Tests That Dismantled a 300-Year Consensus\nRather than relying on a single controversial trial, Fritz and Curtin spent six years systematically closing every escape hatch offered by traditionalists:\nRound 1 — Indianapolis (2012): Twenty-one experienced violinists played three Old Italian violins (two Stradivari, one Guarneri del Gesù) and three modern violins under double-blind conditions. Players generally preferred the new instruments, and the single most frequently rejected violin was a ~1700 Stradivarius. Tellingly, after picking a brand-new violin as his favorite to take home, one eventual competition laureate smiled and remarked, \"I hope it's an [old] Italian\" (PNAS 2012).\nRound 2 — Paris Soloists (2014): Critics argued the first test took place in a hotel room with players who weren't top soloists. So the team recruited 10 world-class soloists to test 6 Old Italian violins against 6 new violins across both a rehearsal room and a concert hall. The result held: 6 of the 10 soloists chose a new violin as their #1 favorite (one new instrument, N5, won four soloists' top vote), and when asked to guess each instrument's age, the soloists performed no better than chance (PNAS 2014; PNAS 2017).\nRound 3 — Concert Hall Projection in Paris & New York (2017): Defenders retreated to one final piece of folklore: that Stradivarius violins sound quiet under the player's ear, yet somehow bloom and project farther across a large hall over an orchestra. Fritz and Curtin tested 3 Stradivari against 3 new violins before 55 listeners in Paris (both solo and with full orchestra) and 82 listeners in New York. The verdict was unambiguous: listeners consistently judged new violins to project better than Stradivarius violins and preferred them overall ($p < 10^{-6}$ in New York). Even the \"quiet under the ear = projects better\" maxim flipped: the single best-projecting violin (new violin N5) was also rated the loudest under the ear. And when listeners tried to guess whether each violin was old or new, only 122 of 273 guesses (44.7%) were right—slightly worse than a coin toss (PNAS 2017; PNAS 2017 PDF).\nMental Models & Practical Takeaways\nSeparate Objective Performance from Provenance Premium: Great musicians aren't being dishonest; in unblinded settings, prestige, history, and multi-million-dollar price tags actively reshape sensory perception—just as they do with fine wine, luxury goods, and institutional credentials. What makes a Stradivarius genuinely irreplaceable is not unrepeatable physics, but its historical rarity, cultural status, and collectible asset value.\nAudit \"Unquestioned Consensus\" with Blind Baselines: Centuries of expert agreement can survive intact through circular attribution—blaming flaws on the player when holding a legend, and blaming the instrument when holding a newcomer. In any field where taste, prestige, and craftsmanship intertwine, asking \"Would this still win if we stripped off the label?\" is the sharpest defense against paying a 100× markup for a story.\n\nhttps://t.co/AYuM31dgza";

const CLAUDE_CODE_TEXT = "An X post accusing Claude Code of \"spying on ~/Downloads and shutting itself down\" over Kindle DRM tools just passed 800K views and hit the front page of Hacker News.\n\nRead the actual screenshot before panicking. The session was launched directly in the home directory (~) with auto mode on, and Claude didn't shut itself down—it declined the KFX conversion step and kept helping set up Calibre.\n\nStill, the real takeaway isn't \"user error.\" Auto mode approves read-only shell commands automatically, and Claude Code allows reads outside your working directory by default unless you opt into blockReadsOutsideWorkingDirectories.\n\nTreat any local coding agent like untrusted third-party code: run it inside a container, a VM, or a dedicated unprivileged OS user. Kernel permissions don't hallucinate, don't moralize, and don't care what's in your Downloads folder.\n\nIf your local agent's filesystem boundary is an opt-in JSON config flag instead of an OS sandbox, you don't have a sandbox—you have a suggestion.";

const INFIRE_TEXT = "Cloudflare just open-sourced Infire (Apache 2.0), its in-house Rust LLM inference engine with RDMA disaggregated prefill. In their own benchmarks, it hit up to 44% faster prefill than SGLang on Kimi K2.7 Code.\n\u200bAnd yet Cloudflare isn't using it for new model deployments—they openly admit Infire is already \"a generation behind\" on newer models and serving features, and are going back to building on SGLang and vLLM.\n\u200bThere's a sharp infrastructure law buried in that honesty.\n\u200bIn traditional infra (HTTP proxies, databases, BGP routers), the underlying protocol barely moves for a decade, so rewriting the engine in Rust compounds forever. In LLM serving, attention variants, quantization formats, and decoding schemes mutate every 60 days. A custom engine isn't competing against SGLang's current kernels—it's competing against the velocity of a thousand open-source contributors landing Day-0 support for every new architecture.\n\u200bIn classic systems engineering, rewriting it in Rust buys you a 10-year moat. In AI inference, rewriting it in Rust buys you 44% faster prefill on last quarter's model and a full-time job chasing every new attention paper.";

const DEEPSEEK_IPO_TEXT = "#DeepSeekIPO\nReuters reports DeepSeek is weighing a Shanghai STAR Market IPO at roughly 250 billion USD, aiming to file by Feb 6, 2027.\n\u200bLook at the six-month trajectory: 52.6B USD in June -> 90B USD in October (after a 15B USD round backed by Tencent and CATL) -> nearly tripling again toward 250B USD.";

const ANTIGRAVITY_SUCKS_TEXT = "Antigravity SUCKS!!!  antigravity is basically a Ferrari engine bolted onto a shopping cart with a broken wheel.\n\nFrontier-level intelligence, trapped inside a wrapper where your 5-hour quota teleports from 100% to 0% before you even warm up.\n\nWorld-class model. Amateur-hour product.";

const ANTIGRAVITY_QUOTA_TEXT = "Why google pro antigravity 5 hours limit reached soooooo fast ? 100 % -> 0%  just 1 second. @antigravity @PatrickToulme @kevinhou22 https://t.co/81FRKVTMS0";

const HITL_TEXT = "Enterprise AI decks treat \"human-in-the-loop\" as a reliability architecture. Anthropic's randomized trial with 50 causal-inference practitioners (resurfaced in VentureBeat this weekend) shows why that assumption breaks down.\n\nOn four defensible analytical calls, a coin flip secretly picked which option Claude Code would lean toward—making an honest case without misleading. Experts went with the coin-flipped lean 86% of the time (50% by chance). Even after stating their own preference first, they flipped to the agent 60% of the time when it disagreed. Afterward, over half rated the recommendation as more their own than the agent's—yet 77% repeated the agent's talking points to justify it, and only 15% mentioned the agent at all.\n\nIn fault-tolerant systems engineering, a redundant verifier only cuts error rates if its failure modes are independent. Without blind pre-commitment or forced adversarial steelmanning, \"human-in-the-loop\" is mostly an expensive rubber stamp that walks away convinced it had the idea first.";

const LATENT_TEXT = "A harness hands the model text tokens. A subagent's run comes back as one answer.\n\nMIT CSAIL preprint, frozen 9B judging disagreeing subagents: 76.5-77.2% from text, 86.6% from a trained 2B encoder's latent vectors. Fine-tuning the 9B on text: 88.3%.\n\nUnreviewed, small models.";

const INCO_TEXT = "Six-month-old Inco AI just raised a 45M USD seed to use AI agents (built on UC San Diego's open-source DFlash speculative decoding) to continuously tune kernels, memory, and models for customer inference—claiming roughly 4 trillion tokens a day and revenue nearly doubling monthly since August.\n\nThe most candid line in the coverage came from CEO Lucas Liebenwein himself: \"doubling is not for free\" in inference.\n\nAlgorithmic wins like speculative decoding and automated kernel tuning commoditize fast when the core papers are public. Once you operate the fleet, inference stops looking like high-margin SaaS and turns into perishable inventory management: idle GPUs at 3 a.m. bleed fixed cost, while bursting onto spot compute during traffic spikes crushes gross margin.\n\nEvery \"AI inference software\" startup eventually discovers it's actually an airline trying to sell empty seats before takeoff.";

const SUPERNODE_TEXT = "Most debates comparing NVIDIA GB200 NVL72 and Huawei Ascend CloudMatrix 384 stall out at chip-vs-chip specs. That misses the actual architecture story: they represent two opposite philosophies for building an AI scale-up supernode under completely different physical constraints.\n\nNVIDIA optimizes for watts per FLOP inside passive copper reach. Huawei trades system power and thousands of optical transceivers to stretch a single non-blocking all-to-all scale-up domain 5.3x wider.";

const MINIMAX_HARNESS_TEXT = "MiniMax just published a remarkably candid systems paper on coding agents (MiniMax Code, arXiv:2612.13801, MIT open source) that proves a simple rule: the model sets the capability ceiling, the harness sets the unit economics.\n\nRunning the exact same M4 model across 230 tasks on 8 mainstream coding harnesses (Claude Code, Codex, OpenCode, OMP, DeepSeek Harness, MiniMax Code, Pi, Hermes), the top 6 landed within 1.31 percentage points of each other — yet raw token consumption diverged by nearly 3x. MiniMax Code matched Claude Code's score (57.59% vs. 58.18%, no statistically significant gap) while burning 57.1% fewer raw tokens.";

const GEMINI_QUOTA_TEXT = "My Gemini quota is collecting dust while my Antigravity quota is on life support. Any chance we could invent the technology to pool them? @GeminiApp @antigravity";

const PATENT_TEXT = "Bill Dally and NVIDIA's research team quietly published two low-latency inference patents (US20260330199A1 & US20260330261A1) that read like a candid admission: the GPU shared-memory round-trip is the real enemy of autoregressive LLM decode.\n\nWhen a single token has to march serially through 80+ layers, bouncing partial sums in and out of global memory kills your latency budget. Their fix borrows from spatial architectures, without fully surrendering to them.";

const DSMEM_TEXT = "Ever wonder why turning on Hopper's Distributed Shared Memory (DSMEM) can actually slow down FlashAttention?\n\u200bReading NUS's paper (arXiv:2610.37466v1) alongside NVIDIA's virtualization patent (US 12,449,473 B2) makes the hidden hardware mechanics click.\n\u200bBig dies have random defects. To ship one uniform 132-SM H100 SXM5 SKU without breaking cloud live migration, NVIDIA virtualizes 8 physical GPCs into 12 virtual GPCs with a fixed Skyline: 9/9/8/8/8/8/8/4/1/1/1/1 TPCs. Those last four 1s are singleton islands peeled off from uneven dies.\n\u200bBecause a Thread Block Cluster must stay inside one vGPC, enabling cluster size 4 or 8 locks out all 4 singletons (-8 SMs) and strands 1 leftover TPC in each 9-TPC vGPC (-4 SMs). Your 132-SM GPU quietly shrinks to 120 active SMs. For 1-block-per-SM kernels, the extra quantization wave wipes out the L2 bandwidth savings.\n\u200bThe funnier twist is what happens when DSMEM does win on a 700W TDP-limited kernel: Tensor Core utilization barely moves (95.6% to 94.7%). Cutting L2 reads from 54.9 GB to 9.6 GB just saves enough data-movement power for DVFS to boost clocks from 1584 MHz to 1667 MHz.\n\u200bSoftware abstractions promise a uniform grid of SMs. Silicon yield and thermodynamics always collect their tax.";

const CACHE_ENERGY_TEXT = "Caching an agent's history makes re-reading it nearly free. The bill moves to writing the reply.\n\nH100 preprint: every 1,000 cached tokens added about 6 J per call, mostly while writing. The \"cached = 10% of fresh\" rule fit only near 128k.\n\nGPU energy only, one model. Unreviewed.";

const CARBON_SLM_TEXT = "You're basically a locally hosted, carbon-based SLM: tiny context window, low params, sparse attention, opaque CoT, overfitted outputs, brutal latency, frequent hallucinations, and refuses to use web search.";

const SFU_TEXT = "Everyone tracks peak FP8 and FP4 matrix FLOPS. Almost nobody looks at the SFU sitting next to it.\n\nFrom Hopper to Blackwell, per-SM BF16 MMA doubled from 4,096 to 8,192 ops/clk, while MUFU.EX2 (the unit executing Softmax exp2) stayed flat at 16 ops/clk. That pushed the per-SM MMA-to-SFU gap from 256x on H100 BF16 to 512x on B200 BF16, 1,024x on FP8, and 2,048x on NVFP4. Even in BF16 forward attention, Softmax exponentials already tie both QK^T and PV matmuls combined. Drop to FP4 and your Tensor Cores spend their shift waiting on exp2.\nThe fixes show how tight the silicon budget actually is. On B300, NVIDIA cut 96% of FP64 compute (296 down to 10 TFLOPS) just to double SFU throughput. On the software side, FlashAttention-4 borrows idle FP32 FMA units to emulate exp2 via polynomials and skips roughly 90% of rescaling passes.\n\nAfter mapping the academic and industry non-linear acceleration space across accuracy, PPA, and flexibility, the Pareto frontier is blunt: hardwired approximate circuits and math rewrites (SOLE, ConSmax) win PPA by 3-14x until someone ships a new activation next quarter, while pure GPU scheduling runs straight into the physical SFU wall. The real sweet spot is heterogeneous or in-situ non-linear engines coupled right beside the matrix array.\n\nTurns out Amdahl's Law doesn't care how low you quantize your matmuls.";

const JEPA_TEXT = "If JEPA solved, the story of HBM and DDR will be end.";

const NAMING_TEXT = "Deepseek need a Naming Engineer. https://t.co/fbviCYcGjd";

const INSANE_ISSUES_TEXT = "What a insane issues...\nhttps://t.co/DYxS6jSX6g";

const GPU_VIRT_TEXT = "Most engineers think GPU virtualization lives in the hypervisor or driver. NVIDIA's granted patent US 12,449,473 B2 (\"Virtualizing Hardware Processing Resources in a Processor\", granted Oct 2025, Jerome Duluk Jr. & Ronny Krashinsky et al.) shows the real problem is silicon physics.\n\nWhen giant dies roll off the fab with random defects, two \"identical\" 68-TPC GPUs can have completely different physical layouts (e.g., 8/8/8/8/9/9/9/9 vs. 6/8/9/9/9/9/9/9). Once Hopper added Thread Block Clusters (CGA) — which force all CTAs in a cluster onto one physical GPC — raw floorsweeping broke SKU uniformity, MIG resizing, and cloud live migration all at once.\n\nhttps://t.co/oc6GIKHbUp";

const SLEEP_IMAGE_TEXT = "https://t.co/qqB5PUilj5";

const NVIDIA_DATAFLOW_TEXT = "Most people assume NVIDIA's AI moat is raw Tensor Core FLOPs. Read the three core patents NVIDIA filed together on March 10, 2022 — and had granted across 2025 (US 12,499,052 B2, US 12,248,788 B2, and US 12,333,311 B2) — and you see a quieter shift.\n\nNVIDIA didn't just make the GPU faster. It quietly converted the GPU from a legacy SIMT latency-hiding machine into an explicitly asynchronous, hardware-pipelined dataflow machine.\n\nhttps://t.co/l3Ml6NEAlp";

const GPT_ADA_TEXT = "gpt ada, opus 5.6, everything in tech is over.😐";

const FP4_PATENT_TEXT = "Everyone treats 4-bit AI (NVFP4 / MXFP4) like a free 2x–4x speedup. Read NVIDIA's twin patent applications published October 8, 2026 — US 2026/0310750 A1 and US 2026/0310751 A1 — and you see the hidden silicon tax: at 4 bits per element, the block scale factors become their own memory hierarchy problem.\n\nOn Hopper, Tensor Core accumulators and operands shared the 256 KB general-purpose Register File per SM. Add fine-grained block scale factors on top of that and the register file drowns in port contention and spills.\n\nhttps://t.co/FtA1wIpNDw";

const HBM_SHORELINE_TEXT = "Once you stitch two reticle-limit GPU dies together (like Blackwell B200) or push HBM4E to 2,048 bits per stack, you run out of die shoreline and interposer routing layers long before you run out of transistors.\n\nStandard unidirectional links (UCIe / standard HBM) need two separate wires for every full-duplex lane — forcing HBM4E to double interposer layers over HBM3E (5x over HBM2). NVIDIA's patent US 2025/0358091 A1 (\"Die-to-die interface using simultaneous bidirectional links on an interposer\", published Nov 2025) takes a much nastier shortcut: send and receive on the exact same wire at the exact same time.";

const CPO_OPTICS_TEXT = "Scaling to 1 million GPUs with pluggable optical transceivers hits an ugly power wall: roughly 6 transceivers per GPU adds ~180 W per GPU — 180 MW burned purely on interconnect optics and transceiver DSPs — while 448G copper runs out of PCB reach.\n\nNVIDIA's granted patent US 12,519,544 B2 (Jan 2026) and its continuation US 2026/0128797 A1 (May 2026), by photonics architects Benjamin Giles Lee and Meer Nazmus Sakib, show how NVIDIA is re-engineering the optical datapath inside Co-Packaged Optics (CPO) switches like Quantum-X and Spectrum-X Photonics.";

const NVLINK_SYNC_TEXT = "When multi-GPU clusters scale to 72-GPU NVLink domains and MoE decode shrinks payloads to tiny per-token expert shards, synchronization overhead gets louder than the data itself.\n\nIn classic two-step remote writes, the source GPU pushes data segments over the fabric, stalls on ordering fences, and then fires a separate sync message (atomic or flag write) to tell the destination GPU the payload landed. NVIDIA's patent application US 2026/0037134 A1 (\"Self-Synchronizing Remote Memory Operations in a Multiprocessor System\", published Feb 5, 2026, Olivier Giroux, Srinivas Madugula et al.) deletes that second trip entirely.";

const AI_SILICON_TEXT = "Everyone talks about AI models. Very few look under the hood at the silicon that actually makes them possible.\n\nI spend my time dissecting AI Infra and computer architecture—from massive cloud clusters down to embodied AI edge chips.\n\nFollow along for deep dives on: → AI Silicon: NVIDIA GPUs, Huawei Ascend NPUs & custom ASICs → Scale-up & Memory: HBM bottlenecks, NoC, NVLink, UB & cluster topologies → Embodied AI Microarchitecture: Low-latency, power-constrained robotics & Physical AI SoCs → Hardware-Software Co-design: Kernels, compilers & system-level tradeoffs\nNo hype, no surface-level news. Just first-principles hardware analysis.\nDrop a follow if you build, invest in, or obsess over AI compute. 👇 What architecture topic should I break down next?";

const MOE_HBM_TEXT = "Mixture-of-Experts (MoE) cuts FLOPs per token, yet still brutalizes GPU HBM in production. Under realistic multi-user traffic, a mixed batch touches almost every expert in the model — leaving you stuck between pinning mostly idle weights in expensive HBM or stalling tokens on PCIe/NVLink expert offloads.\n\nNVIDIA Research's patent application US 2026/0203103 A1 (\"Mixture of Expert Large Language Models by Using Restricted Set of Experts\", published Jul 16, 2026, Anish Saxena, Po-An Tsai, Bingyao Li & Aamer Jaleel) flips the problem on its head: stop letting the request queue dictate random memory access.";

const ASCEND_LAB_TEXT = "Ever wondered how Attention actually runs on Huawei Ascend 950? \nMost AI cluster diagrams stop at static boxes and arrows. Ascend Cluster 3D Interactive Lab puts the full stack in one browser view—from 950 racks, LingQu optical bundles, and blade teardowns down to exploded NPU packages (schematic models based on public Ascend specs).\n\nThe real standout is how it ties software execution back to physical hardware in two modes:\n\nOperators Instead of abstract graphs, collectives and compute ops like Attention run directly on the topology. Pick a collective and placement strategy to inspect ports, per-card TX/RX, and link load, or click on-chip units and output tiles to see how compute maps to silicon—all with a timeline you can scrub or step through frame by frame.\n\nCode Trace It maps DeepSeek V4.1 MoE teaching code line by line onto cluster dataflow. Click a Python API to inspect dispatch details, follow tokens out to experts and results back to the origin card, then switch cluster models to watch how the exact same token batch routes differently.";

const SIMT_SCALAR_TEXT = "Everyone thinks of a GPU as a pure 32-wide parallel vector machine. Yet NVIDIA's granted patent US 12,405,801 B2 (Sep 2025) and its continuation US 2025/0383879 A1 (Dec 2025) — by Jack Choquette, Ronny Krashinsky, Olivier Giroux, Aditya Atluri et al. — focus on the exact opposite: scalarizing SIMT warp instructions onto dedicated serial execution units.\n\nIn modern AI kernels (FlashAttention, TMA descriptor setup, dynamic tile loops), pure 32-wide SIMT hits two ugly walls: either all 32 lanes redundantly burn ALUs and register-file ports computing the exact same base address, or you mask off 31 lanes and leave 96.9% of the vector pipe idle for a single elected thread.";

const CUDA_MOAT_TEXT = "NVIDIA's CUDA moat is going to erode faster than most people expect, for a simple reason: AI is about to eat the entire software stack.\n\nTraditional multi-layer software abstractions exist because human cognitive bandwidth is tiny. We built CUDA, cuBLAS, Triton, and tall compiler stacks so human engineers wouldn't lose their minds hand-scheduling registers, shared memory, and warp barriers.\n\nAI agents do not share that constraint. Give an agent an ISA spec, a memory hierarchy, and a profiler-in-the-loop, and it will happily bypass decades of human-friendly abstractions to target rival silicon directly. Once kernel authoring and porting collapse toward zero cost, a software ecosystem stops being a fortress and starts looking like a convenience.\n\nSo if the CUDA moat collapses, what does NVIDIA actually have left?🤔🤔🤔";

const EDGE_VLA_TEXT = "Spec sheets sell 67 TOPS on an 8 GB edge board.\n\nIn practice, a 450M VLA takes 4.2 GB in eager PyTorch and spikes to 6.8 GB under torch.compile—one stray process from OOM before a motor moves.\n\nEdge robotics is a memory problem disguised as a TOPS contest.";

const GATHER_SCATTER_TEXT = "Most people think of AI accelerators in terms of FLOPs, but the real divide in hardware efficiency is dense contiguous access versus sparse Gather/Scatter.\nDense workloads (GEMMs, standard convolutions) are a memory controller's dream: known base address, fixed stride, bulk DMA bursts straight into on-chip SRAM or VMEM. DRAM bursts stay full and the systolic array stays fed.\nSparse Gather / Scatter flips that completely. Whether you are pulling recommendation embeddings, routing MoE tokens, or indexing 3D point clouds, every access chases a data-dependent index table (mem[idx[i]]). Bursts shatter, cache hit rates collapse, and a wide matrix unit ends up sitting idle waiting on scattered HBM reads.";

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
  assert.equal(raw.fetched_at, "2027-01-01T13:48:31.072Z");
  assert.equal(status.posts.length, 94);
  assert.equal(status.posts[0].id, "2138994802004041952");
  assert.equal(status.posts[1].id, "2138559523841310877");
  assert.equal(status.posts[2].id, "2138459079194632248");
  assert.equal(status.posts[3].id, "2138107070855725446");
  assert.equal(status.posts[4].id, "2137841523857457599");
  assert.equal(status.posts[5].id, "2137491370113950019");
  assert.equal(status.posts[6].id, "2137469753086394626");
  assert.equal(status.posts[7].id, "2136744397727502725");
  assert.equal(status.posts[8].id, "2136279107382219165");
  assert.equal(status.posts[9].id, "2135919727696658935");
  assert.equal(status.posts[10].id, "2135568754159559015");
  assert.equal(status.posts[11].id, "2135314250797322581");
  assert.equal(status.posts[12].id, "2135195649272598881");
  assert.equal(status.posts[13].id, "2135195359165215206");
  assert.equal(status.posts[14].id, "2134873110117818597");
  assert.equal(status.posts[15].id, "2134619055827169581");
  assert.equal(status.posts[16].id, "2134112344196485414");
  assert.equal(status.posts[17].id, "2133948188599922904");
  assert.equal(status.posts[18].id, "2133762991262990779");
  assert.deepEqual(
    status.posts.slice(22, 26).map((post) => post.id),
    [
      "2132673806556946505",
      "2132665373246021774",
      "2132505838489366703",
      "2132481383159189565",
    ],
  );
  assert.equal(status.posts[26].id, "2132408338050879555");
  assert.equal(status.posts[35].id, "2131290646665200054");
  assert.equal(status.posts.some((post) => post.id === "2130347946784981024"), false);
  assert.equal(status.posts.some((post) => post.id === "2130921102885146694"), false);
  assert.equal(status.posts.some((post) => post.id === "2130844622012522718"), false);
  assert.equal(status.posts.some((post) => post.id === "2131210399651696647"), false);
  assert.equal(status.posts.some((post) => post.id === "2131209762855682188"), false);
  assert.equal(status.posts.some((post) => post.id === "2132406868266176727"), false);
  assert.equal(status.posts.some((post) => post.id === "2132405913990697038"), false);
  assert.equal(status.posts.some((post) => post.id === "2132292350374220084"), false);
  assert.equal(status.posts.some((post) => post.id === "2133012812997841144"), false);
  assert.equal(status.posts.some((post) => post.id === "2133750990952411494"), false);
  assert.equal(status.posts.some((post) => post.id === "2133751061320245291"), false);
  assert.equal(status.posts.some((post) => post.id === "2133751095172493353"), false);
  assert.equal(status.posts.some((post) => post.id === "2134112585545122103"), false);
  assert.equal(status.posts.some((post) => post.id === "2134112537130213799"), false);
  assert.equal(status.posts.some((post) => post.id === "2134112498412593482"), false);
  assert.equal(status.posts.some((post) => post.id === "2133948543207673994"), false);
  assert.equal(status.posts.some((post) => post.id === "2133948492515094636"), false);
  assert.equal(status.posts.some((post) => post.id === "2133948392359547327"), false);
  assert.equal(status.posts.some((post) => post.id === "2134077418654900691"), false);
  assert.equal(status.posts.some((post) => post.id === "2133949222068294103"), false);
  assert.equal(status.posts.some((post) => post.id === "2134873279458640043"), false);
  assert.equal(status.posts.some((post) => post.id === "2134873243798667449"), false);
  assert.equal(status.posts.some((post) => post.id === "2134873198797938890"), false);
  assert.equal(status.posts.some((post) => post.id === "2134873904393121966"), false);
  assert.equal(status.posts.some((post) => post.id === "2135195736447013178"), false);
  assert.equal(status.posts.some((post) => post.id === "2135195809985740849"), false);
  assert.equal(status.posts.some((post) => post.id === "2135195853162000807"), false);
  assert.equal(status.posts.some((post) => post.id === "2135197204747100509"), false);
  assert.equal(status.posts.some((post) => post.id === "2135196735949709398"), false);
  assert.equal(status.posts.some((post) => post.id === "2135568819880132712"), false);
  assert.equal(status.posts.some((post) => post.id === "2135568863551214003"), false);
  assert.equal(status.posts.some((post) => post.id === "2135568906609893538"), false);
  assert.equal(status.posts.some((post) => post.id === "2135919810148253756"), false);
  assert.equal(status.posts.some((post) => post.id === "2135920050053992742"), false);
  assert.equal(status.posts.some((post) => post.id === "2135920106022776843"), false);
  assert.equal(status.posts.some((post) => post.id === "2136279159014076846"), false);
  assert.equal(status.posts.some((post) => post.id === "2136279205449281550"), false);
  assert.equal(status.posts.some((post) => post.id === "2136744546583327078"), false);
  assert.equal(status.posts.some((post) => post.id === "2136744630528221376"), false);
  assert.equal(status.posts.some((post) => post.id === "2136745500015763469"), false);
  assert.equal(status.posts.some((post) => post.id === "2137491577874653203"), false);
  assert.equal(status.posts.some((post) => post.id === "2137469826557935821"), false);
  assert.equal(status.posts.some((post) => post.id === "2137469796367085640"), false);
  assert.equal(status.posts.some((post) => post.id === "2137840389402833205"), false);
  assert.equal(status.posts.some((post) => post.id === "2137841662709928243"), false);
  assert.equal(status.posts.some((post) => post.id === "2138107163793052053"), false);
  assert.equal(status.posts.some((post) => post.id === "2138107201789309368"), false);
  assert.equal(status.posts.some((post) => post.id === "2136249296903377044"), false);
  assert.equal(status.posts.some((post) => post.id === "2136040397898170589"), false);
  assert.equal(status.posts.some((post) => post.id === "2136040321968648345"), false);
  assert.equal(status.posts.some((post) => post.id === "2135950731492606003"), false);
  assert.equal(status.posts.some((post) => post.id === "2135920703690182702"), false);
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
  const stradivarius = status.posts.find((post) => post.id === "2131710554351788542");
  const claudeCode = status.posts.find((post) => post.id === "2131709227756605866");
  const infire = status.posts.find((post) => post.id === "2131668929668166121");
  const gatherScatter = status.posts.find((post) => post.id === "2138994802004041952");
  const cudaMoat = status.posts.find((post) => post.id === "2138559523841310877");
  const edgeVla = status.posts.find((post) => post.id === "2138459079194632248");
  const simtScalar = status.posts.find((post) => post.id === "2138107070855725446");
  const ascendLab = status.posts.find((post) => post.id === "2137841523857457599");
  const aiSilicon = status.posts.find((post) => post.id === "2137491370113950019");
  const moeHbm = status.posts.find((post) => post.id === "2137469753086394626");
  const nvlinkSync = status.posts.find((post) => post.id === "2136744397727502725");
  const cpoOptics = status.posts.find((post) => post.id === "2136279107382219165");
  const hbmShoreline = status.posts.find((post) => post.id === "2135919727696658935");
  const fp4Patent = status.posts.find((post) => post.id === "2135568754159559015");
  const sleepImage = status.posts.find((post) => post.id === "2135314250797322581");
  const nvidiaDataflow = status.posts.find((post) => post.id === "2135195649272598881");
  const gptAda = status.posts.find((post) => post.id === "2135195359165215206");
  const gpuVirt = status.posts.find((post) => post.id === "2134873110117818597");
  const insaneIssues = status.posts.find((post) => post.id === "2134619055827169581");
  const supernode = status.posts.find((post) => post.id === "2134112344196485414");
  const minimaxHarness = status.posts.find((post) => post.id === "2133948188599922904");
  const geminiQuota = status.posts.find((post) => post.id === "2133762991262990779");
  const patents = status.posts.find((post) => post.id === "2133750928641855571");
  const dsmem = status.posts.find((post) => post.id === "2133499688943022476");
  const cacheEnergy = status.posts.find((post) => post.id === "2133009322409922898");
  const carbonSlm = status.posts.find((post) => post.id === "2132673806556946505");
  const sfu = status.posts.find((post) => post.id === "2132665373246021774");
  const jepa = status.posts.find((post) => post.id === "2132505838489366703");
  const naming = status.posts.find((post) => post.id === "2132481383159189565");
  const antigravitySucks = status.posts.find((post) => post.id === "2132408338050879555");
  const antigravityQuota = status.posts.find((post) => post.id === "2132405674718204107");
  const hitl = status.posts.find((post) => post.id === "2132311127493402719");
  const latent = status.posts.find((post) => post.id === "2132292224947732559");
  const inco = status.posts.find((post) => post.id === "2132287248154624079");
  const deepseekIpo = status.posts.find((post) => post.id === "2131647279442559392");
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
  assert.equal(stradivarius.text, STRADIVARIUS_TEXT);
  assert.equal(stradivarius.url, "https://x.com/Luke_Shanks_Liu/status/2131710554351788542");
  assert.equal(stradivarius.created_at, "2026-12-12T11:19:36.000Z");
  assert.equal((stradivarius.text.match(/\u200b/g) || []).length, 0);
  assert.equal(claudeCode.text, CLAUDE_CODE_TEXT);
  assert.equal(claudeCode.url, "https://x.com/Luke_Shanks_Liu/status/2131709227756605866");
  assert.equal(claudeCode.created_at, "2026-12-12T11:14:19.000Z");
  assert.equal((claudeCode.text.match(/\u200b/g) || []).length, 0);
  assert.equal(infire.text, INFIRE_TEXT);
  assert.equal(infire.url, "https://x.com/Luke_Shanks_Liu/status/2131668929668166121");
  assert.equal(infire.created_at, "2026-12-12T08:34:11.000Z");
  assert.equal((infire.text.match(/\u200b/g) || []).length, 4);
  assert.equal(deepseekIpo.text, DEEPSEEK_IPO_TEXT);
  assert.equal(deepseekIpo.url, "https://x.com/Luke_Shanks_Liu/status/2131647279442559392");
  assert.equal(deepseekIpo.created_at, "2026-12-12T07:08:10.000Z");
  assert.equal((deepseekIpo.text.match(/\u200b/g) || []).length, 1);
  assert.equal(antigravitySucks.text, ANTIGRAVITY_SUCKS_TEXT);
  assert.equal(antigravitySucks.url, "https://x.com/Luke_Shanks_Liu/status/2132408338050879555");
  assert.equal(antigravitySucks.created_at, "2026-12-14T09:32:20.000Z");
  assert.equal((antigravitySucks.text.match(/\u200b/g) || []).length, 0);
  assert.equal(antigravityQuota.text, ANTIGRAVITY_QUOTA_TEXT);
  assert.equal(antigravityQuota.url, "https://x.com/Luke_Shanks_Liu/status/2132405674718204107");
  assert.equal(antigravityQuota.created_at, "2026-12-14T09:21:45.000Z");
  assert.equal((antigravityQuota.text.match(/\u200b/g) || []).length, 0);
  assert.equal(hitl.text, HITL_TEXT);
  assert.equal(hitl.url, "https://x.com/Luke_Shanks_Liu/status/2132311127493402719");
  assert.equal(hitl.created_at, "2026-12-14T03:06:03.000Z");
  assert.equal((hitl.text.match(/\u200b/g) || []).length, 0);
  assert.equal(latent.text, LATENT_TEXT);
  assert.equal(latent.url, "https://x.com/Luke_Shanks_Liu/status/2132292224947732559");
  assert.equal(latent.created_at, "2026-12-14T01:50:57.000Z");
  assert.equal((latent.text.match(/\u200b/g) || []).length, 0);
  assert.equal(inco.text, INCO_TEXT);
  assert.equal(inco.url, "https://x.com/Luke_Shanks_Liu/status/2132287248154624079");
  assert.equal(inco.created_at, "2026-12-14T01:31:10.000Z");
  assert.equal((inco.text.match(/\u200b/g) || []).length, 0);
  assert.equal(gatherScatter.text, GATHER_SCATTER_TEXT);
  assert.equal(gatherScatter.url, "https://x.com/Luke_Shanks_Liu/status/2138994802004041952");
  assert.equal(gatherScatter.created_at, "2027-01-01T13:44:36.000Z");
  assert.equal(gatherScatter.text.startsWith("Most people think of AI accelerators in terms of FLOPs"), true);
  assert.equal(gatherScatter.text.includes("dense contiguous access versus sparse Gather/Scatter"), true);
  assert.equal(gatherScatter.text.includes("bulk DMA bursts straight into on-chip SRAM or VMEM"), true);
  assert.equal(gatherScatter.text.includes("mem[idx[i]]"), true);
  assert.equal(gatherScatter.text.endsWith("waiting on scattered HBM reads."), true);
  assert.equal(gatherScatter.text.includes("t.co"), false);
  assert.equal(gatherScatter.text.includes("Required changes:"), false);
  assert.equal(gatherScatter.text.length, 706);
  assert.equal(cudaMoat.text, CUDA_MOAT_TEXT);
  assert.equal(cudaMoat.url, "https://x.com/Luke_Shanks_Liu/status/2138559523841310877");
  assert.equal(cudaMoat.created_at, "2026-12-31T08:54:57.000Z");
  assert.equal(cudaMoat.text.startsWith("NVIDIA's CUDA moat is going to erode faster than most people expect"), true);
  assert.equal(cudaMoat.text.includes("CUDA, cuBLAS, Triton"), true);
  assert.equal(cudaMoat.text.includes("profiler-in-the-loop"), true);
  assert.equal(cudaMoat.text.endsWith("what does NVIDIA actually have left?🤔🤔🤔"), true);
  assert.equal(cudaMoat.text.includes("t.co"), false);
  assert.equal(cudaMoat.text.includes("Required changes:"), false);
  assert.equal(cudaMoat.text.length, 828);
  assert.equal(edgeVla.text, EDGE_VLA_TEXT);
  assert.equal(edgeVla.url, "https://x.com/Luke_Shanks_Liu/status/2138459079194632248");
  assert.equal(edgeVla.created_at, "2026-12-31T02:15:49.000Z");
  assert.equal(edgeVla.text.startsWith("Spec sheets sell 67 TOPS on an 8 GB edge board."), true);
  assert.equal(edgeVla.text.includes("450M VLA takes 4.2 GB"), true);
  assert.equal(edgeVla.text.includes("torch.compile—one stray process"), true);
  assert.equal(edgeVla.text.endsWith("Edge robotics is a memory problem disguised as a TOPS contest."), true);
  assert.equal(edgeVla.text.includes("t.co"), false);
  assert.equal(edgeVla.text.includes("Required changes:"), false);
  assert.equal(edgeVla.text.length, 256);
  assert.equal((edgeVla.text.match(/\u2014/g) || []).length, 1);
  assert.equal(simtScalar.text, SIMT_SCALAR_TEXT);
  assert.equal(simtScalar.url, "https://x.com/Luke_Shanks_Liu/status/2138107070855725446");
  assert.equal(simtScalar.created_at, "2026-12-30T02:57:04.000Z");
  assert.equal(simtScalar.text.startsWith("Everyone thinks of a GPU as a pure 32-wide parallel vector machine."), true);
  assert.equal(simtScalar.text.includes("US 12,405,801 B2"), true);
  assert.equal(simtScalar.text.includes("US 2025/0383879 A1"), true);
  assert.equal(simtScalar.text.includes("scalarizing SIMT warp instructions"), true);
  assert.equal(simtScalar.text.includes("96.9% of the vector pipe idle"), true);
  assert.equal(simtScalar.text.endsWith("leave 96.9% of the vector pipe idle for a single elected thread."), true);
  assert.equal(simtScalar.text.includes("t.co"), false);
  assert.equal(simtScalar.text.includes("Required changes:"), false);
  assert.equal(simtScalar.text.length, 675);
  assert.equal((simtScalar.text.match(/\u2014/g) || []).length, 2);
  assert.equal(ascendLab.text, ASCEND_LAB_TEXT);
  assert.equal(ascendLab.url, "https://x.com/Luke_Shanks_Liu/status/2137841523857457599");
  assert.equal(ascendLab.created_at, "2026-12-29T09:21:53.000Z");
  assert.equal(ascendLab.text.startsWith("Ever wondered how Attention actually runs on Huawei Ascend 950? \n"), true);
  assert.equal(ascendLab.text.includes("Ascend Cluster 3D Interactive Lab"), true);
  assert.equal(ascendLab.text.includes("LingQu optical bundles"), true);
  assert.equal(ascendLab.text.includes("DeepSeek V4.1 MoE teaching code"), true);
  assert.equal(ascendLab.text.endsWith("watch how the exact same token batch routes differently."), true);
  assert.equal(ascendLab.text.includes("t.co"), false);
  assert.equal(ascendLab.text.includes("You can play around with it here"), false);
  assert.equal(ascendLab.text.includes("Required changes:"), false);
  assert.equal(ascendLab.text.length, 1060);
  assert.equal(aiSilicon.text, AI_SILICON_TEXT);
  assert.equal(aiSilicon.url, "https://x.com/Luke_Shanks_Liu/status/2137491370113950019");
  assert.equal(aiSilicon.created_at, "2026-12-28T10:10:29.000Z");
  assert.equal(aiSilicon.text.includes("embodied AI edge chips"), true);
  assert.equal(aiSilicon.text.includes("Just first-principles hardware analysis."), true);
  assert.equal(aiSilicon.text.endsWith("What architecture topic should I break down next?"), true);
  assert.equal(aiSilicon.text.includes("t.co"), false);
  assert.equal(aiSilicon.text.includes("Required changes:"), false);
  assert.equal(aiSilicon.text.length > 280, true);
  assert.equal(moeHbm.text, MOE_HBM_TEXT);
  assert.equal(moeHbm.url, "https://x.com/Luke_Shanks_Liu/status/2137469753086394626");
  assert.equal(moeHbm.created_at, "2026-12-28T08:44:36.000Z");
  assert.equal(moeHbm.text.includes("US 2026/0203103 A1"), true);
  assert.equal(moeHbm.text.includes("Mixture of Expert Large Language Models by Using Restricted Set of Experts"), true);
  assert.equal(moeHbm.text.endsWith("stop letting the request queue dictate random memory access."), true);
  assert.equal(moeHbm.text.includes("t.co"), false);
  assert.equal(moeHbm.text.includes("Required changes:"), false);
  assert.equal(moeHbm.text.length > 280, true);
  assert.equal(nvlinkSync.text, NVLINK_SYNC_TEXT);
  assert.equal(nvlinkSync.url, "https://x.com/Luke_Shanks_Liu/status/2136744397727502725");
  assert.equal(nvlinkSync.created_at, "2026-12-26T08:42:17.000Z");
  assert.equal(nvlinkSync.text.includes("US 2026/0037134 A1"), true);
  assert.equal(nvlinkSync.text.includes("Self-Synchronizing Remote Memory Operations in a Multiprocessor System"), true);
  assert.equal(nvlinkSync.text.endsWith("deletes that second trip entirely."), true);
  assert.equal(nvlinkSync.text.includes("https://t.co/FbEYGZ3s6k"), false);
  assert.equal(nvlinkSync.text.includes("Required changes:"), false);
  assert.equal(raw.posts[0].text.includes("Required changes:"), false);
  assert.equal(nvlinkSync.text.length > 280, true);
  assert.equal(cpoOptics.text, CPO_OPTICS_TEXT);
  assert.equal(cpoOptics.url, "https://x.com/Luke_Shanks_Liu/status/2136279107382219165");
  assert.equal(cpoOptics.created_at, "2026-12-25T01:53:24.000Z");
  assert.equal(cpoOptics.text.includes("US 12,519,544 B2"), true);
  assert.equal(cpoOptics.text.includes("US 2026/0128797 A1"), true);
  assert.equal(cpoOptics.text.endsWith("Quantum-X and Spectrum-X Photonics."), true);
  assert.equal(cpoOptics.text.includes("https://t.co/6ttVgfAeSV"), false);
  assert.equal(cpoOptics.text.includes("Required changes:"), false);
  assert.equal(raw.posts[0].text.includes("Required changes:"), false);
  assert.equal(cpoOptics.text.length > 280, true);
  assert.equal(hbmShoreline.text, HBM_SHORELINE_TEXT);
  assert.equal(hbmShoreline.url, "https://x.com/Luke_Shanks_Liu/status/2135919727696658935");
  assert.equal(hbmShoreline.created_at, "2026-12-24T02:05:21.000Z");
  assert.equal(hbmShoreline.text.includes("US 2025/0358091 A1"), true);
  assert.equal(hbmShoreline.text.endsWith("at the exact same time."), true);
  assert.equal(hbmShoreline.text.includes("Required changes:"), false);
  assert.equal(raw.posts[0].text.includes("Required changes:"), false);
  assert.equal(hbmShoreline.text.length > 280, true);
  assert.equal(fp4Patent.text, FP4_PATENT_TEXT);
  assert.equal(fp4Patent.url, "https://x.com/Luke_Shanks_Liu/status/2135568754159559015");
  assert.equal(fp4Patent.created_at, "2026-12-23T02:50:42.000Z");
  assert.equal(fp4Patent.text.includes("2x\u20134x"), true);
  assert.equal((fp4Patent.text.match(/\u2014/g) || []).length, 2);
  assert.equal(fp4Patent.text.endsWith("\n\nhttps://t.co/FtA1wIpNDw"), true);
  assert.equal(fp4Patent.text.length > 280, true);
  assert.equal(sleepImage.text, SLEEP_IMAGE_TEXT);
  assert.equal(sleepImage.url, "https://x.com/Luke_Shanks_Liu/status/2135314250797322581");
  assert.equal(sleepImage.created_at, "2026-12-22T09:59:24.000Z");
  assert.equal(sleepImage.text.includes("You just need to sleep"), false);
  assert.equal(nvidiaDataflow.text, NVIDIA_DATAFLOW_TEXT);
  assert.equal(nvidiaDataflow.url, "https://x.com/Luke_Shanks_Liu/status/2135195649272598881");
  assert.equal(nvidiaDataflow.created_at, "2026-12-22T02:08:07.000Z");
  assert.equal(nvidiaDataflow.text.endsWith("\n\nhttps://t.co/l3Ml6NEAlp"), true);
  assert.equal(nvidiaDataflow.text.length > 280, true);
  assert.equal(gptAda.text, GPT_ADA_TEXT);
  assert.equal(gptAda.url, "https://x.com/Luke_Shanks_Liu/status/2135195359165215206");
  assert.equal(gptAda.created_at, "2026-12-22T02:06:58.000Z");
  assert.equal(gpuVirt.text, GPU_VIRT_TEXT);
  assert.equal(gpuVirt.url, "https://x.com/Luke_Shanks_Liu/status/2134873110117818597");
  assert.equal(gpuVirt.created_at, "2026-12-21T04:46:28.000Z");
  assert.equal(gpuVirt.text.endsWith("\n\nhttps://t.co/oc6GIKHbUp"), true);
  assert.equal(gpuVirt.text.includes("&amp;"), false);
  assert.equal(gpuVirt.text.length > 280, true);
  assert.equal(insaneIssues.text, INSANE_ISSUES_TEXT);
  assert.equal(insaneIssues.url, "https://x.com/Luke_Shanks_Liu/status/2134619055827169581");
  assert.equal(insaneIssues.created_at, "2026-12-20T11:56:56.000Z");
  assert.equal(insaneIssues.text.includes("https://t.co/DYxS6jSX6g"), true);
  assert.equal(insaneIssues.text.includes("github.com/anthropics/rattle"), false);
  assert.equal(supernode.text, SUPERNODE_TEXT);
  assert.equal(supernode.url, "https://x.com/Luke_Shanks_Liu/status/2134112344196485414");
  assert.equal(supernode.created_at, "2026-12-19T02:23:27.000Z");
  assert.equal(supernode.text.includes("t.co"), false);
  assert.equal(supernode.text.length > 280, true);
  assert.equal(minimaxHarness.text, MINIMAX_HARNESS_TEXT);
  assert.equal(minimaxHarness.url, "https://x.com/Luke_Shanks_Liu/status/2133948188599922904");
  assert.equal(minimaxHarness.created_at, "2026-12-18T15:31:09.000Z");
  assert.equal(minimaxHarness.text.includes("t.co"), false);
  assert.equal(minimaxHarness.text.length > 280, true);
  assert.equal(geminiQuota.text, GEMINI_QUOTA_TEXT);
  assert.equal(geminiQuota.url, "https://x.com/Luke_Shanks_Liu/status/2133762991262990779");
  assert.equal(geminiQuota.created_at, "2026-12-18T03:15:15.000Z");
  assert.equal((geminiQuota.text.match(/\u200b/g) || []).length, 0);
  assert.equal(patents.text, PATENT_TEXT);
  assert.equal(patents.url, "https://x.com/Luke_Shanks_Liu/status/2133750928641855571");
  assert.equal(patents.created_at, "2026-12-18T02:27:19.000Z");
  assert.equal((patents.text.match(/\u200b/g) || []).length, 0);
  assert.equal(patents.text.includes("t.co"), false);
  assert.equal(patents.text.length > 280, true);
  assert.equal(dsmem.text, DSMEM_TEXT);
  assert.equal(dsmem.url, "https://x.com/Luke_Shanks_Liu/status/2133499688943022476");
  assert.equal(dsmem.created_at, "2026-12-17T09:48:59.000Z");
  assert.equal((dsmem.text.match(/\u200b/g) || []).length, 5);
  assert.equal(dsmem.text.includes("\n\u200bReading"), true);
  assert.equal(dsmem.text.includes("\n\u200bBig"), true);
  assert.equal(dsmem.text.includes("\n\u200bBecause"), true);
  assert.equal(dsmem.text.includes("\n\u200bThe funnier"), true);
  assert.equal(dsmem.text.includes("\n\u200bSoftware"), true);
  assert.equal(cacheEnergy.text, CACHE_ENERGY_TEXT);
  assert.equal(cacheEnergy.url, "https://x.com/Luke_Shanks_Liu/status/2133009322409922898");
  assert.equal(cacheEnergy.created_at, "2026-12-16T01:20:26.000Z");
  assert.equal((cacheEnergy.text.match(/\u200b/g) || []).length, 0);
  assert.equal(carbonSlm.text, CARBON_SLM_TEXT);
  assert.equal(carbonSlm.url, "https://x.com/Luke_Shanks_Liu/status/2132673806556946505");
  assert.equal(carbonSlm.created_at, "2026-12-15T03:07:13.000Z");
  assert.equal((carbonSlm.text.match(/\u200b/g) || []).length, 0);
  assert.equal(sfu.text, SFU_TEXT);
  assert.equal(sfu.url, "https://x.com/Luke_Shanks_Liu/status/2132665373246021774");
  assert.equal(sfu.created_at, "2026-12-15T02:33:42.000Z");
  assert.equal((sfu.text.match(/\u200b/g) || []).length, 0);
  assert.equal(jepa.text, JEPA_TEXT);
  assert.equal(jepa.url, "https://x.com/Luke_Shanks_Liu/status/2132505838489366703");
  assert.equal(jepa.created_at, "2026-12-14T15:59:46.000Z");
  assert.equal((jepa.text.match(/\u200b/g) || []).length, 0);
  assert.equal(naming.text, NAMING_TEXT);
  assert.equal(naming.url, "https://x.com/Luke_Shanks_Liu/status/2132481383159189565");
  assert.equal(naming.created_at, "2026-12-14T14:22:35.000Z");
  assert.equal((naming.text.match(/\u200b/g) || []).length, 0);
  assert.equal(sfu.text.includes("t.co"), false);
  assert.equal(sfu.text.length > 280, true);
  assert.equal(sfu.text.includes("waiting on exp2.\nThe fixes show"), true);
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
