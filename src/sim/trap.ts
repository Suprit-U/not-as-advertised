import { overlaps } from "./collision";
import { TILE_SIZE } from "./constants";
import type { Layer, PlayerState } from "./types";
import type { TrapFamily } from "./traps/families";

export type TrapLayer = "real" | "print" | "both";
export type TrapTriggerOn = "enter" | "exit" | "stay" | "toggle" | "tick";

export interface TrapTriggerAction {
  type: "trigger";
  shape: [number, number, number, number];
  on: TrapTriggerOn;
  layer?: TrapLayer;
  once?: boolean;
  every?: number;
}

export interface TrapTimerAction {
  type: "timer";
  delay: number;
  duration?: number;
}

export interface TrapMoverAction {
  type: "mover";
  target: string;
  dx: number;
  dy: number;
  ticks: number;
  carry?: boolean;
}

export interface TrapSpawnerAction {
  type: "spawner";
  x: number;
  y: number;
  w: number;
  h: number;
  lifetime: number;
  telegraph?: number;
  layer?: TrapLayer;
}

export interface TrapToggleAction {
  type: "toggle";
  target: string;
  active: boolean;
}

export interface TrapSequenceAction {
  type: "sequence";
  steps: TrapAction[];
  loop?: boolean;
}

export interface TrapConditionAction {
  type: "condition";
  layer?: "real" | "print";
  meter?: "empty" | "notEmpty";
  then: TrapAction[];
  else?: TrapAction[];
}

export interface TrapResetAction {
  type: "reset";
}

export interface TrapReprintAction {
  type: "reprint";
  layer: Layer;
  delay: number;
}

export type TrapAction =
  | TrapTriggerAction
  | TrapTimerAction
  | TrapMoverAction
  | TrapSpawnerAction
  | TrapToggleAction
  | TrapSequenceAction
  | TrapConditionAction
  | TrapReprintAction
  | TrapResetAction;

export interface TrapDefinition {
  id: string;
  family: TrapFamily;
  layer: TrapLayer;
  primitives: TrapAction[];
}

export interface TrapEntity {
  id: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  layer: TrapLayer;
  active: boolean;
  solid: boolean;
  hazard: boolean;
}

export interface TrapSnapshot {
  id: string;
  triggered: boolean;
  done: boolean;
}

export interface TrapStepContext {
  player: PlayerState;
  layer: Layer;
  meterEmpty: boolean;
  onBrochureToggle: (active: boolean) => void;
  onReprintPreview?: (layer: Layer, ticks: number) => void;
  onReprint?: (layer: Layer) => void;
}

interface RuntimeEntity extends TrapEntity {
  initial: TrapEntity;
  expiresAt?: number;
}

interface SequenceState {
  steps: TrapAction[];
  index: number;
  timer: number;
  loop: boolean;
}

interface TrapState {
  def: TrapDefinition;
  triggered: boolean;
  done: boolean;
  index: number;
  timer: number;
  moverRemaining: number;
  spawnTimer: number;
  spawned: boolean;
  sequence?: SequenceState;
  previousOverlap: boolean;
  previousLayer: Layer;
}

type Outcome = "advance" | "block";

function layerMatches(binding: TrapLayer, layer: Layer): boolean {
  return binding === "both" || binding === layer;
}

function cloneEntity(entity: TrapEntity): RuntimeEntity {
  return { ...entity, initial: { ...entity } };
}

/**
 * Deterministic, data-driven trap runtime. No random, no browser time.
 * Primitives are executed as a small sequential program per trap.
 */
export class TrapRuntime {
  private readonly definitions: TrapDefinition[];
  private readonly initialEntities: TrapEntity[];
  private entities: RuntimeEntity[];
  private states: TrapState[];
  private tick = 0;

  constructor(definitions: TrapDefinition[], entities: TrapEntity[]) {
    this.definitions = definitions.map((definition) => ({ ...definition, primitives: [...definition.primitives] }));
    this.initialEntities = entities.map((entity) => ({ ...entity }));
    this.entities = this.initialEntities.map(cloneEntity);
    this.states = this.createStates();
  }

  reset(): void {
    this.tick = 0;
    this.entities = this.initialEntities.map(cloneEntity);
    this.states = this.createStates();
  }

  step(context: TrapStepContext): void {
    this.tick += 1;
    for (const state of this.states) {
      this.stepTrap(state, context);
    }
    this.expireSpawns();
  }

