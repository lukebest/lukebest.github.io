import { issueHref } from "../data/content";
import { useLocale } from "../i18n/LocaleProvider";

export function CommandLinks() {
  const { t } = useLocale();

  return (
    <section className="panel commands" aria-labelledby="cmd-title">
      <header className="panel-head">
        <span className="index">04</span>
        <h2 id="cmd-title">{t.commands.title}</h2>
      </header>
      <div className="cmd-list">
        {t.commands.items.map((command) => (
          <a
            key={command.id}
            className="cmd"
            href={issueHref(command.id, command.issueBody)}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`cmd-${command.id}`}
          >
            <span>[ &gt; {command.id} ]</span>
            <small>{command.hint}</small>
          </a>
        ))}
      </div>
      <p className="fine">{t.commands.fine}</p>
    </section>
  );
}
