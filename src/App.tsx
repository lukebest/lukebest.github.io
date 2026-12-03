import { useState } from "react";
import { CommandLinks } from "./components/CommandLinks";
import { HeaderBar } from "./components/HeaderBar";
import { NeuralSill } from "./components/NeuralSill";
import { Transcript, type HeldLine } from "./components/Transcript";
import { Viewport } from "./components/Viewport";
import { Vitals } from "./components/Vitals";
import { EMPTY_NOTICE, HELD_NOTICE } from "./data/content";

export function App() {
  const [held, setHeld] = useState<HeldLine[]>([]);
  const [notice, setNotice] = useState("");

  function holdLine(line: string) {
    const prompt = line.trim();
    if (!prompt) {
      setNotice(EMPTY_NOTICE);
      return;
    }
    setHeld((current) => [{ id: crypto.randomUUID(), prompt }, ...current].slice(0, 3));
    setNotice(HELD_NOTICE);
  }

  return (
    <div className="chassis" data-build="phase-1">
      <a className="skip" href="#neural-line">
        skip to neural link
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
      <NeuralSill notice={notice} onHold={holdLine} />
    </div>
  );
}
