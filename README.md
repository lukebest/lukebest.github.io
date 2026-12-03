# lukebest // digital twin

GitHub 用户 `lukebest` 的公开 digital twin 站点（Phase 1）。全屏机甲终端，不是 Quartz，也不是博客。

记忆文件是占位。没有写入履历、观点、口头禅、邮箱或中文名。神经网络上行（聊天）还没接，页面不会假装已经在线。

## 先不要合并

合并进 `master` 之前，先停掉 wiki 侧工作日约 09:00（Asia/Singapore）触发的 `--deploy`。

公开脚本在 [AI_infra_LLM_wiki](https://github.com/lukebest/AI_infra_LLM_wiki) 的 `.cursor/skills/okf-knowledge-base/scripts/rebuild-quartz-site.sh`。带 `--deploy` 时，它会浅克隆本仓库、删掉除 `.git` 以外的文件、写入 Quartz HTML，然后 `git push origin HEAD`。本仓库没有改那个脚本，也没有改 wiki 源仓库。公开文件里没有 cron 定义，要停的是你机器上触发这次 `--deploy` 的任务。

不停的话，合并后的终端会被下一次部署盖回 wiki 静态页。

## 合并后 Pages 必须改成 GitHub Actions

当前 Pages 是 legacy：直接把 `master` 根目录当静态站点。合并后根目录是 Vite 源码，不再是可浏览的 Quartz HTML。

Settings → Pages → Build and deployment → Source，改成 **GitHub Actions**。工作流是 `.github/workflows/pages.yml`，只在推到 `master` 时发布 `dist/`。

建议顺序：

1. 停掉 `--deploy`，确认它不会再推本仓库。
2. 把 Pages Source 改成 GitHub Actions。工作流文件还没在 `master` 上时，线上会先空一段时间。
3. 再合并。合并进 `master` 会触发部署。

如果先合并、还没改 Source，legacy 模式会把未经构建的源码直接挂出去，站点同样是坏的。这两步要接在一起做。

## 本地预览

```bash
npm ci
npm test
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

`npm run build` 会重新生成 `public/hud.svg`，再类型检查并构建。`brain/` 是记忆源文件；Vite 在开发和构建时把它复制到站点的 `/brain/`。

## 这个阶段有什么

- `src/`：终端界面。状态区、最新 3 条问答（一开始是空槽）、`[ > ping_me ]` / `[ > ask_tech ]`（打开本仓库的新 Issue）、底部的神经链路入口。输入只留在浏览器里，不会请求聊天接口。第一次打开默认中文，不看浏览器语言。顶栏可以切到 English，选择记在 `localStorage`（`lukebest.locale`）。
- `brain/`：`SCHEMA.md` 和 tech stack、projects、voice、views、recent_memory。后五个等 Luke 自己写。
- `scripts/generate-hud.mjs`：生成双栏状态卡。代码核和信号核都是标明了的占位数据。动画只用 CSS 和 SMIL，SVG 里没有脚本。
- `public/hud.svg`：默认中文卡，已提交。Pages 发布后地址仍是 `https://lukebest.github.io/hud.svg`。英文卡是 `public/hud.en.svg`，页面切到 English 时用它。
- 语音（Web Speech API）和 3D 线框头像留在 `src/phase2/hooks.ts`，这一阶段不接线。

聊天后端不在这个 PR。下一阶段才是 Vercel + xAI Grok API。

## 以后如果要做 GitHub profile README

公开的 `lukebest/lukebest` 目前不存在（GitHub API 返回 404）。这个 PR 没有创建它，也没有替它写 README。

以后如果要单独加一个很薄的 profile README 仓库，可以在那个 README 里引用这张卡片（需要本 PR 已合并，且 Pages 已改成 GitHub Actions）：

```html
<img src="https://lukebest.github.io/hud.svg" alt="lukebest status card (placeholder data)" />
```

卡片上的热力、语言条和信号都是占位，不是实时 GitHub 或 X 数据。
