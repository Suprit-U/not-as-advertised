import type { DebugState } from "../sim/types";

export function publishDebugState(state: DebugState): void {
  window.__NAA_STATE__ = state;
}

declare global {
  interface Window {
    __NAA__?: {
      getState: () => DebugState;
    };
    __NAA_STATE__?: DebugState;
  }
}
