import { z } from "zod";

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
  layer: z.enum(["real", "print", "both"]).default("both"),
  props: z.record(z.string(), z.unknown()).optional(),
});

const layerSchema = z.union([
  tileRows,
  z.object({
    tiles: tileRows,
    entities: z.array(entitySchema).default([]),
  }),
]);

const trapSchema = z.object({
  id: z.string().min(1),
  layer: z.enum(["real", "print", "both"]).default("both"),
  trigger: z.object({
    shape: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    on: z.enum(["enter", "exit", "stay"]).default("enter"),
    once: z.boolean().default(true),
  }),
  steps: z
    .array(
      z.object({
        op: z.string(),
        target: z.string().optional(),
        value: z.unknown().optional(),
        delay: z.number().int().min(0).default(0),
      }),
    )
    .default([]),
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
  traps: z.array(trapSchema).default([]),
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
