import {
  CONTROL_TICKS,
  DEATH_FLASH_TICKS,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  RESPAWN_TICKS,
  TILE_SIZE,
} from "./constants";
import { Brochure } from "./brochure";
import { overlaps, tileAt } from "./collision";
import { Meter } from "./meter";
import { createPlayer, resetPlayer, stepPlayer } from "./player";
import type { BrochureMode } from "./settings";
import { TrapRuntime, type TrapDefinition, type TrapEntity } from "./trap";
import type {
  Layer,
  LevelGeometry,
  LifeState,
  PlayerState,
  TickInput,
  Vec2,
  WorldSnapshot,
} from "./types";

export interface WorldInit {
  geometry: LevelGeometry;
  printGeometry?: LevelGeometry;
  spawn: Vec2;
  exit: Vec2;
  brochureAllowed?: boolean;
  traps?: TrapDefinition[];
  entities?: TrapEntity[];
  deathCause?: string;
}

/**
 * The room is the checkpoint. There are no lives and no mid-level state.
 * The brochure owns the active collision layer; the meter is the only timer.
 */
export class World {
  readonly realGeometry: LevelGeometry;
  readonly printGeometry: LevelGeometry;
  readonly spawn: Vec2;
  readonly exit: Vec2;
  readonly player: PlayerState;
  readonly brochure = new Brochure();
  readonly meter = new Meter();
  readonly traps: TrapRuntime;

  brochureAllowed: boolean;
  brochureMode: BrochureMode = "toggle";
  tick = 0;
  deaths = 0;
  lifeState: LifeState = "alive";
  paused = false;
  completed = false;
  lastDeathCause = "";

  private readonly initialBrochureAllowed: boolean;
  private readonly defaultDeathCause: string;
  private deathTick = 0;

  constructor(init: WorldInit) {
    this.realGeometry = init.geometry;
    this.printGeometry = init.printGeometry ?? init.geometry;
    this.spawn = { ...init.spawn };
    this.exit = { ...init.exit };
    this.brochureAllowed = init.brochureAllowed ?? true;
    this.initialBrochureAllowed = this.brochureAllowed;
    this.defaultDeathCause = init.deathCause ?? "unadvertised hazard";
    this.player = createPlayer(this.spawn);
    this.traps = new TrapRuntime(init.traps ?? [], init.entities ?? []);
  }

  get geometry(): LevelGeometry {
    return this.brochure.layer === "print" ? this.printGeometry : this.realGeometry;
  }

  get controlEnabled(): boolean {
    return this.lifeState === "alive";
  }

  get flashTicks(): number {
    if (this.lifeState === "alive") return 0;
    return Math.max(0, DEATH_FLASH_TICKS - (this.tick - this.deathTick));
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  step(input: TickInput): void {
    if (this.paused) return;
    this.tick += 1;

    if (this.lifeState !== "alive") {
      this.updateDeath();
      return;
    }

    if (input.restartPressed) {
      this.restart();
      return;
    }

    if (this.brochureMode === "hold") {
      if (input.brochurePressed && !this.meter.locked && this.brochure.state === "down") {
        const allowed = this.brochureAllowed && this.canSwapTo(this.targetLayer());
        this.brochure.toggle(allowed);
      }
      if (!input.brochureHeld && this.brochure.state !== "down") {
        this.brochure.forceLower();
      }
    } else if (input.brochurePressed && !this.meter.locked) {
      const allowed = this.brochureAllowed && this.canSwapTo(this.targetLayer());
      this.brochure.toggle(allowed);
    }

    this.brochure.step();
    this.meter.step(this.brochure.state);
    if (this.meter.empty && (this.brochure.state === "up" || this.brochure.state === "raising")) {
      this.brochure.forceLower();
    }

    stepPlayer(this.player, this.geometry, input, this.traps.getSolids(this.brochure.layer));

    this.traps.step({
      player: this.player,
      layer: this.brochure.layer,
      meterEmpty: this.meter.empty,
      onBrochureToggle: (active) => {
        this.brochureAllowed = active;
      },
    });

    this.checkExit();
    if (this.completed) return;

    this.checkHazards(this.traps.getHazards(this.brochure.layer));
  }

  restart(): void {
    resetPlayer(this.player, this.spawn);
    this.lifeState = "alive";
    this.deathTick = 0;
    this.brochure.reset();
    this.meter.reset();
    this.traps.reset();
    this.brochureAllowed = this.initialBrochureAllowed;
    this.completed = false;
    this.lastDeathCause = "";
  }

  private targetLayer(): Layer {
    if (this.brochure.state === "down") return "print";
    if (this.brochure.state === "up") return "real";
    if (this.brochure.state === "raising") return "real";
    return "print";
  }

  private canSwapTo(layer: Layer): boolean {
    const target = layer === "print" ? this.printGeometry : this.realGeometry;
    const tile = target.tileSize;
    const minTx = Math.floor(this.player.x / tile);
    const maxTx = Math.floor((this.player.x + PLAYER_WIDTH - 0.001) / tile);
    const minTy = Math.floor(this.player.y / tile);
    const maxTy = Math.floor((this.player.y + PLAYER_HEIGHT - 0.001) / tile);

    for (let ty = minTy; ty <= maxTy; ty += 1) {
      for (let tx = minTx; tx <= maxTx; tx += 1) {
        if (tileAt(target, tx, ty) !== "solid") continue;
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
          return false;
        }
      }
    }

    return true;
  }

  private checkExit(): void {
    if (this.completed) return;
    if (
      overlaps(
        this.player.x,
        this.player.y,
        PLAYER_WIDTH,
        PLAYER_HEIGHT,
        this.exit.x,
        this.exit.y,
        TILE_SIZE,
        TILE_SIZE,
      )
    ) {
      this.completed = true;
    }
  }

  private kill(cause = this.defaultDeathCause): void {
    if (this.lifeState !== "alive") return;
    this.deaths += 1;
    this.lastDeathCause = cause;
    this.lifeState = "dying";
    this.deathTick = this.tick;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.grounded = false;
    this.brochure.reset();
    this.meter.reset();
    this.traps.reset();
    this.brochureAllowed = this.initialBrochureAllowed;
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

  private checkHazards(extraHazards: Array<{ x: number; y: number; w: number; h: number }>): void {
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

    for (const hazard of extraHazards) {
      if (
        overlaps(
          this.player.x,
          this.player.y,
          PLAYER_WIDTH,
          PLAYER_HEIGHT,
          hazard.x,
          hazard.y,
          hazard.w,
          hazard.h,
        )
      ) {
        this.kill();
        return;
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
      layer: this.brochure.layer,
      brochureState: this.brochure.state,
      meter: this.meter.value,
      meterLocked: this.meter.locked,
      denied: this.brochure.denied,
      traps: this.traps.snapshots(),
      completed: this.completed,
      lastDeathCause: this.lastDeathCause,
      exit: { ...this.exit },
    };
  }
}
