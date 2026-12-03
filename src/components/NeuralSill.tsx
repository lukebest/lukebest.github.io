import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import type { NoticeCode } from "../i18n/copy";
import { createSpeechController, speechRecognitionAvailable, type SpeechStatus } from "../phase2/hooks";
import { readUplink } from "../phase2/uplink";

type NeuralSillProps = {
  notice: string;
  onHold: (line: string) => void;
  onNotice: (code: NoticeCode) => void;
};

export function NeuralSill({ notice, onHold, onNotice }: NeuralSillProps) {
  const { locale, t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const noticeId = useId();
  const uplink = readUplink();
  const supported = useMemo(() => speechRecognitionAvailable(), []);
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus>(supported ? "idle" : "unsupported");
  const controller = useRef<ReturnType<typeof createSpeechController> | null>(null);

  useEffect(() => {
    controller.current?.stop();
    controller.current = null;
  }, [locale]);

  function voiceLabel() {
    if (!supported || speechStatus === "unsupported") return t.sill.voiceUnavailable;
    if (speechStatus === "listening") return t.sill.voiceStop;
    return t.sill.voiceStart;
  }

  function toggleVoice() {
    if (!supported) {
      setSpeechStatus("unsupported");
      onNotice("voice-error");
      return;
    }
    if (!controller.current) {
      controller.current = createSpeechController({
        lang: locale,
        onText: (text, isFinal) => {
          const clipped = text.trim().slice(0, 240);
          if (inputRef.current) inputRef.current.value = clipped;
          if (isFinal && clipped) {
            onHold(clipped);
            if (inputRef.current) inputRef.current.value = "";
          }
        },
        onStatus: (status) => {
          setSpeechStatus(status);
          if (status === "denied") onNotice("voice-denied");
          if (status === "error" || status === "unsupported") onNotice("voice-error");
        },
      });
    }
    if (controller.current.listening()) controller.current.stop();
    else controller.current.start();
  }

  return (
    <section className="sill" aria-labelledby="sill-title" data-testid="neural-sill" data-uplink={uplink.online ? "online" : "offline"}>
      <div className="sill-head">
        <h2 id="sill-title">{t.sill.title}</h2>
        <p className="led">
          <span className="led-lamp" aria-hidden="true" />
          {t.sill.phase}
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
          <span className="sr-only">{t.sill.field}</span>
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
            placeholder={t.sill.placeholder}
            aria-describedby={`${hintId} ${noticeId}`}
          />
        </label>
        <button
          type="button"
          className="voice-btn"
          data-testid="voice-button"
          aria-pressed={speechStatus === "listening"}
          disabled={!supported}
          onClick={toggleVoice}
        >
          <span className="link-kicker">{t.sill.voiceKicker}</span>
          <span className="link-label">{voiceLabel()}</span>
        </button>
        <button type="submit" className="link-btn" data-testid="neural-submit">
          <span className="link-kicker">{t.sill.kicker}</span>
          <span className="link-label">{t.sill.submit}</span>
        </button>
      </form>
      <p id={hintId} className="fine sill-hint">
        {t.sill.hint}
      </p>
      <p id={noticeId} className="notice" role="status" data-testid="notice">
        {notice}
      </p>
    </section>
  );
}
