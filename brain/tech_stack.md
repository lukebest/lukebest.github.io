---
id: tech_stack
status: draft
owner: lukebest
asserted_by: luke-request:2026-12-05
---

# tech_stack

这是一次性的公开来源草稿，不是完整技术栈，不是雇主技能表，也不是生平。Luke 在 2026-12-05 要求用两份公开材料填写本文件：`public/x-status.json` 里已经存下的公开帖，以及当天 GitHub 公开 API 列出的 `lukebest` 公开仓库。

X 材料只来自该快照。账号是快照中的 @Luke_Shanks_Liu，`fetched_at` 是 2026-12-04T09:37:02Z，共 19 条公开帖。仓库材料来自 2026-12-05T07:24:58Z 的 `https://api.github.com/users/lukebest/repos?type=public&per_page=100`。这次响应是 34 个仓库，没有下一页。每条 `visibility` 都是 `public`。本文件没有使用 GitHub 用户接口上的 `twitter_username`、简介、显示名或地点。

以后的 X 同步或 GitHub 同步不得重写本文件。本文件保持 `draft`，不是 `active`。若 `views.md` 或其他 brain 文件仍把本文件说成空占位，以本文件里写明的句子和 `SCHEMA.md` 的规则 9 为准。

下面的句子都限定为「公开帖提到」或「公开仓库的列表 / README / package.json 写着」。没有写进某一条的工具，不构成这里的技术栈。本文件不记录雇主、职务、教育或居住地。

## 公开帖提到的名字

这些是帖子正文里出现的产品、模型或工具名，不是「本人在工作中使用这份清单」的结论。帖子里写到香港或澳门的付款资料，或写到产品对香港和澳门开放，只是付款资料或产品开放范围，不是居住地。

### 昇腾 950

帖子标签是 `#ASCEND950`，正文写到「华为昇腾950」。这里只记录帖子写出了这个名字。这不是雇主。

- 2026-11-28T15:01:29.000Z · https://x.com/Luke_Shanks_Liu/status/2126692964718027073

### DeepSeek-V4.1-Flash-1017 与 ZCode

两则帖子都写出模型名 `DeepSeek-V4.1-Flash-1017`。其中较长的一则同时写出 `ZCode`。较短的一则只写该模型名和 harness，没有写出 `ZCode`。立场不在本文件展开。

- 2026-11-28T14:12:34.000Z · https://x.com/Luke_Shanks_Liu/status/2126680655266451702
- 2026-11-28T11:06:08.000Z · https://x.com/Luke_Shanks_Liu/status/2126633737131807140

### Google AI Pro、Antigravity、Gemini

下面每条只说明该帖写出了哪些名字。

- 2026-12-01T15:25:26.000Z · 帖子写出 `google ai pro`。 · https://x.com/Luke_Shanks_Liu/status/2127786157568368859
- 2026-12-03T07:17:17.000Z · 帖子写出 `antigravity`，并写到香港和澳门以及选错的付款资料。这不是居住地。 · https://x.com/Luke_Shanks_Liu/status/2128388085352370319
- 2026-11-30T09:34:20.000Z · 帖子写出 `#GoogleAIPro` 和 `antigravity`，并写到选错的香港付款资料。这不是居住地。 · https://x.com/Luke_Shanks_Liu/status/2127335408912736357
- 2026-11-28T04:19:27.000Z · 帖子写出 `gemini` 和 `antigravity`，并写到付款资料误选香港。这不是居住地。 · https://x.com/Luke_Shanks_Liu/status/2126531391886332109
- 2026-11-27T13:06:12.000Z · 帖子写出 `Google AI Pro`、`Gemini` 和 `Antigravity`。 · https://x.com/Luke_Shanks_Liu/status/2126301566806143385

## 公开原创仓库的 language 字段

「原创」在这里指这次列表里 `fork` 为 false 的仓库。语言是 API 的 `language` 字段，不是一份个人技能声明。日期是该仓库在同一次列表里的 `created_at` 与 `pushed_at`。`pushed_at` 只是列表字段。

