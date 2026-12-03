export const BOOT = `LAYER-2 HOST BOOT
operator ...... lukebest
host .......... lukebest.github.io
construct ..... public digital twin
phase ......... 1 · terminal shell
memory ........ stubs only
uplink ........ not commissioned
chat .......... no backend in this build
optic ......... mount empty
standby.`;

export const HELD_REPLY = "NOT ANSWERED · uplink offline · not transmitted";

export const HELD_NOTICE =
  "Held in this browser only. Uplink is offline, so no reply was generated and nothing was transmitted.";

export const EMPTY_NOTICE = "No carrier. The field is empty. Nothing was sent.";

const issue = "https://github.com/lukebest/lukebest.github.io/issues/new";

function issueHref(title: string, body: string): string {
  const params = new URLSearchParams({ title, body });
  return `${issue}?${params.toString()}`;
}

export const commands = [
  {
    id: "ping_me",
    href: issueHref(
      "ping_me",
      "Opened from the digital-twin terminal command ping_me.\n\nThis is a GitHub issue, not a live chat. The neural link is not commissioned.\n\n---\n\n",
    ),
    hint: "opens a GitHub issue",
  },
  {
    id: "ask_tech",
    href: issueHref(
      "ask_tech",
      "Opened from the digital-twin terminal command ask_tech.\n\nThis is a GitHub issue, not a live chat. The neural link is not commissioned.\n\nTopic:\n\nContext:\n",
    ),
    hint: "opens a GitHub issue",
  },
] as const;

export const memoryFiles = [
  { file: "SCHEMA.md", role: "rules" },
  { file: "tech_stack.md", role: "stub" },
  { file: "projects.md", role: "stub" },
  { file: "voice.md", role: "stub" },
  { file: "views.md", role: "stub" },
  { file: "recent_memory.md", role: "stub" },
] as const;

export const wikiSource = "https://github.com/lukebest/AI_infra_LLM_wiki";
export const profile = "https://github.com/lukebest";
