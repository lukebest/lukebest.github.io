# lukebest // digital twin

GitHub 用户 `lukebest` 的公开 digital twin 站点。全屏机甲终端，不是 Quartz，也不是博客。

第一次打开默认中文，不看浏览器语言。顶栏 **中文 / EN** 把选择记在 `localStorage` 的 `lukebest.locale`。站点标题仍是「数字孪生」。issue 槽里的回复行才署名「数字分身」，表示那不是 Luke 本人。

聊天没有接通。页面不会假装已经连上 Grok。没有前端 xAI key，也没有 Vercel 项目。三维线框头像没有挂载。

## 本地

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

`npm run build` 会按已提交的 `public/neural-status.json` 重新生成两张状态卡，再做类型检查和 Vite 构建。`brain/` 在开发和构建时复制到站点的 `/brain/`。

手动重拉公开活动（需要能访问 GitHub API；Actions 里用自带的 `GITHUB_TOKEN` 即可）：

```bash
npm run sync:activity
```

数据没变时，脚本不改文件。

## 这一版有什么

- 终端界面。状态区、光学窗里的状态卡、最近 3 条 GitHub issue、`[ > ping_me ]` / `[ > ask_tech ]`（仍是打开本仓库的新 Issue）、底部神经链路。
- 三个 issue 槽显示本仓库最新的 3 条 issue：标题、状态、日期、短摘录，并链到 GitHub。不足 3 条就留空，不编造。数据来自提交进仓库的 `public/issues.json`，避免页面依赖匿名 API 额度。浏览器可以再试一次公开 API；失败就继续用这份快照。现在仓库里还没有 issue，三个槽是空的。
- 回复行如果出现，署名是数字分身 / digital twin，不是 Luke。没有自动回复机器人，也不会调用聊天模型。
- 打出来的、没有送出的行留在浏览器里，单独放在「本地未答行」，不占用 issue 槽。
- 语音是 Web Speech API。只有按下「语音输入」之后才请求麦克风，把最终识别结果送进同一条本地输入。浏览器没有语音能力时，按钮显示不可用。页面加载不会开始识别。
- `src/phase2/uplink.ts` 里的聊天端点是 `null`。没有密钥，也不会发请求。

## 状态卡

`scripts/generate-hud.mjs` 生成 `public/hud.svg`（中文，地址仍是 `https://lukebest.github.io/hud.svg`）和 `public/hud.en.svg`。动画只有 CSS 和 SMIL，SVG 里没有脚本。`prefers-reduced-motion: reduce` 时，打字和扫描停住，全文直接可见。

代码核用 `public/neural-status.json`。那是 GitHub 官方 API 的公开事件、最近推送的公开仓库、仓库星标，以及能取到的语言字节占比。每条都带日期和来源。接口没给的数字写成不可用，不填样本。热力格是这次抓到的公开事件，不是贡献图。

信号核保持「未连接 X / X NOT CONNECTED」。没有帖子，也不编造。

## 公开活动同步

工作流是 `.github/workflows/sync-public-activity.yml`。

- 只在每天一次的 `schedule` 和手动 `workflow_dispatch` 时跑。跑在 `master`。
- 权限只有 `contents: write`，用来在数据真的变化时提交快照。没有 Pages 的 `pages: write` 或 `id-token: write`。
- 不要给它加 `push` 触发。它自己会提交到 `master`，`push` 触发会让它跟着自己的输出再跑。
- 提交用的是 `GITHUB_TOKEN`。GitHub 不会用这个 token 的 push 再去启动别的 `push` 工作流，所以这条链路不会自己打转。
- Pages 工作流另外监听「Sync public activity」成功结束（`workflow_run`）。成功时部署当前 `master`。Pages 本身不提交，所以同步不会被部署再次唤醒。
- 一次运行会写的只有 `public/neural-status.json`、`public/issues.json`、`public/hud.svg`、`public/hud.en.svg` 和 `brain/recent_memory.md`。指纹没变就不提交。
- 这是数据提交，不是功能开发。功能改动仍然走 pull request。Pages 只在 `master` 上部署；pull request 只构建和测试。

`brain/recent_memory.md` 可以由这个工作流写成 `draft`，`asserted_by` 是 `workflow:sync-public-activity`。里面只有公开 API 事实。它不会把 `views.md`、`voice.md`、`projects.md`、`tech_stack.md` 改成 active，也不写性格、观点、口头禅、邮箱或姓名。

## 记忆

规则在 `brain/SCHEMA.md`。除了 `recent_memory.md` 这份公开活动草稿，其余记忆文件仍是占位，等 Luke 自己写。

## 以后如果要做 GitHub profile README

公开的 `lukebest/lukebest` 目前不存在。这个仓库没有创建它。

以后如果单独加一个很薄的 profile README，可以引用这张卡片：

```html
<img src="https://lukebest.github.io/hud.svg" alt="lukebest status card" />
```

那要等这张卡已经随 `master` 发布。信号核在 X 接上之前会一直是未连接。
