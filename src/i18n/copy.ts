import type { LinkPhase } from "../phase2/uplink";

export type Locale = "zh" | "en";

export type NoticeCode =
  | "empty"
  | "sending"
  | "replied"
  | "unreachable"
  | "missing_key"
  | "rejected"
  | "upstream"
  | "empty_reply"
  | "voice-denied"
  | "voice-error";

export type Copy = {
  meta: { htmlLang: string; title: string; description: string };
  skip: string;
  lang: { group: string; kicker: string };
  header: {
    brand: string;
    title: string;
    chassis: string;
    clock: string;
    carrier: Record<LinkPhase, string>;
    carrierTitle: string;
    jump: string;
  };
  optic: {
    title: string;
    note: string;
    noteSynced: string;
    signalTitle: string;
    mount: string;
    boot: string;
    cardAlt: string;
    cardSrc: string;
    cardPath: string;
    cardCaption: string;
    signalEmpty: string;
    signalSynced: string;
    signalDraft: string;
    signalPost: string;
  };
  vitals: {
    title: string;
    rows: ReadonlyArray<{ id: string; label: string; value: string; tone?: "standby" }>;
    voice: string;
    wire: string;
    speech: { available: string; unsupported: string };
    wireframe: { unmounted: string };
    memoryBank: string;
    roles: { rules: string; stub: string; draft: string };
    publicLinks: string;
    profile: string;
    separateRepo: string;
    wikiNote: string;
    phaseNote: string;
  };
  transcript: {
    title: string;
    source: string;
    clear: string;
    held: string;
    empty: string;
    quiet: string;
    localTitle: string;
    localEmpty: string;
    pending: string;
    failedReply: string;
    twin: string;
    twinReply: string;
    input: string;
    system: string;
    noExcerpt: string;
    stateOpen: string;
    stateClosed: string;
  };
  commands: {
    title: string;
    fine: string;
    items: ReadonlyArray<{ id: "ping_me" | "ask_tech"; hint: string; issueBody: string }>;
  };
  sill: {
    title: string;
    phase: Record<LinkPhase, string>;
    field: string;
    placeholder: string;
    kicker: string;
    submit: string;
    hint: string;
    voiceKicker: string;
    voiceStart: string;
    voiceStop: string;
    voiceUnavailable: string;
  };
  notices: Record<NoticeCode, string>;
};

