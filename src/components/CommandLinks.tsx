import { commands } from "../data/content";

export function CommandLinks() {
  return (
    <section className="panel commands" aria-labelledby="cmd-title">
      <header className="panel-head">
        <span className="index">04</span>
        <h2 id="cmd-title">Commands</h2>
      </header>
      <div className="cmd-list">
        {commands.map((command) => (
          <a
            key={command.id}
            className="cmd"
            href={command.href}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`cmd-${command.id}`}
          >
            <span>[ &gt; {command.id} ]</span>
            <small>{command.hint}</small>
          </a>
        ))}
      </div>
      <p className="fine">These open GitHub issues on this repository. They do not start a chat.</p>
    </section>
  );
}
