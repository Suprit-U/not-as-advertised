import type { TrapDefinition } from "../trap";

/**
 * Canonical data recipes for the six MVP families.
 *
 * These are the same shapes authored in level JSON. Targets are entity ids;
 * the special target "brochure" is handled by the runtime.
 */

export interface PhotoFloorRecipeOptions {
  id?: string;
  bridgeId?: string;
  trigger?: [number, number, number, number];
}

export function photoFloorRecipe(options: PhotoFloorRecipeOptions = {}): TrapDefinition {
  return {
    id: options.id ?? "photo-floor",
    family: "photo-floor",
    layer: "both",
    primitives: [
      {
        type: "trigger",
        shape: options.trigger ?? [8, 14, 3, 2],
        on: "enter",
        once: true,
      },
      { type: "timer", delay: 12 },
      { type: "toggle", target: options.bridgeId ?? "photo-bridge", active: false },
    ],
  };
}

export interface InfinityPoolRecipeOptions {
  id?: string;
  waterId?: string;
  trigger?: [number, number, number, number];
}

export function infinityPoolRecipe(options: InfinityPoolRecipeOptions = {}): TrapDefinition {
  return {
    id: options.id ?? "infinity-pool",
    family: "infinity-pool",
    layer: "both",
    primitives: [
      {
        type: "trigger",
        shape: options.trigger ?? [18, 12, 5, 3],
        on: "enter",
        once: true,
      },
      { type: "timer", delay: 24 },
      {
        type: "condition",
        layer: "real",
        then: [{ type: "toggle", target: options.waterId ?? "pool-water", active: true }],
        else: [{ type: "toggle", target: options.waterId ?? "pool-water", active: false }],
      },
    ],
  };
}

export interface FiveStarDoorRecipeOptions {
  id?: string;
  posterId?: string;
  serviceId?: string;
  trigger?: [number, number, number, number];
}

export function fiveStarDoorRecipe(options: FiveStarDoorRecipeOptions = {}): TrapDefinition {
  return {
    id: options.id ?? "five-star-door",
    family: "five-star-door",
    layer: "both",
    primitives: [
      {
        type: "trigger",
        shape: options.trigger ?? [23, 12, 4, 3],
        on: "enter",
        once: true,
      },
      { type: "timer", delay: 24 },
      { type: "toggle", target: options.posterId ?? "poster-door", active: false },
      { type: "toggle", target: options.serviceId ?? "service-door", active: true },
    ],
  };
}

export interface BreakfastRecipeOptions {
  id?: string;
  crusherId?: string;
  trigger?: [number, number, number, number];
}

export function breakfastRecipe(options: BreakfastRecipeOptions = {}): TrapDefinition {
  return {
    id: options.id ?? "breakfast",
    family: "breakfast",
    layer: "both",
    primitives: [
      {
        type: "trigger",
        shape: options.trigger ?? [10, 11, 6, 4],
        on: "enter",
        once: true,
      },
      {
        type: "sequence",
        loop: true,
        steps: [
          { type: "timer", delay: 24 },
          { type: "toggle", target: options.crusherId ?? "buffet-crusher", active: true },
          { type: "timer", delay: 24 },
          { type: "toggle", target: options.crusherId ?? "buffet-crusher", active: false },
          { type: "timer", delay: 36 },
        ],
      },
    ],
  };
}

export interface FinePrintRecipeOptions {
  id?: string;
  platformId?: string;
  trigger?: [number, number, number, number];
}

export function finePrintRecipe(options: FinePrintRecipeOptions = {}): TrapDefinition {
  return {
    id: options.id ?? "fine-print",
    family: "fine-print",
    layer: "both",
    primitives: [
      {
        type: "trigger",
        shape: options.trigger ?? [7, 10, 5, 4],
        on: "enter",
        once: true,
      },
      { type: "timer", delay: 24 },
      {
        type: "condition",
        layer: "real",
        then: [{ type: "toggle", target: options.platformId ?? "print-platform", active: false }],
        else: [{ type: "toggle", target: options.platformId ?? "print-platform", active: true }],
      },
    ],
  };
}

export interface UnphotographedRecipeOptions {
  id?: string;
  trigger?: [number, number, number, number];
}

export function unphotographedRecipe(
  options: UnphotographedRecipeOptions = {},
): TrapDefinition {
  return {
    id: options.id ?? "unphotographed",
    family: "unphotographed",
    layer: "both",
    primitives: [
      {
        type: "trigger",
        shape: options.trigger ?? [0, 0, 30, 17],
        on: "enter",
        once: true,
      },
      { type: "timer", delay: 24 },
      { type: "toggle", target: "brochure", active: false },
    ],
  };
}

export const TRAP_RECIPES = {
  photoFloor: photoFloorRecipe,
  infinityPool: infinityPoolRecipe,
  fiveStarDoor: fiveStarDoorRecipe,
  breakfast: breakfastRecipe,
  finePrint: finePrintRecipe,
  unphotographed: unphotographedRecipe,
} as const;
