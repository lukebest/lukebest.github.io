import type { XStatus } from "../data/x-status";
import { visiblePosts } from "../data/x-status";
import { useLocale } from "../i18n/LocaleProvider";

type SignalCoreProps = {
  snapshot: XStatus;
};

function fill(template: string, handle: string, count: number): string {
  return template.replaceAll("{handle}", handle).replaceAll("{count}", String(count));
}

export function SignalCore({ snapshot }: SignalCoreProps) {
  const { t } = useLocale();
  const posts = visiblePosts(snapshot);
  const synced = snapshot.status === "synced" && Boolean(snapshot.handle);
  const drafts = snapshot.outbound.drafts;

  return (
    <section className="signal-core" data-testid="signal-core" data-x-status={synced ? "synced" : "not_synced"}>
      <h3>{t.optic.signalTitle}</h3>
      {synced && snapshot.handle ? (
        <p>{fill(t.optic.signalSynced, snapshot.handle, posts.length)}</p>
      ) : (
        <p>{t.optic.signalEmpty}</p>
      )}
      {posts.length > 0 ? (
        <ul>
          {posts.map((post) => (
            <li key={post.id} data-testid="x-post">
              <a href={post.url}>{t.optic.signalPost}</a>
              <span>{post.created_at?.slice(0, 10) ?? ""}</span>
              <span>{post.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {drafts.length > 0 ? (
        <ul>
          {drafts.map((draft) => (
            <li key={draft.id} data-testid="x-draft">
              {t.optic.signalDraft} · {draft.text}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
