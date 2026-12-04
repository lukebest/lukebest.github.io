// @vitest-environment node
import { afterEach, describe, expect, test, vi } from "vitest";
import { BRAIN_CONTEXT } from "./brain";
import { handleChat, type NeuralLinkEnv } from "./index";
import { buildSystemPrompt, TWIN_LABEL } from "./prompt";

const ORIGIN = "https://lukebest.github.io";
const KEY = "test-only-not-a-real-key";

function request(url: string, init: RequestInit & { origin?: string | null } = {}): Request {
  const headers = new Headers(init.headers);
  if (init.origin !== null) headers.set("Origin", init.origin ?? ORIGIN);
  return new Request(url, { ...init, headers });
}

function chat(body: unknown, origin?: string | null): Request {
  return request("https://neural-link.lukebest.workers.dev/chat", {
    method: "POST",
    origin,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("neural-link worker", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("allows the public site and local Vite origins, and does not reflect other origins", async () => {
    const site = await handleChat(
      request("https://neural-link.lukebest.workers.dev/chat", { method: "OPTIONS" }),
      {},
      { fetch, brain: "" },
    );
    expect(site.status).toBe(204);
    expect(site.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(site.headers.get("access-control-allow-methods")).toContain("POST");
    expect(site.headers.get("access-control-allow-headers")).toBe("Content-Type");

    const local = await handleChat(
      request("https://neural-link.lukebest.workers.dev/chat", {
        method: "OPTIONS",
        origin: "http://127.0.0.1:5173",
      }),
      {},
      { fetch, brain: "" },
    );
    expect(local.status).toBe(204);
    expect(local.headers.get("access-control-allow-origin")).toBe("http://127.0.0.1:5173");

    const evilOrigin = "https://evil.example";
    const evil = await handleChat(
      request("https://neural-link.lukebest.workers.dev/chat", {
        method: "POST",
        origin: evilOrigin,
        body: "{}",
      }),
      { XAI_API_KEY: KEY },
      { fetch, brain: "" },
    );
    expect(evil.status).toBe(403);
    expect(evil.headers.get("access-control-allow-origin")).toBeNull();
    const evilText = await evil.text();
    expect(evilText).not.toContain(evilOrigin);
    expect(evilText).not.toContain("*");
  });

  test("returns a clear error and does not call xAI when the secret is missing", async () => {
    const errors: string[] = [];
    vi.spyOn(console, "error").mockImplementation((line) => {
      errors.push(String(line));
    });
    const fetcher = vi.fn();
    const response = await handleChat(
      chat({ messages: [{ role: "user", content: "who is this?" }] }),
      {},
      { fetch: fetcher as unknown as typeof fetch, brain: "WAITING FOR LUKE" },
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "missing_key",
      message: "XAI_API_KEY is not set on the Worker. Chat cannot run.",
    });
    expect(fetcher).not.toHaveBeenCalled();
    expect(errors.join("\n")).toContain("missing_key");
    expect(errors.join("\n")).not.toMatch(/authorization/i);
  });

  test("labels the reply as 数字分身 and sends a no-invention system prompt", async () => {
    const logs: string[] = [];
    vi.spyOn(console, "log").mockImplementation((line) => {
      logs.push(String(line));
    });
    const fetcher = vi.fn(async (_url: string, init: RequestInit) => {
      const outbound = JSON.parse(String(init.body));
      expect(outbound.model).toBe("grok-4.7");
      expect(outbound.messages[0].role).toBe("system");
      expect(outbound.messages[0].content).toContain(TWIN_LABEL);
      expect(outbound.messages[0].content).toContain("Do not invent biography");
      expect(outbound.messages[0].content).toContain("supplied fact: the site is lukebest.github.io");
      expect(outbound.messages[0].content).not.toContain("born in");
      expect(outbound.messages[1]).toEqual({ role: "user", content: "where do you live?" });
      const headers = init.headers as Record<string, string>;
      expect(headers.Authorization).toBe(`Bearer ${KEY}`);
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: "Luke was born in 1990 and lives in Paris." } }],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    });

    const response = await handleChat(
      chat({
        locale: "en",
        facts: "supplied fact: the site is lukebest.github.io",
        messages: [{ role: "user", content: "where do you live?" }],
      }),
      { XAI_API_KEY: KEY, XAI_MODEL: "grok-4.7" },
      { fetch: fetcher as unknown as typeof fetch, brain: "views.md status: stub\nWAITING FOR LUKE" },
    );

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]?.[0]).toBe("https://api.x.ai/v1/chat/completions");
    const payload = (await response.json()) as { reply: string; label: string };
    expect(response.status).toBe(200);
    expect(payload.label).toBe("数字分身");
    expect(payload.reply.startsWith(TWIN_LABEL)).toBe(true);
    expect(payload.reply).toContain("digital twin");
    expect(logs.join("\n")).not.toContain(KEY);
    expect(logs.join("\n")).not.toMatch(/authorization/i);
  });

  test("the shipped brain context marks stubs as unknown and does not invent a life story", () => {
    const prompt = buildSystemPrompt({ locale: "zh", facts: "", brain: BRAIN_CONTEXT });
    expect(prompt).toContain("WAITING FOR LUKE");
    expect(prompt).toContain("status: stub");
    expect(prompt).toContain("Do not invent biography");
    expect(prompt).toContain("数字分身");
    expect(prompt).not.toMatch(/Shenzhen|深圳|\bLiu\b/);
    expect(BRAIN_CONTEXT).toContain("workflow:sync-public-activity");
  });

  test("rejects an oversized body before calling xAI", async () => {
    const fetcher = vi.fn();
    const response = await handleChat(
      chat({ messages: [{ role: "user", content: "x".repeat(2_001) }] }),
      { XAI_API_KEY: KEY },
      { fetch: fetcher as unknown as typeof fetch, brain: "" },
    );
    expect(response.status).toBe(413);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
