# lukebest // digital twin

GitHub 用户 `lukebest` 的公开 digital twin 站点。全屏机甲终端，不是 Quartz，也不是博客。

第一次打开、且 `localStorage` 里没有 `lukebest.locale` 时默认英文，不看浏览器语言。顶栏 **中文 / EN** 把选择记在这个键上。已经保存的 `zh` 或 `en` 保持不变。站点标题仍是「数字孪生」。聊天回复和 issue 槽里的回复行署名「数字分身」，表示那不是 Luke 本人。

聊天走 Cloudflare Worker `neural-link`。浏览器只请求 `https://neural-link.lukebest.workers.dev/chat`。xAI 密钥不在前端、不在这个仓库、也不在 Actions 里。Worker 还没部署、或密钥还没设上时，终端只显示失败，不会编造一句回复。三维线框头像没有挂载。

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

`npm run build` 会按已提交的 `public/neural-status.json` 和 `public/x-status.json` 重新生成两张状态卡，再做类型检查和 Vite 构建。`brain/` 在开发和构建时复制到站点的 `/brain/`。

手动重拉公开活动（需要能访问 GitHub API；Actions 里用自带的 `GITHUB_TOKEN` 即可）：

```bash
npm run sync:activity
```

数据没变时，脚本不改文件。这个脚本不调用 X，也不发帖。

## 神经链路 Worker

源码在 `worker/neural-link/`。配置是 `worker/neural-link/wrangler.toml`。

- Worker 名称：`neural-link`
- `workers_dev = true`。账号子域已经是 `lukebest` 时，公开地址是 `https://neural-link.lukebest.workers.dev`
- 聊天路径：`POST /chat`。预检是同一个路径的 `OPTIONS`
- 允许的来源只有 `https://lukebest.github.io`，以及 `http://localhost:<port>` 和 `http://127.0.0.1:<port>`。其他 Origin 会被拒绝，响应也不会把那个 Origin 反射回去
- 模型名是普通变量 `XAI_MODEL`，默认 `grok-4.7`（xAI Chat Completions 文档里的当前模型）。要换模型，改这个变量再部署。它不是密钥
- 上游是 `POST https://api.x.ai/v1/chat/completions`。地址写死在 Worker 里，不能用配置改到别的主机
- 密钥绑定名是 `XAI_API_KEY`，类型是 secret_text。`wrangler.toml` 只在 `[secrets] required` 里声明这个名字，没有值

部署和写入密钥由你自己做。这个仓库不会部署 Worker。

```bash
npx wrangler deploy --config worker/neural-link/wrangler.toml
npx wrangler secret put XAI_API_KEY --config worker/neural-link/wrangler.toml
```

第二条命令会提示你输入密钥。不要把密钥写进命令行历史以外的文件，不要提交 `.dev.vars`、`.env` 或 wrangler 配置。本地调试如果需要，把 `XAI_API_KEY` 放在 `worker/neural-link/.dev.vars`（已忽略）。

系统提示把回复限定为公开数字分身：每条回复都要带「数字分身 / digital twin」，不能假装是 Luke。可用的事实只有请求里的 `facts` / `messages`，以及随 Worker 打包的公开 `brain/` 文件。其中 `public_x_memory.md` 是公开 X 帖的草稿摘要，不是生平。它不能用来填写或重写 `views.md`、`voice.md`、`projects.md`、`tech_stack.md`。这四个文件是 Luke 在 2026-12-05 要求的一次性草稿，`asserted_by` 是 `luke-request:2026-12-05`，状态保持 `draft`，同步不会重写。`views.md` 只用已经存进 `public/x-status.json` 的公开帖。`tech_stack.md`、`projects.md`、`voice.md` 只用那份快照里的公开帖，以及当天公开 GitHub API 列出的 `lukebest` 公开仓库。聊天只能复述文件里已经写明的句子和来源 URL；文件里没有的主题仍是未知。这四份都不是生平。别的文件如果还把它们说成占位，不能抹掉文件里已经写下的句子。密钥缺失时 Worker 返回 `missing_key`，不会去调用 xAI。合并到 `master` 不会把新的 `brain/` 送进已经部署的 Worker；聊天要用上这份记忆，需要再执行一次上面的 `wrangler deploy`（只更新打包内容，不在这个仓库里部署）。

调用 xAI 时要把运行时的 `fetch` 绑在 Worker 全局对象上。把 `globalThis.fetch` 放进普通对象再当方法调用，会在请求离开 Worker 之前抛出 `TypeError`（Illegal invocation），以前被记成不带类别的 `upstream_unreachable`。密钥会先去掉首尾空白。去掉之后如果还含有 Workers 无法发出的请求头字符（NUL、回车、换行，以及其他除制表符以外的控制字符和 DEL），接口返回 `invalid_key`，不会请求 xAI，也不会把密钥写进响应或日志。合并到 `master` 不会更新已经部署的 Worker，需要再执行一次上面的 `wrangler deploy`。

## 这一版有什么

