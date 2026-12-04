import { useState } from "react";
import { CommandLinks } from "./components/CommandLinks";
import { HeaderBar } from "./components/HeaderBar";
import { NeuralSill } from "./components/NeuralSill";
import { Transcript, type HeldLine } from "./components/Transcript";
import { Viewport } from "./components/Viewport";
import { Vitals } from "./components/Vitals";
import { LocaleProvider, useLocale } from "./i18n/LocaleProvider";
import type { NoticeCode } from "./i18n/copy";
import type { ChatTurn, LinkPhase } from "./phase2/uplink";
import { sendChat, UplinkError } from "./phase2/uplink";

export function App() {
  return (
    <LocaleProvider>
      <Terminal />
    </LocaleProvider>
  );
}

function history(lines: HeldLine[], prompt: string): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (const line of [...lines].reverse()) {
    turns.push({ role: "user", content: line.prompt });
    if (line.state === "replied" && line.reply) turns.push({ role: "assistant", content: line.reply });
  }
  turns.push({ role: "user", content: prompt });
  return turns.slice(-8);
}

function Terminal() {
  const { locale, t } = useLocale();
  const [held, setHeld] = useState<HeldLine[]>([]);
  const [notice, setNotice] = useState<NoticeCode | "">("");
  const [phase, setPhase] = useState<LinkPhase>("standby");

  async function holdLine(line: string) {
    const prompt = line.trim();
    if (!prompt) {
      setNotice("empty");
      return;
    }
    const id = crypto.randomUUID();
    const messages = history(held, prompt);
    const pending: HeldLine = { id, prompt, state: "pending" };
    setHeld((current) => [pending, ...current].slice(0, 3));
    setNotice("sending");
    setPhase("sending");
    try {
      const result = await sendChat({ messages, locale });
      setHeld((current) =>
        current.map((item) => (item.id === id ? { ...item, state: "replied", reply: result.reply } : item)),
      );
      setNotice("replied");
      setPhase("answered");
    } catch (error) {
      const failure = error instanceof UplinkError ? error.code : "unreachable";
      setHeld((current) => current.map((item) => (item.id === id ? { ...item, state: "failed", failure } : item)));
      setNotice(failure);
      setPhase(failure === "unreachable" ? "unreachable" : "failed");
    }
  }

  return (
    <div className="chassis" data-build="neural-link" data-locale={locale}>
      <a className="skip" href="#neural-line">
        {t.skip}
      </a>
      <div className="scanlines" aria-hidden="true" />
      <div className="sweep" aria-hidden="true" />
      <HeaderBar phase={phase} />
      <main className="deck">
        <Vitals />
        <Viewport />
        <div className="rail">
          <Transcript held={held} onClear={() => setHeld([])} />
          <CommandLinks />
        </div>
      </main>
      <NeuralSill notice={notice ? t.notices[notice] : ""} phase={phase} onHold={holdLine} onNotice={setNotice} />
    </div>
  );
}