  getSolids(layer: Layer): Array<{ x: number; y: number; w: number; h: number }> {
    return this.entities
      .filter((entity) => entity.active && entity.solid && layerMatches(entity.layer, layer))
      .map(({ x, y, w, h }) => ({ x, y, w, h }));
  }

  getHazards(layer: Layer): Array<{ x: number; y: number; w: number; h: number }> {
    return this.entities
      .filter((entity) => entity.active && entity.hazard && layerMatches(entity.layer, layer))
      .map(({ x, y, w, h }) => ({ x, y, w, h }));
  }

  getRenderables(layer: Layer): TrapEntity[] {
    return this.entities
      .filter((entity) => entity.active && layerMatches(entity.layer, layer))
      .map(({ initial: _initial, expiresAt: _expiresAt, ...entity }) => entity);
  }

  snapshots(): TrapSnapshot[] {
    return this.states.map((state) => ({
      id: state.def.id,
      triggered: state.triggered,
      done: state.done,
    }));
  }

  isTriggered(id: string): boolean {
    return this.states.find((state) => state.def.id === id)?.triggered ?? false;
  }

  private createStates(): TrapState[] {
    return this.definitions.map((definition) => {
      const first = definition.primitives[0];
      const startsTriggered = first?.type !== "trigger";
      return {
        def: definition,
        triggered: startsTriggered,
        done: false,
        index: 0,
        timer: -1,
        moverRemaining: 0,
        spawnTimer: 0,
        spawned: false,
        previousOverlap: false,
        previousLayer: "real",
      };
    });
  }

  private stepTrap(state: TrapState, context: TrapStepContext): void {
    if (state.done) return;

    let guard = 0;
    while (!state.done && guard < 64) {
      guard += 1;
      const action = state.def.primitives[state.index];
      if (!action) {
        state.done = true;
        return;
      }

      const outcome = this.execute(state, action, context);
      if (outcome === "block") return;
      state.index += 1;
    }
  }

  private execute(state: TrapState, action: TrapAction, context: TrapStepContext): Outcome {
    switch (action.type) {
      case "trigger":
        return this.executeTrigger(state, action, context);
      case "timer": {
        if (state.timer < 0) state.timer = action.delay + (action.duration ?? 0);
        if (state.timer > 0) {
          state.timer -= 1;
          if (state.timer > 0) return "block";
          state.timer = -1;
          return "advance";
        }
        return "advance";
      }
      case "toggle":
        this.applyToggle(action.target, action.active, context);
        return "advance";
      case "mover":
        return this.executeMover(state, action, context);
      case "spawner":
        return this.executeSpawner(state, action, context);
      case "sequence":
        return this.executeSequence(state, action, context);
      case "condition":
        this.executeCondition(state, action, context);
        // A condition-only trap must keep evaluating every tick.
        return state.index === state.def.primitives.length - 1 ? "block" : "advance";
      case "reprint":
        return this.executeReprint(state, action, context);
      case "reset":
        this.reset();
        return "block";
      default:
        return "advance";
    }
  }

  private executeTrigger(
    state: TrapState,
    action: TrapTriggerAction,
    context: TrapStepContext,
  ): Outcome {
    const [tx, ty, tw, th] = action.shape;
    const overlap = overlaps(
      context.player.x,
      context.player.y,
      12,
      22,
      tx * TILE_SIZE,
      ty * TILE_SIZE,
      tw * TILE_SIZE,
      th * TILE_SIZE,
    );
    const layerOk = !action.layer || layerMatches(action.layer, context.layer);
    const layerChanged = state.previousLayer !== context.layer;
    state.previousLayer = context.layer;
    const wasOverlapping = state.previousOverlap;
    state.previousOverlap = overlap;

    if (state.triggered) return "advance";
    if (!layerOk) return "block";

    let fired = false;
    switch (action.on) {
      case "enter":
        fired = overlap && !wasOverlapping;
        break;
      case "exit":
        fired = !overlap && wasOverlapping;
        break;
      case "stay":
        fired = overlap;
        break;
      case "toggle":
        fired = layerChanged;
        break;
      case "tick":
        fired = this.tick % Math.max(1, action.every ?? 1) === 0;
        break;
    }

    if (!fired) return "block";
    state.triggered = true;
    return "advance";
  }

