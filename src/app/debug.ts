import type { Action } from "../phaser/input/ActionMap";
import type { DebugState } from "../sim/types";

export interface DebugApi {
  getState: () => DebugState;
  debugWarp?: (x: number, y: number) => void;
  debugState?: () => DebugState;
  debugInput?: (action: Action, down: boolean) => void;
}

export function publishDebugState(state: DebugState): void {
  window.__NAA_STATE__ = state;
}

declare global {
  interface Window {
    __NAA__?: DebugApi;
    __NAA_STATE__?: DebugState;
  }
}
