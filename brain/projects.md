---
id: projects
status: draft
owner: lukebest
asserted_by: luke-request:2026-12-05
---

# projects

这是一次性的公开仓库草稿，不是完整作品表，也不是生平。Luke 在 2026-12-05 要求只根据当天的公开 GitHub 列表填写本文件。列表是 2026-12-05T07:24:58Z 的 `https://api.github.com/users/lukebest/repos?type=public&per_page=100`。响应是 34 个仓库，没有下一页。每条 `visibility` 都是 `public`，`private` 都是 false。本文件没有使用 GitHub 用户接口上的 `twitter_username`、简介、显示名或地点，也没有写入任何私有仓库。

parent 对象在同一天用 `https://api.github.com/repos/lukebest/<name>` 读取。`created_at` 和 `pushed_at` 是列表字段。`pushed_at` 不是「本人在这一天推送」的结论；有的 fork 上，这个字段早于 `created_at`。

以后的 X 同步或 GitHub 同步不得重写本文件。本文件保持 `draft`，不是 `active`。若其他 brain 文件仍把本文件说成空占位，以本文件里写明的句子和 `SCHEMA.md` 的规则 9 为准。

没有 GitHub description 时，下面只引用 2026-12-05 从 `https://api.github.com/repos/lukebest/<name>/readme` 读到的短开头。没有 README 说明时，就写没有公开描述。homepage 只在列表字段是非空字符串时写出。

## A. 原创公开仓库

这一节的 `fork` 都是 false。共 14 个。

### lukebest.github.io

- visibility: public
- fork: false
- language: TypeScript
- GitHub description: 无（字段为 null）
- created_at: 2019-04-03T06:55:37Z
- pushed_at: 2026-12-05T07:12:03Z
- url: https://github.com/lukebest/lukebest.github.io
- 公开 README 开头写：这是 GitHub 用户 `lukebest` 的公开 digital twin 站点，并写明站点标题仍是「数字孪生」。README 来源：`https://api.github.com/repos/lukebest/lukebest.github.io/readme`，读取日 2026-12-05。

### hccl

- visibility: public
- fork: false
- language: C++
- GitHub description: 无（字段为 null）
- created_at: 2026-12-01T02:59:50Z
- pushed_at: 2026-12-01T03:01:02Z
- url: https://github.com/lukebest/hccl
- 公开 README 的概述句是：「集合通信库（Huawei Collective Communication Library，简称HCCL）是基于昇腾AI处理器的高性能集合通信库，为计算集群提供高性能、高可靠的通信方案，具备以下核心功能：」。功能列表没有抄进本文件。这是 README 的句子，不是雇主或职务。README 来源：`https://api.github.com/repos/lukebest/hccl/readme`，读取日 2026-12-05。

### AI_infra_LLM_wiki

- visibility: public
- fork: false
- language: HTML
- GitHub description: 无（字段为 null）
- created_at: 2026-04-30T01:28:00Z
- pushed_at: 2026-12-02T01:05:54Z
- url: https://github.com/lukebest/AI_infra_LLM_wiki
- 公开 README 第一句是：「本仓库是一个 Open Knowledge Format (OKF) 知识库：在 Karpathy LLM Wiki 的沉淀理念之上，用带 YAML frontmatter 的 Markdown 概念页持续编译 AI 基础设施领域知识。」README 来源：`https://api.github.com/repos/lukebest/AI_infra_LLM_wiki/readme`，读取日 2026-12-05。这里不转写该知识库正文。

### dsh-wordlink

- visibility: public
- fork: false
- language: JavaScript
- GitHub description: WordLink — 沉浸式英语阅读与词汇学习插件（DeepSeek Harness Web UI）
- topics: deepseek-harness, dsh, dsh-plugin
- created_at: 2026-11-04T14:16:03Z
- pushed_at: 2026-11-04T14:20:58Z
- url: https://github.com/lukebest/dsh-wordlink

### dsh-plugin-profile-sync

- visibility: public
- fork: false
- language: JavaScript
- GitHub description: DeepSeek Harness plugin that exports and privately syncs profile plugins and configuration.
- topics: dsh-plugin
- created_at: 2026-11-04T08:59:31Z
- pushed_at: 2026-11-04T08:59:38Z
- url: https://github.com/lukebest/dsh-plugin-profile-sync

### LispCircuit

- visibility: public
- fork: false
- language: Racket
- GitHub description: 无（字段为 null）
- created_at: 2026-11-01T09:30:28Z
- pushed_at: 2026-11-02T10:15:22Z
- url: https://github.com/lukebest/LispCircuit
- 公开 README 第一句是：「一个用 Racket 实现的硬件编译器：同一份 LCIR 源码做宏展开、位宽检查、周期精确仿真，并生成可综合的 SystemVerilog、C++ 仿真器和 SMT-LIB 形式化查询。」README 来源：`https://api.github.com/repos/lukebest/LispCircuit/readme`，读取日 2026-12-05。

