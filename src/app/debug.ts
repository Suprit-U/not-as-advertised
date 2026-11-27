import type { Action } from "../phaser/input/ActionMap";
import type { DebugState } from "../sim/types";

export interface DebugRoom {
  id: string;
  title: string;
  par: number;
  trapIds: string[];
}

export interface DebugApi {
  getState: () => DebugState;
  debugWarp?: (x: number, y: number) => void;
  debugState?: () => DebugState;
  debugInput?: (action: Action, down: boolean) => void;
  debugRooms?: () => DebugRoom[];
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
