import { useTypewriter } from "../hooks/useTypewriter";
import { useLocale } from "../i18n/LocaleProvider";
import { Reticle } from "./Reticle";

export function Viewport() {
  const { t } = useLocale();
  const { shown, done } = useTypewriter(t.optic.boot);

  return (
    <section className="panel viewport" id="optic" aria-labelledby="optic-title">
      <header className="panel-head">
        <span className="index">02</span>
        <h2 id="optic-title">{t.optic.title}</h2>
        <span className="head-note">{t.optic.note}</span>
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
    </section>
  );
}
