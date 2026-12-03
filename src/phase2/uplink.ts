/**
 * Future chat uplink. This build keeps it inert:
 * the endpoint is null, no request is made, and no key is read.
 * A hosted Grok route can replace `CHAT_ENDPOINT` later. Until then,
 * callers must treat `readUplink().online` as false.
 */
export const CHAT_ENDPOINT: null = null;

export function readUplink(): { online: false; endpoint: null; reason: "not-configured" } {
  return { online: false, endpoint: CHAT_ENDPOINT, reason: "not-configured" };
}
