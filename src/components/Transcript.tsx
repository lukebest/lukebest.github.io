import { useLocale } from "../i18n/LocaleProvider";

export type HeldLine = {
  id: string;
  prompt: string;
};

type TranscriptProps = {
  held: HeldLine[];
  onClear: () => void;
};

export function Transcript({ held, onClear }: TranscriptProps) {
  const { t } = useLocale();
  const slots = [0, 1, 2].map((index) => held[index] ?? null);

  return (
    <section className="panel transcript" aria-labelledby="log-title">
      <header className="panel-head">
        <span className="index">03</span>
        <h2 id="log-title">{t.transcript.title}</h2>
        <button type="button" className="text-btn" onClick={onClear} disabled={held.length === 0}>
          {t.transcript.clear}
        </button>
      </header>
      <ol className="slots" aria-live="polite">
        {slots.map((slot, index) => (
          <li key={slot?.id ?? `empty-${index}`} className={slot ? "slot held" : "slot empty"}>
            <span className="slot-index">{String(index + 1).padStart(2, "0")}</span>
            {slot ? (
              <div>
                <p className="slot-state">{t.transcript.held}</p>
                <p>
                  <span className="who">{t.transcript.input}</span>
                  {slot.prompt}
                </p>
                <p>
                  <span className="who">{t.transcript.system}</span>
                  {t.transcript.reply}
                </p>
              </div>
            ) : (
              <div>
                <p className="slot-state">{t.transcript.empty}</p>
                <p className="slot-quiet">{t.transcript.quiet}</p>
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
