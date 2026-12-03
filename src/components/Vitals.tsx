import { memoryFiles, profile, wikiSource } from "../data/content";
import { useLocale } from "../i18n/LocaleProvider";
import { inspectPhase2Hooks } from "../phase2/hooks";

export function Vitals() {
  const { t } = useLocale();
  const phase2 = inspectPhase2Hooks();

  return (
    <section className="panel vitals" aria-labelledby="vitals-title">
      <header className="panel-head">
        <span className="index">01</span>
        <h2 id="vitals-title">{t.vitals.title}</h2>
      </header>
      <dl className="vitals-list">
        {t.vitals.rows.map((row) => (
          <div key={row.id} data-tone={row.tone}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
        <div data-tone="standby">
          <dt>{t.vitals.voice}</dt>
          <dd>{t.vitals.speech[phase2.speech]}</dd>
        </div>
        <div data-tone="standby">
          <dt>{t.vitals.wire}</dt>
          <dd>{t.vitals.wireframe[phase2.wireframe]}</dd>
        </div>
      </dl>
      <h3 className="subhead">{t.vitals.memoryBank}</h3>
      <ul className="mem">
        {memoryFiles.map((entry) => (
          <li key={entry.file}>
            <a href={`/brain/${entry.file}`}>
              <span>{entry.file}</span>
              <em>{t.vitals.roles[entry.role]}</em>
            </a>
          </li>
        ))}
      </ul>
      <h3 className="subhead">{t.vitals.publicLinks}</h3>
      <ul className="mem">
        <li>
          <a href={profile}>
            <span>github.com/lukebest</span>
            <em>{t.vitals.profile}</em>
          </a>
        </li>
        <li>
          <a href={wikiSource}>
            <span>AI_infra_LLM_wiki</span>
            <em>{t.vitals.separateRepo}</em>
          </a>
        </li>
      </ul>
      <p className="fine">{t.vitals.wikiNote}</p>
      <p className="fine">{t.vitals.phaseNote}</p>
    </section>
  );
}
