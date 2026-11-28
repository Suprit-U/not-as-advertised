import { z } from "zod";

export const SAVE_VERSION = 1;

export const STAY_GRADES = ["Verified Stay", "Clean Stay", "Perfect Stay"] as const;
export type SaveGrade = (typeof STAY_GRADES)[number];

export const bestRunSchema = z.object({
  timeMs: z.number().int().min(0),
  deaths: z.number().int().min(0),
  grade: z.enum(STAY_GRADES),
});

export const saveSchema = z.object({
  version: z.literal(SAVE_VERSION),
  unlockedRooms: z.array(z.string().min(1)).default([]),
  bestRuns: z.record(z.string(), bestRunSchema).default({}),
  seenHints: z.array(z.string()).default([]),
  endingsSeen: z.array(z.string()).default([]),
  lastRoomId: z.string().default(""),
  updatedAt: z.string().default(""),
});

export type BestRun = z.infer<typeof bestRunSchema>;
export type SaveData = z.infer<typeof saveSchema>;

export function emptySave(now = new Date().toISOString()): SaveData {
  return {
    version: SAVE_VERSION,
    unlockedRooms: [],
    bestRuns: {},
    seenHints: [],
    endingsSeen: [],
    lastRoomId: "",
    updatedAt: now,
  };
}

/** Returns null for corrupt JSON, wrong versions, or any schema mismatch. */
export function sanitizeSave(value: unknown): SaveData | null {
  const result = saveSchema.safeParse(value);
  return result.success ? result.data : null;
}