  private executeMover(
    state: TrapState,
    action: TrapMoverAction,
    context: TrapStepContext,
  ): Outcome {
    const entity = this.entities.find((candidate) => candidate.id === action.target);
    if (!entity) return "advance";
    if (state.moverRemaining <= 0) state.moverRemaining = Math.max(1, action.ticks);

    const stepX = action.dx / Math.max(1, action.ticks);
    const stepY = action.dy / Math.max(1, action.ticks);
    const playerOnTop =
      action.carry === true &&
      context.player.grounded &&
      context.player.x + 12 > entity.x &&
      context.player.x < entity.x + entity.w &&
      Math.abs(context.player.y + 22 - entity.y) <= 2;

    if (playerOnTop) {
      context.player.x += stepX;
      context.player.y += stepY;
    }
    entity.x += stepX;
    entity.y += stepY;
    state.moverRemaining -= 1;
    return state.moverRemaining > 0 ? "block" : "advance";
  }

  private executeSpawner(
    state: TrapState,
    action: TrapSpawnerAction,
    context: TrapStepContext,
  ): Outcome {
    const telegraph = action.telegraph ?? 0;
    if (!state.spawned) {
      if (state.spawnTimer < telegraph) {
        state.spawnTimer += 1;
        return "block";
      }
      state.spawnTimer = 0;
      const entity: RuntimeEntity = {
        id: `${state.def.id}-spawn`,
        type: "hazard",
        x: action.x,
        y: action.y,
        w: action.w,
        h: action.h,
        layer: action.layer ?? state.def.layer,
        active: true,
        solid: false,
        hazard: true,
        expiresAt: this.tick + action.lifetime,
        initial: {
          id: `${state.def.id}-spawn`,
          type: "hazard",
          x: action.x,
          y: action.y,
          w: action.w,
          h: action.h,
          layer: action.layer ?? state.def.layer,
          active: true,
          solid: false,
          hazard: true,
        },
      };
      this.entities.push(entity);
      state.spawned = true;
      void context;
      return "advance";
    }
    return "advance";
  }

  private executeSequence(
    state: TrapState,
    action: TrapSequenceAction,
    context: TrapStepContext,
  ): Outcome {
    if (!state.sequence) {
      state.sequence = { steps: action.steps, index: 0, timer: -1, loop: action.loop === true };
    }
    const sequence = state.sequence;

    let guard = 0;
    while (guard < 64) {
      guard += 1;
      const step = sequence.steps[sequence.index];
      if (!step) {
        if (sequence.loop) {
          sequence.index = 0;
          continue;
        }
        state.sequence = undefined;
        return "advance";
      }

      if (step.type === "timer") {
        if (sequence.timer < 0) sequence.timer = step.delay + (step.duration ?? 0);
        if (sequence.timer > 0) {
          sequence.timer -= 1;
          if (sequence.timer > 0) return "block";
          sequence.timer = -1;
          sequence.index += 1;
          continue;
        }
        sequence.index += 1;
        continue;
      }

      if (step.type === "toggle") {
        this.applyToggle(step.target, step.active, context);
        sequence.index += 1;
        continue;
      }

      if (step.type === "reset") {
        this.reset();
        return "block";
      }

      if (step.type === "condition") {
        this.executeCondition(state, step, context);
        sequence.index += 1;
        continue;
      }

      // Nested sequences, movers, and spawners are not used by MVP recipes.
      sequence.index += 1;
    }

    return "block";
  }

  private executeCondition(
    _state: TrapState,
    action: TrapConditionAction,
    context: TrapStepContext,
  ): void {
    const layerOk = !action.layer || action.layer === context.layer;
    const meterOk =
      !action.meter ||
      (action.meter === "empty" ? context.meterEmpty : !context.meterEmpty);
    const branch = layerOk && meterOk ? action.then : action.else;
    if (!branch) return;
    for (const step of branch) {
      if (step.type === "toggle") {
        this.applyToggle(step.target, step.active, context);
      } else if (step.type === "reset") {
        this.reset();
      }
    }
  }

  private executeReprint(
    state: TrapState,
    action: TrapReprintAction,
    context: TrapStepContext,
  ): Outcome {
    if (state.timer < 0) {
      state.timer = Math.max(0, action.delay);
      context.onReprintPreview?.(action.layer, state.timer);
    }
    if (state.timer > 0) {
      state.timer -= 1;
      return "block";
    }
    state.timer = -1;
    context.onReprint?.(action.layer);
    return "advance";
  }

  private applyToggle(target: string, active: boolean, context: TrapStepContext): void {
    if (target === "brochure") {
      context.onBrochureToggle(active);
      return;
    }
    const entity = this.entities.find((candidate) => candidate.id === target);
    if (entity) entity.active = active;
  }

  private expireSpawns(): void {
    this.entities = this.entities.filter(
      (entity) => entity.expiresAt === undefined || entity.expiresAt > this.tick,
    );
  }
}
