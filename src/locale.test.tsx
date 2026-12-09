import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { App } from "./App";

const STORAGE_KEY = "lukebest.locale";

const BRAIN_FILES = [
  "SCHEMA.md",
  "tech_stack.md",
  "projects.md",
  "voice.md",
  "views.md",
  "recent_memory.md",
  "public_x_memory.md",
];

function metaDescription(): string {
  return document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
}

function expectMemoryBankHidden() {
  expect(screen.queryByRole("heading", { name: "记忆库" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Memory bank" })).not.toBeInTheDocument();
  expect(document.querySelector('a[href^="/brain/"]')).toBeNull();
  for (const file of BRAIN_FILES) {
    expect(document.body).not.toHaveTextContent(file);
  }
  expect(document.body).not.toHaveTextContent("公开活动草稿");
  expect(document.body).not.toHaveTextContent("public activity draft");
  expect(document.body).not.toHaveTextContent("记忆库");
  expect(document.body).not.toHaveTextContent("Memory bank");
}

describe("locale", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("defaults to English when nothing is saved, even if the browser language is Chinese", () => {
    localStorage.removeItem(STORAGE_KEY);
    vi.stubGlobal("navigator", {
      ...navigator,
      language: "zh-CN",
      languages: ["zh-CN"],
    });

    render(<App />);

    expect(navigator.language).toBe("zh-CN");
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.title).toBe("lukebest // digital twin");
    expect(metaDescription()).toContain("does not invent a reply");
    expect(screen.getByRole("heading", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Public links" })).toBeInTheDocument();
    expect(screen.queryByText("MEMORY")).not.toBeInTheDocument();
    expectMemoryBankHidden();
    expect(screen.getByRole("heading", { name: "Optic" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Latest 3 exchanges" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Commands" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Neural link" })).toBeInTheDocument();
    expect(screen.getAllByText("empty")).toHaveLength(3);
    expect(screen.getAllByText("no GitHub issue in this slot")).toHaveLength(3);
    expect(screen.getByText("nothing sent in this session")).toBeInTheDocument();
    expect(screen.getByTestId("voice-button")).toHaveTextContent("voice unavailable");
    expect(screen.getByTestId("neural-sill")).toHaveAttribute("data-uplink", "standby");
    expect(screen.getByTestId("signal-core")).toHaveAttribute("data-x-status", "synced");
    expect(screen.getByTestId("signal-core")).toHaveTextContent("@Luke_Shanks_Liu");
    expect(screen.getByTestId("signal-core")).toHaveTextContent("27");
    expect(screen.getByText("Code Core is a public GitHub snapshot · Signal Core X @Luke_Shanks_Liu · 27 snapshot posts")).toBeInTheDocument();
    expect(screen.getByTestId("signal-core")).toHaveTextContent("draft only, nothing publishes");
    expect(screen.getByText("LINK STANDBY")).toBeInTheDocument();
    expect(screen.getByText("ENTER NEURAL LINK")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("a line for the digital twin")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Interface language" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "中文" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img")).toHaveAttribute("src", "/hud.en.svg");
    expect(screen.getByTestId("cmd-ping_me")).toHaveTextContent("ping_me");
    expect(screen.getByTestId("cmd-ping_me")).toHaveTextContent("opens a GitHub issue");
    expect(document.body).not.toHaveTextContent("接入神经链路");
    expect(document.body).not.toHaveTextContent("无载波");
    expect(document.title).not.toBe("lukebest // 数字孪生");
  });

  test("ignores a stored value that is not zh or en", () => {
    localStorage.setItem(STORAGE_KEY, "fr");
    render(<App />);
    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.title).toBe("lukebest // digital twin");
    expect(screen.getByRole("heading", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
  });

  test("loads Chinese when that choice is already saved", () => {
    localStorage.setItem(STORAGE_KEY, "zh");
    render(<App />);
    expect(localStorage.getItem(STORAGE_KEY)).toBe("zh");
    expect(document.documentElement).toHaveAttribute("lang", "zh-CN");
    expect(document.title).toBe("lukebest // 数字孪生");
    expect(metaDescription()).toContain("不会编造回复");
    expect(screen.getByRole("heading", { name: "体征" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "公开链接" })).toBeInTheDocument();
    expect(screen.queryByText("记忆")).not.toBeInTheDocument();
    expectMemoryBankHidden();
    expect(screen.getByRole("heading", { name: "光学" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "最近 3 条问答" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "指令" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "神经链路" })).toBeInTheDocument();
    expect(screen.getAllByText("空槽")).toHaveLength(3);
    expect(screen.getAllByText("此槽没有 GitHub issue")).toHaveLength(3);
    expect(screen.getByText("这次会话还没有发送")).toBeInTheDocument();
    expect(screen.getByTestId("voice-button")).toHaveTextContent("语音不可用");
    expect(screen.getByText("代码核为公开 GitHub 快照 · 信号核 X @Luke_Shanks_Liu · 27 条快照帖")).toBeInTheDocument();
    expect(screen.getByTestId("signal-core")).toHaveTextContent("仅草稿，不会发布");
    expect(screen.getByText("链路待命")).toBeInTheDocument();
    expect(screen.getByText("接入神经链路")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("发给数字分身的一行")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "界面语言" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "中文" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("img")).toHaveAttribute("src", "/hud.svg");
    expect(screen.getByTestId("cmd-ping_me")).toHaveTextContent("打开 GitHub issue");
    expect(document.body).not.toHaveTextContent("ENTER NEURAL LINK");
    expect(document.body).not.toHaveTextContent("NO CARRIER");
  });

  test("toggling the language switch updates visible copy, the card, and document language", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByTestId("neural-submit"));
    expect(screen.getByTestId("notice")).toHaveTextContent("No carrier. The field is empty. Nothing was sent.");

    await user.click(screen.getByRole("button", { name: "中文" }));

    expect(document.documentElement).toHaveAttribute("lang", "zh-CN");
    expect(document.title).toBe("lukebest // 数字孪生");
    expect(metaDescription()).toContain("不会编造回复");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("zh");
    expect(screen.getByRole("heading", { name: "体征" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "中文" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toHaveAttribute("src", "/hud.svg");
    expect(screen.getByText("接入神经链路")).toBeInTheDocument();
    expect(screen.getByTestId("notice")).toHaveTextContent("无载波。字段为空。什么都没发出。");
    expect(document.body).not.toHaveTextContent("ENTER NEURAL LINK");

    await user.click(screen.getByRole("button", { name: "EN" }));

    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.title).toBe("lukebest // digital twin");
    expect(metaDescription()).toContain("does not invent a reply");
    expect(localStorage.getItem(STORAGE_KEY)).toBe("en");
    expect(screen.getByRole("heading", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Public links" })).toBeInTheDocument();
    expect(screen.queryByText("MEMORY")).not.toBeInTheDocument();
    expectMemoryBankHidden();
    expect(screen.getByRole("heading", { name: "Optic" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Latest 3 exchanges" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Commands" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Neural link" })).toBeInTheDocument();
    expect(screen.getAllByText("empty")).toHaveLength(3);
    expect(screen.getAllByText("no GitHub issue in this slot")).toHaveLength(3);
    expect(screen.getByText("nothing sent in this session")).toBeInTheDocument();
    expect(screen.getByTestId("voice-button")).toHaveTextContent("voice unavailable");
    expect(screen.getAllByText(/digital twin, not Luke/).length).toBeGreaterThan(0);
    expect(screen.getByText("LINK STANDBY")).toBeInTheDocument();
    expect(screen.getByText("ENTER NEURAL LINK")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("a line for the digital twin")).toBeInTheDocument();
    expect(screen.getByTestId("signal-core")).toHaveTextContent(
      "@Luke_Shanks_Liu · 27 public posts in the snapshot · draft only, nothing publishes",
    );
    expect(screen.getByText("Code Core is a public GitHub snapshot · Signal Core X @Luke_Shanks_Liu · 27 snapshot posts")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /publish|发布/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toHaveAttribute("src", "/hud.en.svg");
    expect(screen.getByTestId("notice")).toHaveTextContent(
      "No carrier. The field is empty. Nothing was sent.",
    );
    expect(screen.queryByText("空槽")).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("接入神经链路");

    const href = screen.getByTestId("cmd-ask_tech").getAttribute("href") ?? "";
    expect(new URL(href).searchParams.get("body")).toContain("not the neural-link chat");
  });

  test("keeps the selected language when the terminal is mounted again", async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.click(screen.getByRole("button", { name: "EN" }));
    expect(localStorage.getItem(STORAGE_KEY)).toBe("en");
    first.unmount();

    render(<App />);

    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.title).toBe("lukebest // digital twin");
    expect(screen.getByRole("heading", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByText("ENTER NEURAL LINK")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
  });
});
