import { z } from "zod";
import { TRAP_FAMILIES } from "../sim/traps/families";
import type { TrapAction } from "../sim/trap";

const tileRows = z.array(z.string().regex(/^[.#=^~x]{30}$/)).length(17);

const entitySchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    "spawn",
    "exit",
    "platform",
    "hazard",
    "mover",
    "pickup",
    "decor",
  ]),
  x: z.number().int().min(0).max(29),
  y: z.number().int().min(0).max(16),
  w: z.number().int().positive().default(1),
  h: z.number().int().positive().default(1),
  layer: z.enum(["real", "print", "both"]).default("both"),
  active: z.boolean().default(true),
  props: z.record(z.string(), z.unknown()).optional(),
});

const layerSchema = z.union([
  tileRows,
  z.object({
    tiles: tileRows,
    entities: z.array(entitySchema).default([]),
  }),
]);

const triggerSchema = z.object({
  type: z.literal("trigger"),
  shape: z.tuple([
    z.number().int().min(0).max(30),
    z.number().int().min(0).max(17),
    z.number().int().positive().max(30),
    z.number().int().positive().max(17),
  ]),
  on: z.enum(["enter", "exit", "stay", "toggle", "tick"]).default("enter"),
  layer: z.enum(["real", "print", "both"]).optional(),
  once: z.boolean().default(true),
  every: z.number().int().positive().default(1),
});

const timerSchema = z.object({
  type: z.literal("timer"),
  delay: z.number().int().min(0),
  duration: z.number().int().min(0).optional(),
});

const moverSchema = z.object({
  type: z.literal("mover"),
  target: z.string().min(1),
  dx: z.number(),
  dy: z.number(),
  ticks: z.number().int().positive(),
  carry: z.boolean().default(false),
});

const spawnerSchema = z.object({
  type: z.literal("spawner"),
  x: z.number().min(0),
  y: z.number().min(0),
  w: z.number().positive(),
  h: z.number().positive(),
  lifetime: z.number().int().positive(),
  telegraph: z.number().int().min(0).default(0),
  layer: z.enum(["real", "print", "both"]).optional(),
});

const toggleSchema = z.object({
  type: z.literal("toggle"),
  target: z.string().min(1),
  active: z.boolean(),
});

const reprintSchema = z.object({
  type: z.literal("reprint"),
  layer: z.enum(["real", "print"]),
  delay: z.number().int().min(0),
});

const resetSchema = z.object({ type: z.literal("reset") });

export const trapActionSchema: z.ZodType<TrapAction> = z.lazy(() =>
  z.discriminatedUnion("type", [
    triggerSchema,
    timerSchema,
    moverSchema,
    spawnerSchema,
    toggleSchema,
    z.object({
      type: z.literal("sequence"),
      steps: z.array(trapActionSchema).min(1),
      loop: z.boolean().default(false),
    }),
    z.object({
      type: z.literal("condition"),
      layer: z.enum(["real", "print"]).optional(),
      meter: z.enum(["empty", "notEmpty"]).optional(),
      then: z.array(trapActionSchema).min(1),
      else: z.array(trapActionSchema).optional(),
    }),
    reprintSchema,
    resetSchema,
  ]),
);

const trapDefinitionSchema = z.object({
  id: z.string().min(1),
  family: z.enum(TRAP_FAMILIES),
  layer: z.enum(["real", "print", "both"]).default("both"),
  primitives: z.array(trapActionSchema).min(1),
});

export const levelSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string().min(1).max(40),
  zone: z.enum(["arrival", "pool", "buffet", "spa", "penthouse", "roof"]),
  floor: z.number().int().min(1).max(3),
  par: z.number().positive(),
  grid: z.object({
    w: z.literal(30),
    h: z.literal(17),
    tile: z.literal(16),
  }),
  layers: z.object({
    real: layerSchema,
    print: layerSchema,
  }),
  entities: z.array(entitySchema).min(2),
  traps: z.array(trapDefinitionSchema).default([]),
  meta: z.object({
    music: z.enum(["lobby", "pool", "buffet", "spa", "penthouse", "manager"]),
    evidence: z.boolean(),
    hint: z.string().optional(),
    printBudget: z.number().min(0).optional(),
    brochureAllowed: z.boolean().default(true),
  }),
});

export type LevelData = z.infer<typeof levelSchema>;
export type LevelEntity = z.infer<typeof entitySchema>;
export type LevelLayer = z.infer<typeof layerSchema>;
export type LevelTrap = z.infer<typeof trapDefinitionSchema>;
