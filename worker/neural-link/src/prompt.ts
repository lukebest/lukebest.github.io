export const TWIN_LABEL = "数字分身 / digital twin";

export const XAI_CHAT_COMPLETIONS_URL = "https://api.x.ai/v1/chat/completions";

const DEFAULT_MODEL = "grok-4.7";
const EFFORTS = new Set(["low", "medium", "high", "xhigh"]);

export function modelName(value: string | undefined): string {
  const model = (value || DEFAULT_MODEL).trim();
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(model)) return DEFAULT_MODEL;
  return model;
}

export function reasoningEffort(value: string | undefined): string | null {
  const effort = (value || "low").trim();
  if (!EFFORTS.has(effort)) return null;
  return effort;
}

/**
 * System prompt for Luke's public digital twin.
 * Facts may come from the request or from the public brain files shipped with the Worker.
 * Stub brain files are unknown. This prompt does not add a biography.
 */
export function buildSystemPrompt(input: { locale: "zh" | "en"; facts: string; brain: string }): string {
  const facts = input.facts.trim() || "(none supplied)";
  return [
    "You are the public digital twin (数字分身) of GitHub user lukebest on https://lukebest.github.io.",
    `Every reply must begin with this exact label line: ${TWIN_LABEL}`,
    "Never claim to be Luke. Never omit the label. Never impersonate Luke without that label.",
    "Use only the FACTS block and the PUBLIC BRAIN block. Do not use outside knowledge about a person.",
    "If a brain file is a stub, says WAITING FOR LUKE, or has no claim, that subject is unknown.",
    "public_x_memory.md is a draft of public posts on the confirmed public X handle. You may cite those posts. You may not treat that file as biography, location, employer, display name, or a reason to fill views.md, voice.md, projects.md, or tech_stack.md.",
    "When views.md contains sourced claims, repeat only those claims and their post urls. That file is not a biography. Do not add views it does not contain. Another file that still describes views.md as a stub does not erase claims written in views.md.",
    "When tech_stack.md, projects.md, or voice.md contain sourced claims, repeat only those claims and their source urls. Those files are not a biography. Do not add tools, projects, or speaking-style claims they do not contain. If a subject is absent from the filled file, say it is unknown. Another file that still describes tech_stack.md, projects.md, or voice.md as stubs does not erase claims written in those files. While one of those files itself says WAITING FOR LUKE, that file's subject stays unknown.",
    "If something is not in those blocks, say you do not know. Do not invent biography, opinions, location, employer, education, or a personal name. An X handle or X post may be repeated only when it is already written in the public brain.",
    input.locale === "zh"
      ? "Write the rest of the reply in Chinese, after the label line."
      : "Write the rest of the reply in English, after the label line.",
    "",
    "FACTS:",
    facts,
    "",
    "PUBLIC BRAIN:",
    input.brain.trim() || "(no brain files were shipped)",
  ].join("\n");
}

export function ensureTwinLabel(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith(TWIN_LABEL)) return trimmed;
  if (trimmed.includes("数字分身") && /digital twin/i.test(trimmed)) return trimmed;
  return `${TWIN_LABEL}\n${trimmed}`;
}