const en: Copy = {
  meta: {
    htmlLang: "en",
    title: "lukebest // digital twin",
    description:
      "Public digital-twin host for GitHub user lukebest. The neural link calls a Cloudflare Worker. If that call fails, the terminal does not invent a reply.",
  },
  skip: "skip to neural link",
  lang: { group: "Interface language", kicker: "LANG" },
  header: {
    brand: "SYS / lukebest",
    title: "digital twin host",
    chassis: "chassis",
    clock: "UTC clock",
    carrier: {
      standby: "LINK STANDBY",
      sending: "SENDING",
      answered: "ANSWERED",
      unreachable: "UNREACHABLE",
      failed: "NO REPLY",
    },
    carrierTitle: "Submit calls the neural-link Worker. A failure does not invent a reply.",
    jump: "NEURAL LINK",
  },
  optic: {
    title: "Optic",
    note: "Code Core is a public GitHub snapshot · Signal Core X is not yet synced",
    noteSynced: "Code Core is a public GitHub snapshot · Signal Core X @{handle} · {count} snapshot posts",
    signalTitle: "Signal Core",
    mount: "mount empty",
    boot: `LAYER-2 HOST BOOT
operator ...... lukebest
host .......... lukebest.github.io
construct ..... public digital twin
memory ........ public activity draft
uplink ........ worker configured
chat .......... neural-link.lukebest.workers.dev/chat
voice ......... local, after you ask
signal ........ see x-status snapshot
standby.`,
    cardAlt:
      "Status card for lukebest. Code Core shows a dated public GitHub snapshot. Signal Core reads the public X snapshot and shows not yet synced when no handle is recorded.",
    cardSrc: "/hud.en.svg",
    cardPath: "/hud.en.svg",
    cardCaption: "generated card · public GitHub snapshot · X snapshot",
    signalEmpty: "not yet synced · no public X handle in the snapshot · no posts",
    signalSynced: "@{handle} · {count} public posts in the snapshot · draft only, nothing publishes",
    signalDraft: "draft · not published",
    signalPost: "public post",
  },
  vitals: {
    title: "Vitals",
    rows: [
      { id: "operator", label: "OPERATOR", value: "lukebest" },
      { id: "host", label: "HOST", value: "lukebest.github.io" },
      { id: "construct", label: "CONSTRUCT", value: "public digital twin" },
      { id: "state", label: "STATE", value: "rebuild" },
      { id: "memory", label: "MEMORY", value: "public activity draft" },
      { id: "uplink", label: "UPLINK", value: "worker configured", tone: "standby" },
    ],
    voice: "VOICE",
    wire: "WIREFRAME",
    speech: { available: "press to start", unsupported: "unavailable" },
    wireframe: { unmounted: "unmounted" },
    memoryBank: "Memory bank",
    roles: { rules: "rules", stub: "stub", draft: "draft" },
    publicLinks: "Public links",
    profile: "profile",
    separateRepo: "separate repo",
    wikiNote: "Quartz wiki is not served here. Its source repo was not modified.",
    phaseNote:
      "Voice transcribes on this device only after you press the button. The 3D wireframe is not mounted. Chat calls the neural-link Worker and does not invent a reply if that call fails.",
  },
  transcript: {
    title: "Latest 3 exchanges",
    source:
      "These three slots are the latest GitHub issues in this repo. Fewer than three stays empty. A live refresh that fails keeps the snapshot. A reply line is the digital twin, not Luke.",
    clear: "clear session",
    held: "this session",
    empty: "empty",
    quiet: "no GitHub issue in this slot",
    localTitle: "this session",
    localEmpty: "nothing sent in this session",
    pending: "requesting · no reply yet",
    failedReply: "no reply · link failed · nothing invented",
    twin: "digital twin",
    twinReply: "this slot is a GitHub issue, not chat · not Luke",
    input: "IN",
    system: "SYS",
    noExcerpt: "no issue text",
    stateOpen: "open",
    stateClosed: "closed",
  },
  commands: {
    title: "Commands",
    fine: "These open GitHub issues on this repository. They do not start a chat and they do not publish to X.",
    items: [
      {
        id: "ping_me",
        hint: "opens a GitHub issue",
        issueBody:
          "Opened from the digital-twin terminal command ping_me.\n\nThis is a GitHub issue, not the neural-link chat. Nothing here is published to X.\n\n---\n\n",
      },
      {
        id: "ask_tech",
        hint: "opens a GitHub issue",
        issueBody:
          "Opened from the digital-twin terminal command ask_tech.\n\nThis is a GitHub issue, not the neural-link chat. Nothing here is published to X.\n\nTopic:\n\nContext:\n",
      },
    ],
  },
  sill: {
    title: "Neural link",
    phase: {
      standby: "standby · will send",
      sending: "sending",
      answered: "digital twin replied",
      unreachable: "worker unreachable",
      failed: "no reply",
    },
    field: "Line to send",
    placeholder: "a line for the digital twin",
    kicker: "send",
    submit: "ENTER NEURAL LINK",
    hint: "Submit POSTs this line to the neural-link Worker. A failure shows an error and does not invent a reply. A reply is labeled digital twin, not Luke. The microphone starts only after you press voice input.",
    voiceKicker: "local",
    voiceStart: "voice input",
    voiceStop: "stop voice",
    voiceUnavailable: "voice unavailable",
  },
  notices: {
    empty: "No carrier. The field is empty. Nothing was sent.",
    sending: "Requesting the neural-link Worker. There is no reply yet.",
    replied: "The digital twin replied. This is not Luke.",
    unreachable: "The neural link did not connect. There is no reply, and none was invented.",
    missing_key: "The Worker secret is not set. There is no reply, and none was invented.",
    rejected: "The Worker rejected this origin. There is no reply, and none was invented.",
    upstream: "The Worker returned an error. There is no reply, and none was invented.",
    empty_reply: "The Worker returned no assistant text. There is no reply, and none was invented.",
    "voice-denied": "Microphone permission was denied. Recognition did not start, and nothing was sent.",
    "voice-error": "Voice recognition failed. Nothing was sent.",
  },
};

