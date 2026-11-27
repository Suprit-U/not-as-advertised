import {
  CONTROL_TICKS,
  DEATH_FLASH_TICKS,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  RESPAWN_TICKS,
} from "./constants";
import { overlaps, tileAt } from "./collision";
import { createPlayer, resetPlayer, stepPlayer } from "./player";
import type {
  LevelGeometry,
  LifeState,
  PlayerState,
  TickInput,
  Vec2,
  WorldSnapshot,
} from "./types";

export interface WorldInit {
  geometry: LevelGeometry;
  spawn: Vec2;
  exit: Vec2;
}

/**
 * The room is the checkpoint. There are no lives and no mid-level state.
 */
export class World {
  readonly geometry: LevelGeometry;
  readonly spawn: Vec2;
  readonly exit: Vec2;
  readonly player: PlayerState;

  tick = 0;
  deaths = 0;
  lifeState: LifeState = "alive";

  private deathTick = 0;

  constructor(init: WorldInit) {
    this.geometry = init.geometry;
    this.spawn = { ...init.spawn };
    this.exit = { ...init.exit };
    this.player = createPlayer(this.spawn);
  }

  get controlEnabled(): boolean {
    return this.lifeState === "alive";
  }

  get flashTicks(): number {
    if (this.lifeState === "alive") return 0;
    return Math.max(0, DEATH_FLASH_TICKS - (this.tick - this.deathTick));
  }

  step(input: TickInput): void {
    this.tick += 1;

    if (this.lifeState !== "alive") {
      this.updateDeath();
      return;
    }

    if (input.restartPressed) {
      this.restart();
      return;
    }

    stepPlayer(this.player, this.geometry, input);
    this.checkHazards();
  }

  restart(): void {
    resetPlayer(this.player, this.spawn);
    this.lifeState = "alive";
    this.deathTick = 0;
  }

  private kill(): void {
    if (this.lifeState !== "alive") return;
    this.deaths += 1;
    this.lifeState = "dying";
    this.deathTick = this.tick;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.grounded = false;
  }

  private updateDeath(): void {
    const elapsed = this.tick - this.deathTick;

    if (this.lifeState === "dying" && elapsed >= RESPAWN_TICKS) {
      resetPlayer(this.player, this.spawn);
      this.lifeState = "respawning";
    }

    if (this.lifeState === "respawning" && elapsed >= CONTROL_TICKS) {
      this.lifeState = "alive";
    }
  }

  private checkHazards(): void {
    const tile = this.geometry.tileSize;
    const minTx = Math.floor(this.player.x / tile);
    const maxTx = Math.floor((this.player.x + PLAYER_WIDTH - 0.001) / tile);
    const minTy = Math.floor(this.player.y / tile);
    const maxTy = Math.floor((this.player.y + PLAYER_HEIGHT - 0.001) / tile);

    for (let ty = minTy; ty <= maxTy; ty += 1) {
      for (let tx = minTx; tx <= maxTx; tx += 1) {
        if (tileAt(this.geometry, tx, ty) !== "spike") continue;
        if (
          overlaps(
            this.player.x,
            this.player.y,
            PLAYER_WIDTH,
            PLAYER_HEIGHT,
            tx * tile,
            ty * tile,
            tile,
            tile,
          )
        ) {
          this.kill();
          return;
        }
      }
    }

    if (this.player.y > this.geometry.height + 32) {
      this.kill();
    }
  }

  snapshot(): WorldSnapshot {
    return {
      tick: this.tick,
      player: { ...this.player },
      lifeState: this.lifeState,
      deaths: this.deaths,
      flashTicks: this.flashTicks,
      controlEnabled: this.controlEnabled,
      spawn: { ...this.spawn },
    };
  }
}
