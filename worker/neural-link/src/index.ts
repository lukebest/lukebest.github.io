import { BRAIN_CONTEXT } from "./brain";
import {
  buildSystemPrompt,
  ensureTwinLabel,
  modelName,
  reasoningEffort,
  TWIN_LABEL,
  XAI_CHAT_COMPLETIONS_URL,
} from "./prompt";

export type NeuralLinkEnv = {
  /** secret_text binding. Value is set with `wrangler secret put`, never in the repo. */
  XAI_API_KEY?: string;
  XAI_MODEL?: string;
  XAI_REASONING_EFFORT?: string;
};

type ChatMessage = { role: "user" | "assistant"; content: string };

const MAX_BODY_BYTES = 16_000;
const MAX_MESSAGES = 8;
const MAX_MESSAGE_CHARS = 2_000;
const MAX_FACTS_CHARS = 4_000;

const PRODUCTION_ORIGIN = "https://lukebest.github.io";

/**
 * workerd will not transmit these on an outbound header.
 * U+0000, U+000A, and U+000D throw TypeError before the request is sent.
 * Other C0 controls except U+0009 TAB, and U+007F DEL, make fetch return 400
 * without leaving the isolate. TAB, space, quotes, and the rest of Latin-1 are sent.
 * Trim runs first, so a secret stored with a trailing newline stays usable.
 */
const UNUSABLE_HEADER_CHAR = /[\u0000-\u0008\u000A-\u001F\u007F]/;

function publicErrorName(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  if (/^[A-Za-z][A-Za-z0-9]{0,40}$/.test(name)) return name;
  return "Error";
}

function invokeFetch(fetchImpl: typeof fetch, input: RequestInfo | URL, init: RequestInit): Promise<Response> {
  // `deps.fetch(...)` sets `this` to `deps`. workerd's fetch is a WebIDL
  // operation and throws TypeError "Illegal invocation" before the request
  // is sent. Node's fetch ignores the receiver. Bind the call to the global object.
  return fetchImpl.call(globalThis, input, init);
}

export type ChatDeps = {
  fetch: typeof fetch;
  brain: string;
};