const zh: Copy = {
  meta: {
    htmlLang: "zh-CN",
    title: "lukebest // 数字孪生",
    description: "GitHub 用户 lukebest 的公开数字孪生主机。神经链路会请求 Cloudflare Worker。连不上时不会编造回复。",
  },
  skip: "跳到神经链路",
  lang: { group: "界面语言", kicker: "语言" },
  header: {
    brand: "系统 / lukebest",
    title: "数字孪生主机",
    chassis: "机架",
    clock: "UTC 时钟",
    carrier: {
      standby: "链路待命",
      sending: "发送中",
      answered: "已应答",
      unreachable: "不可达",
      failed: "无回复",
    },
    carrierTitle: "提交会请求 neural-link Worker。失败时不编造回复。",
    jump: "神经链路",
  },
  optic: {
    title: "光学",
    note: "代码核为公开 GitHub 快照 · 信号核 X 尚未同步",
    noteSynced: "代码核为公开 GitHub 快照 · 信号核 X @{handle} · {count} 条快照帖",
    signalTitle: "信号核",
    mount: "挂载空",
    boot: `L2 主机引导
操作员 ...... lukebest
主机 ........ lukebest.github.io
构造 ........ 公开数字孪生
记忆 ........ 公开活动草稿
上行 ........ 已配置 Worker
对话 ........ neural-link.lukebest.workers.dev/chat
语音 ........ 按下后仅在本机
信号 ........ 见 x-status 快照
待命。`,
    cardAlt: "lukebest 状态卡。代码核是标明日期的公开 GitHub 快照。信号核读取公开 X 快照；没有已记录账号时显示尚未同步。",
    cardSrc: "/hud.svg",
    cardPath: "/hud.svg",
    cardCaption: "生成卡 · 公开 GitHub 快照 · X 快照",
    signalEmpty: "尚未同步 · 快照里没有公开 X 账号 · 没有帖子",
    signalSynced: "@{handle} · 快照里 {count} 条公开帖 · 仅草稿，不会发布",
    signalDraft: "草稿 · 未发布",
    signalPost: "公开帖",
  },
  vitals: {
    title: "体征",
    rows: [
      { id: "operator", label: "操作员", value: "lukebest" },
      { id: "host", label: "主机", value: "lukebest.github.io" },
      { id: "construct", label: "构造", value: "公开数字孪生" },
      { id: "state", label: "状态", value: "重建中" },
      { id: "memory", label: "记忆", value: "公开活动草稿" },
      { id: "uplink", label: "上行", value: "已配置 Worker", tone: "standby" },
    ],
    voice: "语音",
    wire: "线框",
    speech: { available: "待按下", unsupported: "不可用" },
    wireframe: { unmounted: "未挂载" },
    memoryBank: "记忆库",
    roles: { rules: "规则", stub: "占位", draft: "草稿" },
    publicLinks: "公开链接",
    profile: "主页",
    separateRepo: "独立仓库",
    wikiNote: "本站不提供 Quartz wiki。其源仓库未被改动。",
    phaseNote: "语音只在按下按钮后于本机听写。三维线框未挂载。聊天请求发往 neural-link Worker，失败不会假装在线。",
  },
  transcript: {
    title: "最近 3 条问答",
    source: "这三槽是本仓库最新的 GitHub issue。不足 3 条就留空。实时刷新失败时仍用快照。回复行署名数字分身，不是 Luke 本人。",
    clear: "清空本次会话",
    held: "本次会话",
    empty: "空槽",
    quiet: "此槽没有 GitHub issue",
    localTitle: "本次会话",
    localEmpty: "这次会话还没有发送",
    pending: "正在请求 · 还没有回复",
    failedReply: "没有回复 · 链路失败 · 未编造",
    twin: "数字分身",
    twinReply: "此槽是 GitHub issue，不是聊天 · 不是 Luke 本人",
    input: "输入",
    system: "系统",
    noExcerpt: "issue 无正文",
    stateOpen: "开放",
    stateClosed: "已关闭",
  },
  commands: {
    title: "指令",
    fine: "这些会在本仓库打开 GitHub issue。不会启动对话，也不会发到 X。",
    items: [
      {
        id: "ping_me",
        hint: "打开 GitHub issue",
        issueBody: "由数字孪生终端指令 ping_me 打开。\n\n这是 GitHub issue，不是神经链路对话。这里不会发到 X。\n\n---\n\n",
      },
      {
        id: "ask_tech",
        hint: "打开 GitHub issue",
        issueBody: "由数字孪生终端指令 ask_tech 打开。\n\n这是 GitHub issue，不是神经链路对话。这里不会发到 X。\n\n主题：\n\n上下文：\n",
      },
    ],
  },
  sill: {
    title: "神经链路",
    phase: {
      standby: "待命 · 可发送",
      sending: "发送中",
      answered: "数字分身已回复",
      unreachable: "Worker 不可达",
      failed: "没有回复",
    },
    field: "要发送的一行",
    placeholder: "发给数字分身的一行",
    kicker: "发送",
    submit: "接入神经链路",
    hint: "提交会把这一行 POST 到 neural-link Worker。失败只显示错误，不会编造回复。回复署名数字分身，不是 Luke 本人。麦克风只在按下语音输入后才会请求。",
    voiceKicker: "本地",
    voiceStart: "语音输入",
    voiceStop: "停止听写",
    voiceUnavailable: "语音不可用",
  },
  notices: {
    empty: "无载波。字段为空。什么都没发出。",
    sending: "正在请求 neural-link Worker。还没有回复。",
    replied: "收到数字分身的回复。这不是 Luke 本人。",
    unreachable: "神经链路没有连上。没有回复，也没有编造。",
    missing_key: "Worker 没有配置密钥。没有回复，也没有编造。",
    rejected: "Worker 拒绝了这个来源。没有回复，也没有编造。",
    upstream: "Worker 返回了错误。没有回复，也没有编造。",
    empty_reply: "Worker 没有返回助手文本。没有回复，也没有编造。",
    "voice-denied": "麦克风被拒绝。没有开始听写，也没有发送。",
    "voice-error": "听写失败。没有发送。",
  },
};

export const copy: Record<Locale, Copy> = { zh, en };
