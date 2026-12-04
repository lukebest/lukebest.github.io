import type { XStatus } from "../data/x-status";
import { xStatus } from "../data/x-status";
import { useTypewriter } from "../hooks/useTypewriter";
import { useLocale } from "../i18n/LocaleProvider";
import { Reticle } from "./Reticle";
import { SignalCore } from "./SignalCore";

function fill(template: string, handle: string, count: number): string {
  return template.replaceAll("{handle}", handle).replaceAll("{count}", String(count));
}

export function Viewport({ signal = xStatus }: { signal?: XStatus }) {
  const { t } = useLocale();
  const { shown, done } = useTypewriter(t.optic.boot);
  const note =
    signal.status === "synced" && signal.handle
      ? fill(t.optic.noteSynced, signal.handle, signal.posts.length)
      : t.optic.note;

  return (
    <section className="panel viewport" id="optic" aria-labelledby="optic-title">
      <header className="panel-head">
        <span className="index">02</span>
        <h2 id="optic-title">{t.optic.title}</h2>
        <span className="head-note">{note}</span>
      </header>
      <div className="optic-stage">
        <p className="hull" aria-hidden="true">
          07
        </p>
        <div className="reticle-wrap">
          <Reticle />
          <p className="mount-label">{t.optic.mount}</p>
        </div>
        <p className="sr-only">{t.optic.boot}</p>
        <pre className="boot" aria-hidden="true">
          {shown}
          <span className={done ? "caret caret-steady" : "caret"} />
        </pre>
      </div>
      <figure className="card-bay">
        <img src={t.optic.cardSrc} width={960} height={380} alt={t.optic.cardAlt} />
        <figcaption>
          <a href={t.optic.cardSrc}>{t.optic.cardPath}</a>
          <span>{t.optic.cardCaption}</span>
        </figcaption>
      </figure>
      <SignalCore snapshot={signal} />
    </section>
  );
}