- TypeScript：`lukebest.github.io`（created_at 2019-04-03T06:55:37Z，pushed_at 2026-12-05T07:12:03Z）、`omarsync`（created_at 2026-09-22T01:40:09Z，pushed_at 2026-10-27T03:55:40Z）。 · https://github.com/lukebest/lukebest.github.io · https://github.com/lukebest/omarsync
- C++：`hccl`（created_at 2026-12-01T02:59:50Z，pushed_at 2026-12-01T03:01:02Z）。 · https://github.com/lukebest/hccl
- HTML：`AI_infra_LLM_wiki`（created_at 2026-04-30T01:28:00Z，pushed_at 2026-12-02T01:05:54Z）。 · https://github.com/lukebest/AI_infra_LLM_wiki
- JavaScript：`dsh-wordlink`（created_at 2026-11-04T14:16:03Z，pushed_at 2026-11-04T14:20:58Z）、`dsh-plugin-profile-sync`（created_at 2026-11-04T08:59:31Z，pushed_at 2026-11-04T08:59:38Z）。 · https://github.com/lukebest/dsh-wordlink · https://github.com/lukebest/dsh-plugin-profile-sync
- Racket：`LispCircuit`（created_at 2026-11-01T09:30:28Z，pushed_at 2026-11-02T10:15:22Z）。 · https://github.com/lukebest/LispCircuit
- Python：`ArchTeam`（created_at 2026-09-03T04:08:45Z，pushed_at 2026-10-14T01:15:30Z）、`dyn_latency`（created_at 2026-07-17T08:40:01Z，pushed_at 2026-08-17T03:20:06Z）、`Vibe-UB`（created_at 2026-03-26T01:57:06Z，pushed_at 2026-10-12T13:49:22Z）、`Vibe-UB-Switch`（created_at 2026-04-03T09:02:15Z，pushed_at 2026-10-09T03:44:14Z）、`wafer3d`（created_at 2026-06-27T00:52:29Z，pushed_at 2026-06-29T06:09:27Z）。 · https://github.com/lukebest/ArchTeam · https://github.com/lukebest/dyn_latency · https://github.com/lukebest/Vibe-UB · https://github.com/lukebest/Vibe-UB-Switch · https://github.com/lukebest/wafer3d
- Shell：`omartwins`（created_at 2026-10-02T14:12:41Z，pushed_at 2026-10-03T00:18:39Z）。 · https://github.com/lukebest/omartwins
- `omarcs` 的 `language` 字段是 null。这里不补一种语言。 · https://github.com/lukebest/omarcs · created_at 2026-10-30T05:14:15Z · pushed_at 2026-10-30T05:16:13Z

## 只出现在公开 fork 上的 language

同一次列表里，Lua、Go、Verilog 只出现在 `fork: true` 的仓库上：Lua 是 `weread.koplugin`，Go 是 `openbilibili-go-common`，Verilog 是 `pyCircuit`。本文件不把这三种语言写成本人的技术栈。fork 的详情在 `projects.md`。

- https://github.com/lukebest/weread.koplugin
- https://github.com/lukebest/openbilibili-go-common
- https://github.com/lukebest/pyCircuit

有的 fork 的 `language` 也是 TypeScript、Python 或 HTML。那几项已经因为原创仓库出现在上面，不因为 fork 而额外算进一份个人栈。

## 这个公开仓库的站点壳

只限 `lukebest.github.io`。2026-12-05 读取的公开 README（`https://api.github.com/repos/lukebest/lukebest.github.io/readme`）把该仓库写成公开 digital twin 站点，并写明站点标题仍是「数字孪生」。同一天读取的公开 `package.json`（`https://api.github.com/repos/lukebest/lukebest.github.io/contents/package.json`）里，`dependencies` 列出 `react` 和 `react-dom`，`devDependencies` 列出 `vite`、`typescript` 和 `@vitejs/plugin-react`，`scripts.build` 含有 `vite build`。README 还写聊天走 Cloudflare Worker `neural-link`。这些句子只描述这个公开仓库的站点壳。仓库列表上的 `pushed_at` 是 2026-12-05T07:12:03Z。 · https://github.com/lukebest/lukebest.github.io

## 公开原创仓库的 description、topic 或 README 里写出的工具名

仍只限该仓库自己的公开文字。

- `dsh-wordlink` 的 description 是「WordLink — 沉浸式英语阅读与词汇学习插件（DeepSeek Harness Web UI）」。topics 是 `deepseek-harness`、`dsh`、`dsh-plugin`。created_at 2026-11-04T14:16:03Z，pushed_at 2026-11-04T14:20:58Z。 · https://github.com/lukebest/dsh-wordlink
- `dsh-plugin-profile-sync` 的 description 是「DeepSeek Harness plugin that exports and privately syncs profile plugins and configuration.」。topic 是 `dsh-plugin`。created_at 2026-11-04T08:59:31Z，pushed_at 2026-11-04T08:59:38Z。 · https://github.com/lukebest/dsh-plugin-profile-sync
- `omartwins` 的 description 写出 Cursor、Grok Bot 和 coding agents。原文是「Omarchy plugin to run Cursor, Grok Bot, and coding agents on separate accounts, bound to workspaces.」。created_at 2026-10-02T14:12:41Z，pushed_at 2026-10-03T00:18:39Z。 · https://github.com/lukebest/omartwins
- `LispCircuit` 的 `language` 是 Racket。2026-12-05 读取的 README（`https://api.github.com/repos/lukebest/LispCircuit/readme`）第一句是：「一个用 Racket 实现的硬件编译器：同一份 LCIR 源码做宏展开、位宽检查、周期精确仿真，并生成可综合的 SystemVerilog、C++ 仿真器和 SMT-LIB 形式化查询。」生成物名单是这句 README 的话。该仓库的 API `language` 不是 C++。 · https://github.com/lukebest/LispCircuit
- `hccl` 没有 GitHub description。2026-12-05 读取的 README（`https://api.github.com/repos/lukebest/hccl/readme`）概述句是：「集合通信库（Huawei Collective Communication Library，简称HCCL）是基于昇腾AI处理器的高性能集合通信库，为计算集群提供高性能、高可靠的通信方案，具备以下核心功能：」。这是 README 的句子，不是雇主或职务。列表上的 `fork` 是 false。 · https://github.com/lukebest/hccl
- `Vibe-UB` 的 description 是「a ub controller via vibe coding」。这里只保留这句公开 description，不另作解释。created_at 2026-03-26T01:57:06Z，pushed_at 2026-10-12T13:49:22Z。 · https://github.com/lukebest/Vibe-UB