### omarcs

- visibility: public
- fork: false
- language: 未设置（API `language` 为 null）
- GitHub description: 无（字段为 null）
- created_at: 2026-10-30T05:14:15Z
- pushed_at: 2026-10-30T05:16:13Z
- url: https://github.com/lukebest/omarcs
- 公开 README 只有标题 `# omarcs`，没有进一步的公开描述。README 来源：`https://api.github.com/repos/lukebest/omarcs/readme`，读取日 2026-12-05。

### omarsync

- visibility: public
- fork: false
- language: TypeScript
- GitHub description: 无（字段为 null）
- created_at: 2026-09-22T01:40:09Z
- pushed_at: 2026-10-27T03:55:40Z
- url: https://github.com/lukebest/omarsync
- 公开 README 第一句是：「把一台 Omarchy 机器的整体环境同步到私有 GitHub 仓库,并在另一台机器上恢复。」这句是 README 的话。本文件不记录任何私有仓库的名字。README 来源：`https://api.github.com/repos/lukebest/omarsync/readme`，读取日 2026-12-05。

### Vibe-UB-Switch

- visibility: public
- fork: false
- language: Python
- GitHub description: 无（字段为 null）
- created_at: 2026-04-03T09:02:15Z
- pushed_at: 2026-10-09T03:44:14Z
- url: https://github.com/lukebest/Vibe-UB-Switch
- 公开 README 第一句是：「4-port independent Unified Bus (UB) 2.0 switch RTL for ASIC, Entity 0, Ports 0–3.」README 来源：`https://api.github.com/repos/lukebest/Vibe-UB-Switch/readme`，读取日 2026-12-05。

### ArchTeam

- visibility: public
- fork: false
- language: Python
- GitHub description: 无（字段为 null）
- created_at: 2026-09-03T04:08:45Z
- pushed_at: 2026-10-14T01:15:30Z
- url: https://github.com/lukebest/ArchTeam
- 公开 README 全文很短。开头两句是：「Factory problem cards for Luke's architecture exploration funnel.」以及「Schema: `problems/P-xxxx.yaml` with CONTEXT / SYMPTOM / CONSTRAINT. No mechanisms.」README 来源：`https://api.github.com/repos/lukebest/ArchTeam/readme`，读取日 2026-12-05。

### Vibe-UB

- visibility: public
- fork: false
- language: Python
- GitHub description: a ub controller via vibe coding
- created_at: 2026-03-26T01:57:06Z
- pushed_at: 2026-10-12T13:49:22Z
- url: https://github.com/lukebest/Vibe-UB

### omartwins

- visibility: public
- fork: false
- language: Shell
- GitHub description: Omarchy plugin to run Cursor, Grok Bot, and coding agents on separate accounts, bound to workspaces.
- created_at: 2026-10-02T14:12:41Z
- pushed_at: 2026-10-03T00:18:39Z
- url: https://github.com/lukebest/omartwins

### dyn_latency

- visibility: public
- fork: false
- language: Python
- GitHub description: 无（字段为 null）
- created_at: 2026-07-17T08:40:01Z
- pushed_at: 2026-08-17T03:20:06Z
- url: https://github.com/lukebest/dyn_latency
- 公开 README 标题是「dyn_latency — MoE dispatch/combine 动态时延优化上限仿真」。下一句是：「事件级仿真，量化「1 分组交换机 + 16/64/128 端侧节点 + 200 Gbps + 多平面 P，全程无损 CBFC」拓扑下 MoE EP dispatch/combine 的网络动态时延：incast 不可优化下界、关键路径可优化上限、以及 SHMEM‑POP 相对该下界的 gap。」这里只引用这个开头，不转写后文结论。README 来源：`https://api.github.com/repos/lukebest/dyn_latency/readme`，读取日 2026-12-05。

### wafer3d

- visibility: public
- fork: false
- language: Python
- GitHub description: 无（字段为 null）
- created_at: 2026-06-27T00:52:29Z
- pushed_at: 2026-06-29T06:09:27Z
- url: https://github.com/lukebest/wafer3d
- 公开 README 第一句是：「面向 3D 堆叠 AI 芯片 的编译器感知端到端仿真器，设计参考 Voxel 论文（详见 docs/voxel-simulator.md）。」README 来源：`https://api.github.com/repos/lukebest/wafer3d/readme`，读取日 2026-12-05。

## B. 公开 fork

这一节都是公开 fork。本文件不把这些 fork 写成 Luke 的原创产品。共 20 个。description 是同一天读到的 parent description；除下面单独注明的仓库外，它与 fork 列表上的 description 相同。

