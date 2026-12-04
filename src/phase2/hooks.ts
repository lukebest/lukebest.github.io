export type SpeechSupport = "available" | "unsupported";

export type Phase2Status = {
  speech: SpeechSupport;
  wireframe: "unmounted";
  note: string;
};

export type SpeechStatus = "idle" | "listening" | "unsupported" | "denied" | "error";

type SpeechResult = {
  isFinal: boolean;
  length: number;
  0?: { transcript?: string };
};

type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<SpeechResult>;
};

type SpeechErrorEvent = { error?: string };

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onresult: ((event: SpeechResultEvent) => void) | null;
};

type SpeechCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognition(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const host = window as Window & {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
}

/** Reads the constructor only. It does not construct a session and does not start one. */
export function speechRecognitionAvailable(): boolean {
  return getSpeechRecognition() !== null;
}

export function inspectPhase2Hooks(): Phase2Status {
  return {
    speech: speechRecognitionAvailable() ? "available" : "unsupported",
    wireframe: "unmounted",
    note: "Voice starts only after a button press. The 3D wireframe avatar is not mounted. Chat calls the neural-link Worker and does not invent a reply if that call fails.",
  };
}

export function createSpeechController(options: {
  lang: "zh" | "en";
  onText: (text: string, isFinal: boolean) => void;
  onStatus: (status: SpeechStatus) => void;
}) {
  let recognition: BrowserSpeechRecognition | null = null;
  let listening = false;

  return {
    listening: () => listening,
    start() {
      const Ctor = getSpeechRecognition();
      if (!Ctor) {
        options.onStatus("unsupported");
        return;
      }
      if (listening) return;
      const session = new Ctor();
      recognition = session;
      session.lang = options.lang === "zh" ? "zh-CN" : "en-US";
      session.interimResults = true;
      session.continuous = false;
      session.onstart = () => {
        listening = true;
        options.onStatus("listening");
      };
      session.onerror = (event) => {
        listening = false;
        const denied = event.error === "not-allowed" || event.error === "service-not-allowed";
        options.onStatus(denied ? "denied" : "error");
      };
      session.onend = () => {
        listening = false;
        options.onStatus("idle");
      };
      session.onresult = (event) => {
        let text = "";
        let isFinal = false;
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          text += result?.[0]?.transcript ?? "";
          if (result?.isFinal) isFinal = true;
        }
        options.onText(text, isFinal);
      };
      session.start();
    },
    stop() {
      recognition?.stop();
    },
  };
}
