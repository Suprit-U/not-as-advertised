import type { FlowSnapshot } from "./flow";
import type { TrapSnapshot } from "./trap";

export type TileKind = "empty" | "solid" | "oneway" | "spike";

export type Layer = "real" | "print";

export type BrochureState = "down" | "raising" | "up" | "lowering";


export interface LevelGeometry {
  width: number;
  height: number;
  tileSize: number;
  tiles: TileKind[][];
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
  facing: 1 | -1;
  coyoteTicks: number;
  bufferTicks: number;
  jumpCutApplied: boolean;
}

export type LifeState = "alive" | "dying" | "respawning";

export interface TickInput {
  left: boolean;
  right: boolean;
  upPressed: boolean;
  downPressed: boolean;
  leftPressed: boolean;
  rightPressed: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  confirmPressed: boolean;
  brochurePressed: boolean;
  brochureHeld: boolean;
  pausePressed: boolean;
  cancelPressed: boolean;
  restartPressed: boolean;
}

export interface WorldSnapshot {
  tick: number;
  player: PlayerState;
  lifeState: LifeState;
  deaths: number;
  flashTicks: number;
  controlEnabled: boolean;
  spawn: Vec2;
  layer: Layer;
  brochureState: BrochureState;
  meter: number;
  meterLocked: boolean;
  denied: boolean;
  traps: TrapSnapshot[];
  completed: boolean;
  lastDeathCause: string;
  exit: Vec2;
  reprintTicks: number;
  reprintTarget: Layer | null;
}

export interface DebugState extends WorldSnapshot {
  ready: boolean;
  paused: boolean;
  flow?: FlowSnapshot;
}