### codex

- visibility: public
- fork: true
- upstream: https://github.com/openai/codex
- language: 未设置（API `language` 为 null）
- upstream description: Lightweight coding agent that runs in your terminal
- created_at: 2026-11-11T10:32:13Z
- pushed_at: 2026-11-11T10:22:35Z
- url: https://github.com/lukebest/codex

### deepseek-harness

- visibility: public
- fork: true
- upstream: https://github.com/deepseek-ai/deepseek-harness
- language: 未设置（API `language` 为 null）
- upstream description: DeepSeek Harness: Everything is a Plugin.
- homepage 字段: https://deepseek.com/harness
- created_at: 2026-11-04T04:57:08Z
- pushed_at: 2026-11-03T07:58:43Z
- url: https://github.com/lukebest/deepseek-harness

### DeepTutor

- visibility: public
- fork: true
- upstream: https://github.com/HKUDS/DeepTutor
- language: 未设置（API `language` 为 null）
- upstream description: DeepTutor: Lifelong Personalized Tutoring. https://deeptutor.info/.
- homepage 字段: http://arxiv.org/abs/2604.26862
- created_at: 2026-10-29T08:13:13Z
- pushed_at: 2026-10-28T18:01:08Z
- url: https://github.com/lukebest/DeepTutor

### weread.koplugin

- visibility: public
- fork: true
- upstream: https://github.com/finlater/weread.koplugin
- language: Lua
- upstream description: 一款轻量、简约、省电的微信读书 koreader 插件，在 koreader 里阅读微信读书里的书籍、公众号文章，支持阅读进度同步，阅读时长上报和统计，本地书籍支持获取微信读书划线和想法内容，支持Kindle、Kobo等所有能安装 koreader 的设备。
- fork 列表上的 description 少了开头的「一款轻量、简约、省电的」，其余词与上面这句相同。上面引用的是 parent description。
- created_at: 2026-10-26T03:40:54Z
- pushed_at: 2026-10-26T06:05:33Z
- url: https://github.com/lukebest/weread.koplugin

### easyread

- visibility: public
- fork: true
- upstream: https://github.com/Edwardxlai/easyread
- language: 未设置（API `language` 为 null）
- upstream description: 把英文论文读成舒服的中文：本地 PDF 论文翻译、原文对照、边读边问 AI、文献管理。Read English papers in comfortable Chinese.
- homepage 字段: https://edwardxlai.github.io/easyread/
- created_at: 2026-10-22T07:28:33Z
- pushed_at: 2026-10-20T15:22:33Z
- url: https://github.com/lukebest/easyread

### chia

- visibility: public
- fork: true
- upstream: https://github.com/ucb-bar/chia
- language: Python
- upstream description: An open framework for designing and deploying custom AI-driven HW/SW co-design flows fast
- homepage 字段: https://chialoops.ai
- created_at: 2026-09-15T03:41:14Z
- pushed_at: 2026-10-18T05:34:54Z
- url: https://github.com/lukebest/chia

### rtl-agent-team

- visibility: public
- fork: true
- upstream: https://github.com/babyworm/rtl-agent-team
- language: Python
- upstream description: RTL agent team; Harness for Agentic hardware design and verificiation.
- created_at: 2026-05-01T13:46:42Z
- pushed_at: 2026-10-12T13:56:07Z
- url: https://github.com/lukebest/rtl-agent-team
- description 末尾的拼写 `verificiation` 是 API 原文，这里不改。

### PaperQuay

- visibility: public
- fork: true
- upstream: https://github.com/WangQrkkk/PaperQuay
- language: 未设置（API `language` 为 null）
- upstream description: A desktop-first literature manager for PDF reading, translation, paper overviews, and AI agent workflows.
- homepage 字段: https://github.com/WangQrkkk/PaperQuay
- created_at: 2026-10-12T13:26:52Z
- pushed_at: 2026-09-02T03:10:21Z
- url: https://github.com/lukebest/PaperQuay

### ul-unas

- visibility: public
- fork: true
- upstream: https://github.com/Xiaobin-Rong/ul-unas
- language: Python
- upstream description: The official repo of UL-UNAS, an ultra-lightweight SE model.
- created_at: 2026-09-17T01:30:07Z
- pushed_at: 2026-10-12T01:50:03Z
- url: https://github.com/lukebest/ul-unas

### everyone-can-use-english

- visibility: public
- fork: true
- upstream: https://github.com/ZuodaoTech/everyone-can-use-english
- language: TypeScript
- upstream description: 人人都能用英语
- homepage 字段: https://1000h.org
- created_at: 2026-10-06T02:15:11Z
- pushed_at: 2026-10-08T08:11:59Z
- url: https://github.com/lukebest/everyone-can-use-english

