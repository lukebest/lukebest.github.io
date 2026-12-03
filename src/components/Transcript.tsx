import { HELD_REPLY } from "../data/content";

export type HeldLine = {
  id: string;
  prompt: string;
};

type TranscriptProps = {
  held: HeldLine[];
  onClear: () => void;
};

export function Transcript({ held, onClear }: TranscriptProps) {
  const slots = [0, 1, 2].map((index) => held[index] ?? null);

  return (
    <section className="panel transcript" aria-labelledby="log-title">
      <header className="panel-head">
        <span className="index">03</span>
        <h2 id="log-title">Latest 3 exchanges</h2>
        <button
          type="button"
          className="text-btn"
          onClick={onClear}
          disabled={held.length === 0}
        >
          clear local buffer
        </button>
      </header>
      <ol className="slots" aria-live="polite">
        {slots.map((slot, index) => (
          <li key={slot?.id ?? `empty-${index}`} className={slot ? "slot held" : "slot empty"}>
            <span className="slot-index">{String(index + 1).padStart(2, "0")}</span>
            {slot ? (
              <div>
                <p className="slot-state">held locally</p>
                <p>
                  <span className="who">IN</span>
                  {slot.prompt}
                </p>
                <p>
                  <span className="who">SYS</span>
                  {HELD_REPLY}
                </p>
              </div>
            ) : (
              <div>
                <p className="slot-state">empty</p>
                <p className="slot-quiet">no exchange in this buffer</p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
