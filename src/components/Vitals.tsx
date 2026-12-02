import { memoryFiles, profile, wikiSource } from "../data/content";
import { inspectPhase2Hooks } from "../phase2/hooks";

const rows = [
  ["OPERATOR", "lukebest"],
  ["HOST", "lukebest.github.io"],
  ["CONSTRUCT", "public digital twin"],
  ["STATE", "rebuild"],
  ["MEMORY", "stubs only"],
  ["UPLINK", "standby"],
] as const;

export function Vitals() {
  const phase2 = inspectPhase2Hooks();

  return (
    <section className="panel vitals" aria-labelledby="vitals-title">
      <header className="panel-head">
        <span className="index">01</span>
        <h2 id="vitals-title">Vitals</h2>
      </header>
      <dl className="vitals-list">
        {rows.map(([label, value]) => (
          <div key={label} data-tone={label === "UPLINK" ? "standby" : undefined}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div data-tone="standby">
          <dt>VOICE</dt>
          <dd>{phase2.speech}</dd>
        </div>
        <div data-tone="standby">
          <dt>WIREFRAME</dt>
          <dd>{phase2.wireframe}</dd>
        </div>
      </dl>
      <h3 className="subhead">Memory bank</h3>
      <ul className="mem">
        {memoryFiles.map((entry) => (
          <li key={entry.file}>
            <a href={`/brain/${entry.file}`}>
              <span>{entry.file}</span>
              <em>{entry.role}</em>
            </a>
          </li>
        ))}
      </ul>
      <h3 className="subhead">Public links</h3>
      <ul className="mem">
        <li>
          <a href={profile}>
            <span>github.com/lukebest</span>
            <em>profile</em>
          </a>
        </li>
        <li>
          <a href={wikiSource}>
            <span>AI_infra_LLM_wiki</span>
            <em>separate repo</em>
          </a>
        </li>
      </ul>
      <p className="fine">Quartz wiki is not served here. Its source repo was not modified.</p>
      <p className="fine">{phase2.note}</p>
    </section>
  );
}