### uvm-python

- visibility: public
- fork: true
- upstream: https://github.com/tpoikela/uvm-python
- language: Python
- upstream description: UVM 1.2 port to Python
- created_at: 2026-09-21T07:02:07Z
- pushed_at: 2026-09-23T02:31:17Z
- url: https://github.com/lukebest/uvm-python

### pyCircuit

- visibility: public
- fork: true
- upstream: https://github.com/hengliao1972/pyCircuit
- language: Verilog
- upstream description: A Circuit Design Frontend based on Python
- created_at: 2026-08-05T05:28:25Z
- pushed_at: 2026-09-21T09:40:13Z
- url: https://github.com/lukebest/pyCircuit

### grokbot-field-notes

- visibility: public
- fork: true
- upstream: https://github.com/unicodef1wn/grokbot-field-notes
- language: 未设置（API `language` 为 null）
- upstream description: Rules, playbooks, bot roles and a failure log from the xAI Grok Bot team's 72-hour live build. Drop AGENTS.md into your repo and go.
- created_at: 2026-09-20T02:40:19Z
- pushed_at: 2026-09-18T09:37:41Z
- url: https://github.com/lukebest/grokbot-field-notes

### gap-urgenet

- visibility: public
- fork: true
- upstream: https://github.com/Xiaobin-Rong/gap-urgenet
- language: 未设置（API `language` 为 null）
- upstream description: GAP-URGENet implementation for the URGENT 2026 Challenge
- created_at: 2026-09-17T01:39:57Z
- pushed_at: 2026-08-08T02:34:28Z
- url: https://github.com/lukebest/gap-urgenet

### ai-infra-book

- visibility: public
- fork: true
- upstream: https://github.com/bojieli/ai-infra-book
- language: 未设置（API `language` 为 null）
- upstream description: 《深入理解 AI Infra：量化分析与系统设计》（李博杰 著）开源书稿：从硬件约束和模型架构出发，量化推导 LLM 推理与训练系统设计。含全书正文、PDF、配套计算工具与实验
- homepage 字段: https://bojieli.github.io/ai-infra-book/
- created_at: 2026-09-14T08:21:53Z
- pushed_at: 2026-09-14T06:55:36Z
- url: https://github.com/lukebest/ai-infra-book

### booksim2

- visibility: public
- fork: true
- upstream: https://github.com/booksim/booksim2
- language: HTML
- upstream description: BookSim 2.0
- homepage 字段: http://nocs.stanford.edu/booksim.html
- created_at: 2026-06-15T14:47:23Z
- pushed_at: 2026-11-16T14:53:03Z
- url: https://github.com/lukebest/booksim2

### normative_language

- visibility: public
- fork: true
- upstream: https://github.com/hengliao1972/normative_language
- language: 未设置（API `language` 为 null）
- upstream description: 无。fork 列表和 parent 的 description 都是 null。没有公开描述。
- created_at: 2026-08-04T02:37:44Z
- pushed_at: 2026-07-28T07:13:10Z
- url: https://github.com/lukebest/normative_language

### agentic_circuit_optimizer

- visibility: public
- fork: true
- upstream: https://github.com/hengliao1972/agentic_circuit_optimizer
- language: 未设置（API `language` 为 null）
- upstream description: 无。fork 列表和 parent 的 description 都是 null。没有公开描述。
- created_at: 2026-08-04T02:37:30Z
- pushed_at: 2026-07-27T11:47:00Z
- url: https://github.com/lukebest/agentic_circuit_optimizer

### guizang-ppt-skill

- visibility: public
- fork: true
- upstream: https://github.com/SeanDongX/guizang-ppt-skill
- language: 未设置（API `language` 为 null）
- upstream description: AI-agent Skill for generating polished HTML slide decks: editorial magazine and Swiss layouts, image prompts, social covers, and a WebGL/low-power presentation runtime.
- created_at: 2026-07-15T02:40:11Z
- pushed_at: 2026-07-14T03:06:33Z
- url: https://github.com/lukebest/guizang-ppt-skill

### openbilibili-go-common

- visibility: public
- fork: true（用户仓库列表如此标记）
- language: Go
- 列表 description: 嘘，不要问！我也不清楚这些是啥…
- homepage 字段: https://github.com/openbilibili/go-common
- created_at: 2019-04-23T07:36:47Z
- pushed_at: 2019-04-22T12:10:55Z
- url: https://github.com/lukebest/openbilibili-go-common
- 2026-12-05 对 `https://api.github.com/repos/lukebest/openbilibili-go-common` 的 GET 返回 HTTP 451，因此本文件不写 parent 所有者。上面的 description、language 和 homepage 只来自同一天的用户仓库列表。这不是原创产品，也不是身份或居住地。
