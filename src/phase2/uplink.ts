/**
 * Chat uplink. The browser calls the public Worker only.
 * The model key stays on Cloudflare and is not read here.
 * A failed request stays a failure. This module does not invent a reply.
 */
export const CHAT_ENDPOINT = "https://neural-link.lukebest.workers.dev/chat";

export type LinkPhase = "standby" | "sending" | "answered" | "unreachable" | "failed";

export type UplinkFailure = "unreachable" | "missing_key" | "rejected" | "upstream" | "empty_reply";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

const TWIN_LABEL = "数字分身 / digital twin";

export class UplinkError extends Error {
  code: UplinkFailure;

  constructor(code: UplinkFailure) {
    super(code);
    this.name = "UplinkError";
    this.code = code;
  }
}

export function readUplink(): { endpoint: typeof CHAT_ENDPOINT; reason: "configured" } {
  return { endpoint: CHAT_ENDPOINT, reason: "configured" };
}

export function labelTwinReply(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith(TWIN_LABEL)) return trimmed;
  if (trimmed.includes("数字分身") && /digital twin/i.test(trimmed)) return trimmed;
  return `${TWIN_LABEL}\n${trimmed}`;
}

const CHAT_TIMEOUT_MS = 20_000;

export async function sendChat(input: {
  messages: ChatTurn[];
  locale: "zh" | "en";
  fetcher?: typeof fetch;
  signal?: AbortSignal;
}): Promise<{ reply: string }> {
  const fetcher = input.fetcher ?? fetch;
  let response: Response;
  try {
    response = await fetcher(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: input.locale, messages: input.messages }),
      signal: input.signal ?? AbortSignal.timeout(CHAT_TIMEOUT_MS),
    });
  } catch {
    throw new UplinkError("unreachable");
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const code = payload && typeof payload === "object" ? (payload as { error?: unknown }).error : null;
    if (code === "missing_key") throw new UplinkError("missing_key");
    if (response.status === 403) throw new UplinkError("rejected");
    throw new UplinkError("upstream");
  }

  const raw = payload && typeof payload === "object" ? (payload as { reply?: unknown }).reply : null;
  const reply = labelTwinReply(typeof raw === "string" ? raw : "");
  if (!reply.includes("数字分身")) throw new UplinkError("empty_reply");
  return { reply };
}
