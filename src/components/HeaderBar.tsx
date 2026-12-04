import type { LinkPhase } from "../phase2/uplink";
import { useUtcClock } from "../hooks/useUtcClock";
import { useLocale } from "../i18n/LocaleProvider";

export function HeaderBar({ phase = "standby" }: { phase?: LinkPhase }) {
  const clock = useUtcClock();
  const { locale, setLocale, t } = useLocale();

  return (
    <header className="topbar">
      <div className="hazard-tape" aria-hidden="true" />
      <div className="topbar-row">
        <a className="brand" href="#optic">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-id">{t.header.brand}</span>
        </a>
        <div className="lang-switch" role="group" aria-label={t.lang.group}>
          <span className="lang-kicker" aria-hidden="true">
            {t.lang.kicker}
          </span>
          <button type="button" aria-pressed={locale === "zh"} onClick={() => setLocale("zh")}>
            中文
          </button>
          <button type="button" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>
            EN
          </button>
        </div>
        <p className="topbar-title">{t.header.title}</p>
        <p className="chassis-no">
          {t.header.chassis} <span>07</span>
        </p>
        <p className="clock">
          <span className="sr-only">{t.header.clock}</span>
          {clock}
        </p>
        <p className="carrier" title={t.header.carrierTitle}>
          <span className="bars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          {t.header.carrier[phase]}
        </p>
        <a className="top-jump" href="#neural-line">
          {t.header.jump}
        </a>
      </div>
    </header>
  );
}
