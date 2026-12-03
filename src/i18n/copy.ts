export type Locale = "zh" | "en";

export type NoticeCode = "empty" | "held" | "voice-denied" | "voice-error";

export type Copy = {
  meta: { htmlLang: string; title: string; description: string };
  skip: string;
  lang: { group: string; kicker: string };
  header: {
    brand: string;
    title: string;
    chassis: string;
    clock: string;
    carrier: string;
    carrierTitle: string;
    jump: string;
  };
  optic: {
    title: string;
    note: string;
    mount: string;
    boot: string;
    cardAlt: string;
    cardSrc: string;
    cardPath: string;
    cardCaption: string;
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
    localReply: string;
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
    phase: string;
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
      "Public digital-twin host for GitHub user lukebest. Terminal rebuild in progress. The neural link is not online.",
  },
  skip: "skip to neural link",
  lang: { group: "Interface language", kicker: "LANG" },
  header: {
    brand: "SYS / lukebest",
    title: "digital twin host",
    chassis: "chassis",
    clock: "UTC clock",
    carrier: "NO CARRIER",
    carrierTitle: "The neural link is not commissioned",
    jump: "NEURAL LINK · STANDBY",
  },
  optic: {
    title: "Optic",
    note: "Code Core is a public GitHub snapshot · Signal Core is not connected to X",
    mount: "mount empty",
    boot: `LAYER-2 HOST BOOT
operator ...... lukebest
host .......... lukebest.github.io
construct ..... public digital twin
memory ........ public activity draft
uplink ........ offline
chat .......... no backend in this build
voice ......... local, after you ask
signal ........ X not connected
standby.`,
    cardAlt:
      "Status card for lukebest. Code Core shows a dated public GitHub snapshot. Signal Core is not connected to X and shows no posts.",
    cardSrc: "/hud.en.svg",
    cardPath: "/hud.en.svg",
    cardCaption: "generated card · public GitHub snapshot · X not connected",
  },
  vitals: {
    title: "Vitals",
    rows: [
      { id: "operator", label: "OPERATOR", value: "lukebest" },
      { id: "host", label: "HOST", value: "lukebest.github.io" },
      { id: "construct", label: "CONSTRUCT", value: "public digital twin" },
      { id: "state", label: "STATE", value: "rebuild" },
      { id: "memory", label: "MEMORY", value: "public activity draft" },
      { id: "uplink", label: "UPLINK", value: "offline", tone: "standby" },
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
    phaseNote: "Voice transcribes on this device only after you press the button. The 3D wireframe is not mounted. Chat is offline.",
  },
  transcript: {
    title: "Latest 3 exchanges",
    source:
      "These three slots are the latest GitHub issues in this repo. Fewer than three stays empty. A live refresh that fails keeps the snapshot. A reply line is the digital twin, not Luke.",
    clear: "clear local buffer",
    held: "held locally",
    empty: "empty",
    quiet: "no GitHub issue in this slot",
    localTitle: "local unanswered lines",
    localEmpty: "nothing held in this browser",
    localReply: "NOT ANSWERED · uplink offline · not transmitted",
    twin: "digital twin",
    twinReply: "no reply · uplink offline · not Luke",
    input: "IN",
    system: "SYS",
    noExcerpt: "no issue text",
    stateOpen: "open",
    stateClosed: "closed",
  },
  commands: {
    title: "Commands",
    fine: "These open GitHub issues on this repository. They do not start a chat.",
    items: [
      {
        id: "ping_me",
        hint: "opens a GitHub issue",
        issueBody:
          "Opened from the digital-twin terminal command ping_me.\n\nThis is a GitHub issue, not a live chat. The neural link is not commissioned.\n\n---\n\n",
      },
      {
        id: "ask_tech",
        hint: "opens a GitHub issue",
        issueBody:
          "Opened from the digital-twin terminal command ask_tech.\n\nThis is a GitHub issue, not a live chat. The neural link is not commissioned.\n\nTopic:\n\nContext:\n",
      },
    ],
  },
  sill: {
    title: "Neural link",
    phase: "uplink offline",
    field: "Line to hold locally",
    placeholder: "local line, not sent",
    kicker: "no uplink",
    submit: "ENTER NEURAL LINK",
    hint: "No chat backend. Submit or voice holds the line in this browser and does not generate a reply. The microphone starts only after you press voice input.",
    voiceKicker: "local",
    voiceStart: "voice input",
    voiceStop: "stop voice",
    voiceUnavailable: "voice unavailable",
  },
  notices: {
    empty: "No carrier. The field is empty. Nothing was sent.",
    held: "Held in this browser only. Uplink is offline, so no reply was generated and nothing was transmitted.",
    "voice-denied": "Microphone permission was denied. Recognition did not start, and nothing was sent.",
    "voice-error": "Voice recognition failed. Nothing was sent.",
  },
};

const zh: Copy = {
  meta: {
    htmlLang: "zh-CN",
    title: "lukebest // 数字孪生",
    description: "GitHub 用户 lukebest 的公开数字孪生主机。终端正在重建。神经链路未上线。",
  },
  skip: "跳到神经链路",
  lang: { group: "界面语言", kicker: "语言" },
  header: {
    brand: "系统 / lukebest",
    title: "数字孪生主机",
    chassis: "机架",
    clock: "UTC 时钟",
    carrier: "无载波",
    carrierTitle: "神经链路未接通",
    jump: "神经链路 · 待机",
  },
  optic: {
    title: "光学",
    note: "代码核为公开 GitHub 快照 · 信号核未连接 X",
    mount: "挂载空",
    boot: `L2 主机引导
操作员 ...... lukebest
主机 ........ lukebest.github.io
构造 ........ 公开数字孪生
记忆 ........ 公开活动草稿
上行 ........ 离线
对话 ........ 本构建无后端
语音 ........ 按下后仅在本机
信号 ........ 未连接 X
待机。`,
    cardAlt: "lukebest 状态卡。代码核是标明日期的公开 GitHub 快照。信号核未连接 X，没有帖子。",
    cardSrc: "/hud.svg",
    cardPath: "/hud.svg",
    cardCaption: "生成卡 · 公开 GitHub 快照 · X 未连接",
  },
  vitals: {
    title: "体征",
    rows: [
      { id: "operator", label: "操作员", value: "lukebest" },
      { id: "host", label: "主机", value: "lukebest.github.io" },
      { id: "construct", label: "构造", value: "公开数字孪生" },
      { id: "state", label: "状态", value: "重建中" },
      { id: "memory", label: "记忆", value: "公开活动草稿" },
      { id: "uplink", label: "上行", value: "离线", tone: "standby" },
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
    phaseNote: "语音只在按下按钮后于本机听写。三维线框未挂载。聊天未接通。",
  },
  transcript: {
    title: "最近 3 条问答",
    source:
      "这三槽是本仓库最新的 GitHub issue。不足 3 条就留空。实时刷新失败时仍用快照。回复行署名数字分身，不是 Luke 本人。",
    clear: "清空本地缓冲",
    held: "仅本地保留",
    empty: "空槽",
    quiet: "此槽没有 GitHub issue",
    localTitle: "本地未答行",
    localEmpty: "浏览器里没有未答行",
    localReply: "未作答 · 上行离线 · 未发送",
    twin: "数字分身",
    twinReply: "未作答 · 上行离线 · 不是 Luke 本人",
    input: "输入",
    system: "系统",
    noExcerpt: "issue 无正文",
    stateOpen: "开放",
    stateClosed: "已关闭",
  },
  commands: {
    title: "指令",
    fine: "这些会在本仓库打开 GitHub issue。不会启动对话。",
    items: [
      {
        id: "ping_me",
        hint: "打开 GitHub issue",
        issueBody:
          "由数字孪生终端指令 ping_me 打开。\n\n这是 GitHub issue，不是实时对话。神经链路未接通。\n\n---\n\n",
      },
      {
        id: "ask_tech",
        hint: "打开 GitHub issue",
        issueBody:
          "由数字孪生终端指令 ask_tech 打开。\n\n这是 GitHub issue，不是实时对话。神经链路未接通。\n\n主题：\n\n上下文：\n",
      },
    ],
  },
  sill: {
    title: "神经链路",
    phase: "上行离线",
    field: "本地保留的一行",
    placeholder: "本地一行，不发送",
    kicker: "无上行",
    submit: "接入神经链路",
    hint: "没有聊天后端。提交或语音只把这一行留在浏览器里，不会生成回复。麦克风只在按下语音输入后才会请求。",
    voiceKicker: "本地",
    voiceStart: "语音输入",
    voiceStop: "停止听写",
    voiceUnavailable: "语音不可用",
  },
  notices: {
    empty: "无载波。字段为空。什么都没发出。",
    held: "仅保留在此浏览器。上行离线，所以未生成回复，也未发送。",
    "voice-denied": "麦克风被拒绝。没有开始听写，也没有发送。",
    "voice-error": "听写失败。没有发送。",
  },
};

export const copy: Record<Locale, Copy> = { zh, en };
