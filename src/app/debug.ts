import type Phaser from "phaser";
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
  debugKill?: (cause?: string) => void;
  debugState?: () => DebugState;
  debugInput?: (action: Action, down: boolean) => void;
  debugRooms?: () => DebugRoom[];
}

export function publishDebugState(state: DebugState): void {
  window.__NAA_STATE__ = state;
}

/**
 * DEV-only FPS readout. It reads Phaser's own loop counter instead of running a
 * second animation frame, so the overlay cannot perturb the frame it measures.
 */
export function mountFpsOverlay(game: Phaser.Game): () => void {
  if (!import.meta.env.DEV || typeof document === "undefined") return () => {};

  const el = document.createElement("div");
  el.className = "naa-fps";
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);

  let last = 0;
  const onRender = (): void => {
    const now = performance.now();
    if (now - last < 250) return;
    last = now;
    el.textContent = `${game.loop.actualFps.toFixed(0)} FPS`;
  };

  game.events.on("postrender", onRender);
  return () => {
    game.events.off("postrender", onRender);
    el.remove();
  };
}

declare global {
  interface Window {
    __NAA__?: DebugApi;
    __NAA_STATE__?: DebugState;
  }
}
