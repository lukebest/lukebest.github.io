import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { App } from "./App";
import { CHAT_ENDPOINT, labelTwinReply, sendChat } from "./phase2/uplink";

describe("neural link chat", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("shows a labeled digital-twin reply when the Worker answers", async () => {
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      if (String(url) !== CHAT_ENDPOINT) throw new Error("unexpected");
      const body = JSON.parse(String(init?.body));
      expect(body.messages.at(-1)).toEqual({ role: "user", content: "status please" });
      expect(body.locale).toBe("zh");
      return new Response(
        JSON.stringify({ reply: "The site is lukebest.github.io.", label: "数字分身" }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    });
    vi.stubGlobal("fetch", fetcher);
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByTestId("neural-input"), "status please");
    await user.click(screen.getByTestId("neural-submit"));

    const reply = await screen.findByTestId("twin-reply");
    expect(reply).toHaveTextContent("数字分身");
    expect(reply).toHaveTextContent("digital twin");
    expect(reply).toHaveTextContent("lukebest.github.io");
    expect(screen.getByTestId("neural-sill")).toHaveAttribute("data-uplink", "answered");
    expect(screen.getByTestId("notice")).toHaveTextContent("这不是 Luke 本人");
    expect(document.title).toBe("lukebest // 数字孪生");
  });

  test("shows an honest failure when the Worker cannot be reached", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByTestId("neural-input"), "hello");
    await user.click(screen.getByTestId("neural-submit"));

    expect(await screen.findByTestId("notice")).toHaveTextContent("神经链路没有连上。没有回复，也没有编造。");
    expect(screen.getByTestId("local-line")).toHaveTextContent("神经链路没有连上。没有回复，也没有编造。");
    expect(screen.queryByTestId("twin-reply")).not.toBeInTheDocument();
    expect(screen.getByTestId("neural-sill")).toHaveAttribute("data-uplink", "unreachable");
    expect(screen.getByText("不可达")).toBeInTheDocument();
    expect(screen.getByTestId("local-line")).not.toHaveTextContent("born in");
  });

  test("a Worker response with no key is a failed reply, not an unreachable link", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "missing_key" }), { status: 503 })),
    );
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByTestId("neural-input"), "hello");
    await user.click(screen.getByTestId("neural-submit"));

    expect(await screen.findByTestId("notice")).toHaveTextContent("Worker 没有配置密钥。没有回复，也没有编造。");
    expect(screen.getByTestId("neural-sill")).toHaveAttribute("data-uplink", "failed");
    expect(screen.getByText("无回复")).toBeInTheDocument();
    expect(screen.queryByText("不可达")).not.toBeInTheDocument();
    expect(screen.queryByTestId("twin-reply")).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent("XAI_API_KEY");
  });

  test("labels an unlabeled Worker payload before showing it", async () => {
    expect(labelTwinReply("only the site url is known")).toMatch(/^数字分身 \/ digital twin/);
    const fetcher = vi.fn(async () => new Response(JSON.stringify({ reply: "known fact only" }), { status: 200 }));
    const result = await sendChat({
      locale: "en",
      messages: [{ role: "user", content: "what is known?" }],
      fetcher: fetcher as unknown as typeof fetch,
    });
    expect(result.reply.startsWith("数字分身 / digital twin")).toBe(true);
  });
});