function allowedOrigin(origin: string | null): string | null {
  if (origin === PRODUCTION_ORIGIN) return origin;
  if (origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return origin;
  return null;
}

function logEvent(level: "log" | "error", record: Record<string, unknown>): void {
  const line = JSON.stringify(record);
  if (/authorization/i.test(line) || /xai-[A-Za-z0-9_-]{8,}/i.test(line)) return;
  if (level === "error") console.error(line);
  else console.log(line);
}

function json(body: unknown, status: number, origin: string | null): Response {
  const headers = new Headers({ "content-type": "application/json; charset=utf-8", vary: "Origin" });
  if (origin) headers.set("access-control-allow-origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

function preflight(origin: string): Response {
  const headers = new Headers({
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "Content-Type",
    "access-control-max-age": "86400",
    vary: "Origin",
  });
  return new Response(null, { status: 204, headers });
}

function rejectOrigin(): Response {
  return json({ error: "origin_rejected" }, 403, null);
}

function localeOf(value: unknown): "zh" | "en" {
  return value === "en" ? "en" : "zh";
}

function readMessages(value: unknown): ChatMessage[] | { error: string; status: number } {
  if (!Array.isArray(value)) return { error: "messages_required", status: 400 };
  if (value.length === 0 || value.length > MAX_MESSAGES) return { error: "messages_limit", status: 400 };
  const messages: ChatMessage[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return { error: "messages_invalid", status: 400 };
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if (role !== "user" && role !== "assistant") return { error: "messages_role", status: 400 };
    if (typeof content !== "string") return { error: "messages_invalid", status: 400 };
    const text = content.trim();
    if (!text) return { error: "messages_empty", status: 400 };
    if (text.length > MAX_MESSAGE_CHARS) return { error: "message_too_long", status: 413 };
    messages.push({ role, content: text });
  }
  if (messages[messages.length - 1]?.role !== "user") return { error: "last_message_must_be_user", status: 400 };
  return messages;
}

export async function handleChat(request: Request, env: NeuralLinkEnv, deps: ChatDeps): Promise<Response> {
  const url = new URL(request.url);
  const origin = allowedOrigin(request.headers.get("Origin"));
  if (url.pathname !== "/chat") {
    logEvent("log", { message: "not_found", method: request.method, path: url.pathname });
    return json({ error: "not_found" }, 404, origin);
  }
  if (!origin) {
    logEvent("log", { message: "origin_rejected", method: request.method, path: url.pathname });
    return rejectOrigin();
  }
  if (request.method === "OPTIONS") return preflight(origin);
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, origin);

  const declared = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return json({ error: "body_too_large" }, 413, origin);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "body_too_large" }, 413, origin);

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ error: "invalid_json" }, 400, origin);
  }
  if (!payload || typeof payload !== "object") return json({ error: "invalid_json" }, 400, origin);

  const record = payload as { messages?: unknown; locale?: unknown; facts?: unknown };
  const messages = readMessages(record.messages);
  if (!Array.isArray(messages)) return json({ error: messages.error }, messages.status, origin);

  let facts = "";
  if (record.facts !== undefined) {
    if (typeof record.facts !== "string") return json({ error: "facts_invalid" }, 400, origin);
    if (record.facts.length > MAX_FACTS_CHARS) return json({ error: "facts_too_long" }, 413, origin);
    facts = record.facts;
  }

  const key = env.XAI_API_KEY?.trim() ?? "";
  if (!key) {
    logEvent("error", { message: "missing_key", path: url.pathname });
    return json(
      { error: "missing_key", message: "XAI_API_KEY is not set on the Worker. Chat cannot run." },
      503,
      origin,
    );
  }
  if (UNUSABLE_HEADER_CHAR.test(key)) {
    logEvent("error", { message: "invalid_key" });
    return json(
      { error: "invalid_key", message: "XAI_API_KEY cannot be used as a request header." },
      400,
      origin,
    );
  }

  const model = modelName(env.XAI_MODEL);
  const effort = reasoningEffort(env.XAI_REASONING_EFFORT);
  const system = buildSystemPrompt({ locale: localeOf(record.locale), facts, brain: deps.brain });
  const outbound: Record<string, unknown> = {
    model,
    stream: false,
    max_tokens: 512,
    messages: [{ role: "system", content: system }, ...messages],
  };
  if (effort) outbound.reasoning_effort = effort;

  let upstream: Response;
  try {
    upstream = await invokeFetch(deps.fetch, XAI_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(outbound),
    });
  } catch (error) {
    const name = publicErrorName(error);
    logEvent("error", {
      message: "upstream_unreachable",
      error: name,
    });
    return json({ error: "upstream_unreachable", name }, 502, origin);
  }

  if (!upstream.ok) {
    logEvent("error", { message: "upstream_status", status: upstream.status });
    return json({ error: "upstream_error", status: upstream.status }, 502, origin);
  }

  let completion: unknown;
  try {
    completion = await upstream.json();
  } catch {
    logEvent("error", { message: "upstream_json" });
    return json({ error: "upstream_json" }, 502, origin);
  }

  const content = (completion as { choices?: Array<{ message?: { content?: unknown } }> })?.choices?.[0]?.message
    ?.content;
  if (typeof content !== "string") {
    logEvent("error", { message: "empty_reply" });
    return json({ error: "empty_reply" }, 502, origin);
  }
  const reply = ensureTwinLabel(content).split(key).join("[redacted]");
  if (!reply || reply === TWIN_LABEL) {
    logEvent("error", { message: "empty_reply" });
    return json({ error: "empty_reply" }, 502, origin);
  }

  logEvent("log", { message: "chat_ok", model, origin });
  return json({ reply, label: "数字分身", model }, 200, origin);
}

export default {
  fetch(request: Request, env: NeuralLinkEnv): Promise<Response> {
    return handleChat(request, env, { fetch: globalThis.fetch, brain: BRAIN_CONTEXT });
  },
};
