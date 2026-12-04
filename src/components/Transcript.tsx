import { useEffect, useState } from "react";
import { issueSnapshot, refreshIssueLog, type IssueSnapshot } from "../data/issues";
import { useLocale } from "../i18n/LocaleProvider";

import type { UplinkFailure } from "../phase2/uplink";

export type HeldLine = {
  id: string;
  prompt: string;
  state: "pending" | "replied" | "failed";
  reply?: string;
  failure?: UplinkFailure;
};

type TranscriptProps = {
  held: HeldLine[];
  onClear: () => void;
  issueLog?: IssueSnapshot;
  refreshIssues?: (current: IssueSnapshot) => Promise<IssueSnapshot>;
};

export function Transcript({ held, onClear, issueLog, refreshIssues }: TranscriptProps) {
  const { t } = useLocale();
  const initial = issueLog ?? issueSnapshot;
  const [log, setLog] = useState(initial);
  const slots = [0, 1, 2].map((index) => log.issues[index] ?? null);

  useEffect(() => {
    const refresh = refreshIssues ?? refreshIssueLog;
    let cancel = false;
    refresh(initial)
      .then((next) => {
        if (!cancel && next !== initial) setLog(next);
      })
      .catch(() => {
        /* refreshIssueLog already fails open; this guards a custom refresher */
      });
    return () => {
      cancel = true;
    };
  }, [initial, refreshIssues]);

  return (
    <section className="panel transcript" aria-labelledby="log-title">
      <header className="panel-head">
        <span className="index">03</span>
        <h2 id="log-title">{t.transcript.title}</h2>
      </header>
      <p className="fine">{t.transcript.source}</p>
      <ol className="slots" aria-live="polite">
        {slots.map((issue, index) => (
          <li
            key={issue ? `issue-${issue.number}` : `empty-${index}`}
            data-testid={`issue-slot-${index}`}
            className={issue ? "slot held" : "slot empty"}
          >
            <span className="slot-index">{String(index + 1).padStart(2, "0")}</span>
            {issue ? (
              <div>
                <p className="slot-state">
                  <a href={issue.html_url} target="_blank" rel="noopener noreferrer">
                    {issue.title}
                  </a>
                </p>
                <p>
                  <span className="who">{issue.state === "closed" ? t.transcript.stateClosed : t.transcript.stateOpen}</span>
                  <time dateTime={issue.created_at}>{issue.created_at.slice(0, 10)}</time>
                </p>
                <p>{issue.excerpt || t.transcript.noExcerpt}</p>
                {issue.labels.length > 0 ? <p className="slot-quiet">{issue.labels.join(" · ")}</p> : null}
                <p>
                  <span className="who">{t.transcript.twin}</span>
                  {t.transcript.twinReply}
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
      <div className="local-log">
        <header className="panel-head">
          <h3>{t.transcript.localTitle}</h3>
          <button type="button" className="text-btn" onClick={onClear} disabled={held.length === 0}>
            {t.transcript.clear}
          </button>
        </header>
        {held.length === 0 ? (
          <p className="slot-quiet">{t.transcript.localEmpty}</p>
        ) : (
          <ul className="local-lines">
            {held.map((line) => (
              <li key={line.id} data-testid="local-line">
                <p className="slot-state">{t.transcript.held}</p>
                <p>
                  <span className="who">{t.transcript.input}</span>
                  {line.prompt}
                </p>
                {line.state === "replied" && line.reply ? (
                  <p className="twin-reply" data-testid="twin-reply">
                    <span className="who">{t.transcript.twin}</span>
                    {line.reply}
                  </p>
                ) : (
                  <p>
                    <span className="who">{t.transcript.system}</span>
                    {line.state === "pending"
                      ? t.transcript.pending
                      : line.failure
                        ? t.notices[line.failure]
                        : t.transcript.failedReply}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
