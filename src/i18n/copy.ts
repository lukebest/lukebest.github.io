export type Locale = "zh" | "en";

export type NoticeCode = "empty" | "held";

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
    speech: { dormant: string };
    wireframe: { unmounted: string };
    memoryBank: string;
    roles: { rules: string; stub: string };
    publicLinks: string;
    profile: string;
    separateRepo: string;
    wikiNote: string;
    phaseNote: string;
  };
  transcript: {
    title: string;
    clear: string;
    held: string;
    empty: string;
    quiet: string;
    reply: string;
    input: string;
    system: string;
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
    note: "status card is placeholder data",
    mount: "mount empty",
    boot: `LAYER-2 HOST BOOT
operator ...... lukebest
host .......... lukebest.github.io
construct ..... public digital twin
phase ......... 1 · terminal shell
memory ........ stubs only
uplink ........ not commissioned
chat .......... no backend in this build
optic ......... mount empty
standby.`,
    cardAlt:
      "Placeholder status card for lukebest. Code Core and Signal Core show sample data, not live GitHub or X activity.",
    cardSrc: "/hud.en.svg",
    cardPath: "/hud.en.svg",
    cardCaption: "generated card · sample numbers · no live feed",
  },
  vitals: {
    title: "Vitals",
    rows: [
      { id: "operator", label: "OPERATOR", value: "lukebest" },
      { id: "host", label: "HOST", value: "lukebest.github.io" },
      { id: "construct", label: "CONSTRUCT", value: "public digital twin" },
      { id: "state", label: "STATE", value: "rebuild" },
      { id: "memory", label: "MEMORY", value: "stubs only" },
      { id: "uplink", label: "UPLINK", value: "standby", tone: "standby" },
    ],
    voice: "VOICE",
    wire: "WIREFRAME",
    speech: { dormant: "dormant" },
    wireframe: { unmounted: "unmounted" },
    memoryBank: "Memory bank",
    roles: { rules: "rules", stub: "stub" },
    publicLinks: "Public links",
    profile: "profile",
    separateRepo: "separate repo",
    wikiNote: "Quartz wiki is not served here. Its source repo was not modified.",
    phaseNote: "Voice and the 3D wireframe avatar are not wired in this phase.",
  },
  transcript: {
    title: "Latest 3 exchanges",
    clear: "clear local buffer",
    held: "held locally",
    empty: "empty",
    quiet: "no exchange in this buffer",
    reply: "NOT ANSWERED · uplink offline · not transmitted",
    input: "IN",
    system: "SYS",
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
    phase: "phase 1 · standby",
    field: "Line to hold locally",
    placeholder: "local line, not sent",
    kicker: "no uplink",
    submit: "ENTER NEURAL LINK",
    hint: "Phase 1 has no chat backend. Submitting holds the line locally and does not generate a reply.",
  },
  notices: {
    empty: "No carrier. The field is empty. Nothing was sent.",
    held: "Held in this browser only. Uplink is offline, so no reply was generated and nothing was transmitted.",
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
    note: "状态卡为占位数据",
    mount: "挂载空",
    boot: `L2 主机引导
操作员 ...... lukebest
主机 ........ lukebest.github.io
构造 ........ 公开数字孪生
阶段 ........ 1 · 终端壳体
记忆 ........ 仅占位
上行 ........ 未接通
对话 ........ 本构建无后端
光学 ........ 挂载空
待机。`,
    cardAlt: "lukebest 的占位状态卡。代码核与信号核为样本数据，不是实时 GitHub 或 X 活动。",
    cardSrc: "/hud.svg",
    cardPath: "/hud.svg",
    cardCaption: "生成卡 · 样本数字 · 无实时馈送",
  },
  vitals: {
    title: "体征",
    rows: [
      { id: "operator", label: "操作员", value: "lukebest" },
      { id: "host", label: "主机", value: "lukebest.github.io" },
      { id: "construct", label: "构造", value: "公开数字孪生" },
      { id: "state", label: "状态", value: "重建中" },
      { id: "memory", label: "记忆", value: "仅占位" },
      { id: "uplink", label: "上行", value: "待机", tone: "standby" },
    ],
    voice: "语音",
    wire: "线框",
    speech: { dormant: "休眠" },
    wireframe: { unmounted: "未挂载" },
    memoryBank: "记忆库",
    roles: { rules: "规则", stub: "占位" },
    publicLinks: "公开链接",
    profile: "主页",
    separateRepo: "独立仓库",
    wikiNote: "本站不提供 Quartz wiki。其源仓库未被改动。",
    phaseNote: "本阶段未接入语音与三维线框头像。",
  },
  transcript: {
    title: "最近 3 条问答",
    clear: "清空本地缓冲",
    held: "仅本地保留",
    empty: "空槽",
    quiet: "缓冲内无问答",
    reply: "未作答 · 上行离线 · 未发送",
    input: "输入",
    system: "系统",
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
    phase: "阶段 1 · 待机",
    field: "本地保留的一行",
    placeholder: "本地一行，不发送",
    kicker: "无上行",
    submit: "接入神经链路",
    hint: "阶段 1 没有聊天后端。提交只在本地保留这一行，不会生成回复。",
  },
  notices: {
    empty: "无载波。字段为空。什么都没发出。",
    held: "仅保留在此浏览器。上行离线，所以未生成回复，也未发送。",
  },
};

export const copy: Record<Locale, Copy> = { zh, en };