- 终端界面。状态区、光学窗里的状态卡、最近 3 条 GitHub issue、`[ > ping_me ]` / `[ > ask_tech ]`（仍是打开本仓库的新 Issue）、底部神经链路。
- 三个 issue 槽显示本仓库最新的 3 条 issue：标题、状态、日期、短摘录，并链到 GitHub。不足 3 条就留空，不编造。数据来自提交进仓库的 `public/issues.json`。浏览器可以再试一次公开 API；失败就继续用这份快照。
- **接入神经链路 / ENTER NEURAL LINK** 会把这一行 POST 到 Worker。成功时，会话里显示署名数字分身的回复。失败时只显示错误。
- 语音是 Web Speech API。只有按下「语音输入」之后才请求麦克风。最终识别结果走同一条发送路径。浏览器没有语音能力时，按钮显示不可用。页面加载不会开始识别。

## 状态卡

`scripts/generate-hud.mjs` 生成 `public/hud.svg`（中文，地址仍是 `https://lukebest.github.io/hud.svg`）和 `public/hud.en.svg`。动画只有 CSS 和 SMIL，SVG 里没有脚本。`prefers-reduced-motion: reduce` 时，打字和扫描停住，全文直接可见。

代码核用 `public/neural-status.json`。那是 GitHub 官方 API 的公开事件、最近推送的公开仓库、仓库星标，以及能取到的语言字节占比。每条都带日期和来源。接口没给的数字写成不可用，不填样本。热力格是这次抓到的公开事件，不是贡献图。

信号核读 `public/x-status.json`。已提交的快照是 `synced`：公开账号是 `@Luke_Shanks_Liu`（`https://x.com/Luke_Shanks_Liu`），`posts` 是这份快照里的公开帖原文。页面和状态卡显示这个账号和这些帖。`handle` 为空时仍写「尚未同步 / NOT YET SYNCED」，不会编造帖子或账号。GitHub 用户接口上的 `twitter_username` 也不会被抄进来。

同步脚本只保留文件里已经有的帖，不改帖子正文，并强制 `outbound.mode` 为 `draft_only`、`outbound.publishes` 为 `false`。草稿数组只留在文件里。这个仓库没有按钮、脚本或 Action 会把草稿发到 X。Actions 不调用 X API，也不读取 X 令牌。

## 公开活动同步

工作流是 `.github/workflows/sync-public-activity.yml`。

- 只在每天一次的 `schedule` 和手动 `workflow_dispatch` 时跑。跑在 `master`。
- 权限只有 `contents: write`，用来在数据真的变化时提交快照。没有 Pages 的 `pages: write` 或 `id-token: write`。没有 X 令牌。
- 不要给它加 `push` 触发。它自己会提交到 `master`，`push` 触发会让它跟着自己的输出再跑。
- 提交用的是 `GITHUB_TOKEN`。GitHub 不会用这个 token 的 push 再去启动别的 `push` 工作流，所以这条链路不会自己打转。
- Pages 工作流另外监听「Sync public activity」成功结束（`workflow_run`）。成功时部署当前 `master`。Pages 本身不提交，所以同步不会被部署再次唤醒。
- 一次运行会写的只有 `public/neural-status.json`、`public/issues.json`、`public/x-status.json`、`public/hud.svg`、`public/hud.en.svg`、`brain/recent_memory.md` 和 `brain/public_x_memory.md`。指纹没变就不提交。`public_x_memory.md` 只在快照的 `fetched_at` 还没写进该文件时追加一节，不改已有节，也不调用 X API。
- 这是数据提交，不是功能开发。功能改动仍然走 pull request。Pages 只在 `master` 上部署；pull request 只构建和测试。

`brain/recent_memory.md` 可以由这个工作流写成 `draft`，`asserted_by` 是 `workflow:sync-public-activity`。里面只有公开 API 事实，以及 X 快照里已经有的字段。它不会把 `views.md`、`voice.md`、`projects.md`、`tech_stack.md` 改成 active，也不会重写这四份已经写下的草稿，也不写性格、观点、口头禅、邮箱或姓名。

## 记忆

规则在 `brain/SCHEMA.md`。`recent_memory.md` 和 `public_x_memory.md` 是工作流可写的公开信号草稿。`views.md`、`tech_stack.md`、`projects.md`、`voice.md` 可以在 Luke 要求后写成带来源的一次性草稿，状态保持 `draft`，同步不会重写。聊天只复述草稿里已经写明的句子和来源；没写的主题仍是未知。`public_x_memory.md` 里的帖不能当成改写这四个文件的许可。

## 以后如果要做 GitHub profile README

公开的 `lukebest/lukebest` 目前不存在。这个仓库没有创建它。

以后如果单独加一个很薄的 profile README，可以引用这张卡片：

```html
<img src="https://lukebest.github.io/hud.svg" alt="lukebest status card" />
```

那要等这张卡已经随 `master` 发布。卡上的信号核使用 `public/x-status.json` 里已经写好的公开帖快照。
