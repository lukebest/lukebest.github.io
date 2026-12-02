import { useId, useRef } from "react";

type NeuralSillProps = {
  notice: string;
  onHold: (line: string) => void;
};

export function NeuralSill({ notice, onHold }: NeuralSillProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const noticeId = useId();

  return (
    <section className="sill" aria-labelledby="sill-title">
      <div className="sill-head">
        <h2 id="sill-title">Neural link</h2>
        <p className="led">
          <span className="led-lamp" aria-hidden="true" />
          phase 1 · standby
        </p>
      </div>
      <form
        className="sill-form"
        onSubmit={(event) => {
          event.preventDefault();
          const field = inputRef.current;
          if (!field) return;
          const line = field.value;
          onHold(line);
          if (line.trim()) field.value = "";
          else field.focus();
        }}
      >
        <label className="line-field">
          <span className="sr-only">Line to hold locally</span>
          <span className="glyph" aria-hidden="true">
            &gt;
          </span>
          <input
            id="neural-line"
            ref={inputRef}
            name="line"
            data-testid="neural-input"
            maxLength={240}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="local line, not sent"
            aria-describedby={`${hintId} ${noticeId}`}
          />
        </label>
        <button type="submit" className="link-btn" data-testid="neural-submit">
          <span className="link-kicker">no uplink</span>
          <span className="link-label">ENTER NEURAL LINK</span>
        </button>
      </form>
      <p id={hintId} className="fine sill-hint">
        Phase 1 has no chat backend. Submitting holds the line locally and does not
        generate a reply.
      </p>
      <p id={noticeId} className="notice" role="status" data-testid="notice">
        {notice}
      </p>
    </section>
  );
}
