export type Phase2Status = {
  speech: "dormant";
  wireframe: "unmounted";
  note: string;
};

/**
 * Phase 1 leaves the later hooks unwired.
 * Web Speech API and a 3D wireframe avatar can replace this module
 * without changing the chassis. This function does not request a microphone
 * and does not start a recognition session.
 */
export function inspectPhase2Hooks(): Phase2Status {
  return {
    speech: "dormant",
    wireframe: "unmounted",
    note: "Voice and the 3D wireframe avatar are not wired in this phase.",
  };
}
