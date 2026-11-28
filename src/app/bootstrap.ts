import Phaser from "phaser";
import { audio } from "../audio/AudioEngine";
import { ROOM_HEIGHT, ROOM_WIDTH } from "../sim/constants";
import type { DebugState } from "../sim/types";
import { createGameConfig } from "../phaser/game";
import { mountFpsOverlay } from "./debug";
import { createTouchControls } from "./touch";

function fitCanvas(game: Phaser.Game): void {
  const canvas = game.canvas;
  if (!canvas) return;

  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Not As Advertised game");

  // Keep crisp integer scaling on desktop, but allow a fractional downscale on
  // phones narrower/shorter than the 480x270 stage instead of clipping it.
  const rawScale = Math.min(
    window.innerWidth / ROOM_WIDTH,
    window.innerHeight / ROOM_HEIGHT,
  );
  const scale = rawScale >= 1 ? Math.floor(rawScale) : rawScale;
  canvas.style.width = `${ROOM_WIDTH * scale}px`;
  canvas.style.height = `${ROOM_HEIGHT * scale}px`;
  canvas.style.imageRendering = "pixelated";
}

const emptyState: DebugState = {
  ready: false,
  paused: false,
  tick: 0,
  player: {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    coyoteTicks: 0,
    bufferTicks: 0,
    jumpCutApplied: false,
  },
  lifeState: "alive",
  deaths: 0,
  flashTicks: 0,
  controlEnabled: false,
  spawn: { x: 0, y: 0 },
  layer: "real",
  brochureState: "down",
  meter: 3,
  meterLocked: false,
  denied: false,
  traps: [],
  completed: false,
  lastDeathCause: "",
  exit: { x: 0, y: 0 },
  reprintTicks: 0,
  reprintTarget: null,
};

export function bootstrap(): void {
  // One audio engine owns the WebAudio graph for every scene. It registers the
  // first-input unlock listeners before the first frame, so no scene has to
  // guess whether the browser has allowed playback yet.
  const game = new Phaser.Game(createGameConfig(audio));
  const destroyTouch = createTouchControls();
  const destroyFps = mountFpsOverlay(game);
  window.addEventListener(
    "pagehide",
    () => {
      destroyTouch();
      destroyFps();
    },
    { once: true },
  );

  const fit = (): void => fitCanvas(game);
  window.addEventListener("resize", fit);
  game.events.once(Phaser.Core.Events.READY, fit);
  requestAnimationFrame(fit);

  window.__NAA__ = {
    getState: () => window.__NAA_STATE__ ?? emptyState,
  };
}
