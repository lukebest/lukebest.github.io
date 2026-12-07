import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { App } from "./App";
import { inspectPhase2Hooks, speechRecognitionAvailable } from "./phase2/hooks";
import { CHAT_ENDPOINT, readUplink } from "./phase2/uplink";

type FakeResult = {
  isFinal: boolean;
  length: number;
  0?: { transcript?: string };
};

class FakeRecognition {
  static instances: FakeRecognition[] = [];
  static starts = 0;
  lang = "";
  interimResults = false;
  continuous = false;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error?: string }) => void) | null = null;
  onresult: ((event: { resultIndex: number; results: FakeResult[] }) => void) | null = null;

  constructor() {
    FakeRecognition.instances.push(this);
  }

  start() {
    FakeRecognition.starts += 1;
    this.onstart?.();
  }

  stop() {
    this.onend?.();
  }
}

function installSpeech() {
  FakeRecognition.instances = [];
  FakeRecognition.starts = 0;
  vi.stubGlobal("SpeechRecognition", FakeRecognition);
  Object.defineProperty(window, "SpeechRecognition", {
    configurable: true,
    writable: true,
    value: FakeRecognition,
  });
}

function removeSpeech() {
  Reflect.deleteProperty(window, "SpeechRecognition");
  Reflect.deleteProperty(window, "webkitSpeechRecognition");
}

describe("voice input", () => {
  afterEach(() => {
    removeSpeech();
    vi.unstubAllGlobals();
  });

  test("does not construct or start recognition on load", () => {
    installSpeech();
    render(<App />);

    expect(speechRecognitionAvailable()).toBe(true);
    expect(inspectPhase2Hooks().wireframe).toBe("unmounted");
    expect(FakeRecognition.instances).toHaveLength(0);
    expect(FakeRecognition.starts).toBe(0);
    expect(screen.getByTestId("voice-button")).toBeEnabled();
    expect(screen.getByTestId("voice-button")).toHaveTextContent("voice input");
    expect(screen.queryByTestId("wireframe")).not.toBeInTheDocument();
    expect(CHAT_ENDPOINT).toBe("https://neural-link.lukebest.workers.dev/chat");
    expect(readUplink()).toEqual({
      endpoint: "https://neural-link.lukebest.workers.dev/chat",
      reason: "configured",
    });
    expect(screen.getByTestId("neural-sill")).toHaveAttribute("data-uplink", "standby");
  });

  test("starts only after the voice control is pressed and reports a failed send honestly", async () => {
    installSpeech();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId("voice-button"));
    expect(FakeRecognition.starts).toBe(1);
    expect(FakeRecognition.instances).toHaveLength(1);

    act(() => {
      FakeRecognition.instances[0]?.onresult?.({
        resultIndex: 0,
        results: [{ isFinal: false, length: 1, 0: { transcript: "sta" } }],
      });
    });
    expect(screen.getByTestId("neural-input")).toHaveValue("sta");
    expect(screen.queryByTestId("local-line")).not.toBeInTheDocument();

    act(() => {
      FakeRecognition.instances[0]?.onresult?.({
        resultIndex: 0,
        results: [{ isFinal: true, length: 1, 0: { transcript: "status please" } }],
      });
    });
    expect(screen.getByTestId("local-line")).toHaveTextContent("status please");
    expect(await screen.findByTestId("notice")).toHaveTextContent("There is no reply, and none was invented.");
    expect(screen.getByTestId("local-line")).toHaveTextContent("There is no reply, and none was invented.");
    expect(screen.getByTestId("neural-input")).toHaveValue("");
    expect(screen.queryByTestId("twin-reply")).not.toBeInTheDocument();
    expect(FakeRecognition.starts).toBe(1);
  });

  test("shows an unavailable state when the browser has no speech recognition", async () => {
    removeSpeech();
    const user = userEvent.setup();
    render(<App />);

    expect(inspectPhase2Hooks().speech).toBe("unsupported");
    const button = screen.getByTestId("voice-button");
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("voice unavailable");
    await user.click(button);
    expect(screen.queryByTestId("local-line")).not.toBeInTheDocument();
    expect(screen.getByText("unavailable")).toBeInTheDocument();
  });
});
