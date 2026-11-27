export type TileKind = "empty" | "solid" | "oneway" | "spike";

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
  jumpPressed: boolean;
  jumpHeld: boolean;
  brochurePressed: boolean;
  pausePressed: boolean;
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
}

export interface DebugState extends WorldSnapshot {
  ready: boolean;
  paused: boolean;
}
