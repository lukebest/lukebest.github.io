import { useState } from "react";
import { CommandLinks } from "./components/CommandLinks";
import { HeaderBar } from "./components/HeaderBar";
import { NeuralSill } from "./components/NeuralSill";
import { Transcript, type HeldLine } from "./components/Transcript";
import { Viewport } from "./components/Viewport";
import { Vitals } from "./components/Vitals";
import { LocaleProvider, useLocale } from "./i18n/LocaleProvider";
import type { NoticeCode } from "./i18n/copy";

export function App() {
  return (
    <LocaleProvider>
      <Terminal />
    </LocaleProvider>
  );
}

function Terminal() {
  const { locale, t } = useLocale();
  const [held, setHeld] = useState<HeldLine[]>([]);
  const [notice, setNotice] = useState<NoticeCode | "">("");

  function holdLine(line: string) {
    const prompt = line.trim();
    if (!prompt) {
      setNotice("empty");
      return;
    }
    setHeld((current) => [{ id: crypto.randomUUID(), prompt }, ...current].slice(0, 3));
    setNotice("held");
  }

  return (
    <div className="chassis" data-build="activity-voice" data-locale={locale}>
      <a className="skip" href="#neural-line">
        {t.skip}
      </a>
      <div className="scanlines" aria-hidden="true" />
      <div className="sweep" aria-hidden="true" />
      <HeaderBar />
      <main className="deck">
        <Vitals />
        <Viewport />
        <div className="rail">
          <Transcript held={held} onClear={() => setHeld([])} />
          <CommandLinks />
        </div>
      </main>
      <NeuralSill notice={notice ? t.notices[notice] : ""} onHold={holdLine} onNotice={setNotice} />
    </div>
  );
}
