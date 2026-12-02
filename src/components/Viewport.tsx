import { BOOT } from "../data/content";
import { useTypewriter } from "../hooks/useTypewriter";
import { Reticle } from "./Reticle";

export function Viewport() {
  const { shown, done } = useTypewriter(BOOT);

  return (
    <section className="panel viewport" id="optic" aria-labelledby="optic-title">
      <header className="panel-head">
        <span className="index">02</span>
        <h2 id="optic-title">Optic</h2>
        <span className="head-note">status card is placeholder data</span>
      </header>
      <div className="optic-stage">
        <p className="hull" aria-hidden="true">
          07
        </p>
        <div className="reticle-wrap">
          <Reticle />
          <p className="mount-label">mount empty</p>
        </div>
        <p className="sr-only">{BOOT}</p>
        <pre className="boot" aria-hidden="true">
          {shown}
          <span className={done ? "caret caret-steady" : "caret"} />
        </pre>
      </div>
      <figure className="card-bay">
        <img
          src="/hud.svg"
          width={960}
          height={380}
          alt="Placeholder status card for lukebest. Code Core and Signal Core show sample data, not live GitHub or X activity."
        />
        <figcaption>
          <a href="/hud.svg">/hud.svg</a>
          <span>generated card · sample numbers · no live feed</span>
        </figcaption>
      </figure>
    </section>
  );
}
