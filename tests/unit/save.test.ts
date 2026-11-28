import { describe, expect, it } from "vitest";
import {
  emptySave,
  sanitizeSave,
  SAVE_VERSION,
  type SaveData,
} from "../../src/save/schema";
import {
  bestRunFor,
  hasProgress,
  isBetterRun,
  loadSave,
  recordRun,
  resetSave,
  saveSave,
  SAVE_BACKUP_KEY,
  SAVE_KEY,
  type SaveStorage,
} from "../../src/save/save";

function memoryStorage(initial: Record<string, string> = {}): SaveStorage & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

const run = { timeMs: 12_000, deaths: 0, grade: "Perfect Stay" as const };

describe("save schema", () => {
  it("creates a versioned empty save", () => {
    const save = emptySave("2026-11-28T00:00:00.000Z");
    expect(save).toEqual({
      version: SAVE_VERSION,
      unlockedRooms: [],
      bestRuns: {},
      seenHints: [],
      endingsSeen: [],
      lastRoomId: "",
      updatedAt: "2026-11-28T00:00:00.000Z",
    });
  });

  it("fills missing optional arrays with defaults", () => {
    expect(sanitizeSave({ version: SAVE_VERSION })).toMatchObject({
      version: 1,
      unlockedRooms: [],
      bestRuns: {},
      seenHints: [],
      endingsSeen: [],
      lastRoomId: "",
    });
  });

  it("rejects wrong versions, bad grades, and corrupt shapes", () => {
    expect(sanitizeSave({ version: 2 })).toBeNull();
    expect(
      sanitizeSave({
        version: SAVE_VERSION,
        bestRuns: { room: { timeMs: 1, deaths: 0, grade: "Gold" } },
      }),
    ).toBeNull();
    expect(sanitizeSave({ version: SAVE_VERSION, bestRuns: { room: { timeMs: -1 } } })).toBeNull();
    expect(sanitizeSave(null)).toBeNull();
  });
});

describe("save persistence", () => {
  it("round-trips a save", () => {
    const storage = memoryStorage();
    const save = recordRun(emptySave(), "room-a", run, "room-b");

    expect(saveSave(save, storage)).toBe(true);
    expect(loadSave(storage)).toEqual(save);
  });

  it("falls back to the last good backup when the primary is corrupt", () => {
    const storage = memoryStorage();
    const first = recordRun(emptySave(), "room-a", run, "room-b");
    const second = recordRun(first, "room-b", { ...run, timeMs: 20_000 }, "room-c");

    expect(saveSave(first, storage)).toBe(true);
    expect(saveSave(second, storage)).toBe(true);
    expect(storage.data.get(SAVE_BACKUP_KEY)).toBe(JSON.stringify(first));

    storage.data.set(SAVE_KEY, "{corrupt");
    expect(loadSave(storage)).toEqual(first);
  });

  it("returns an empty save when both slots are corrupt", () => {
    const storage = memoryStorage({
      [SAVE_KEY]: "{corrupt",
      [SAVE_BACKUP_KEY]: "not json either",
    });
    expect(loadSave(storage)).toMatchObject({
      version: SAVE_VERSION,
      unlockedRooms: [],
      bestRuns: {},
      lastRoomId: "",
    });
  });

  it("reports failed writes without throwing", () => {
    const storage: SaveStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(saveSave(emptySave(), storage)).toBe(false);
  });

  it("works without browser storage and clears both keys", () => {
    expect(loadSave(null)).toMatchObject({ version: SAVE_VERSION, bestRuns: {} });
    expect(saveSave(emptySave(), null)).toBe(false);

    const storage = memoryStorage({ [SAVE_KEY]: "a", [SAVE_BACKUP_KEY]: "b" });
    resetSave(storage);
    expect(storage.data.has(SAVE_KEY)).toBe(false);
    expect(storage.data.has(SAVE_BACKUP_KEY)).toBe(false);
  });
});

describe("progress records", () => {
  it("only reports progress once a room or unlock exists", () => {
    expect(hasProgress(emptySave())).toBe(false);
    expect(hasProgress({ ...emptySave(), unlockedRooms: ["room-a"] })).toBe(false);
    expect(hasProgress({ ...emptySave(), unlockedRooms: ["room-a", "room-b"] })).toBe(true);
    expect(hasProgress({ ...emptySave(), bestRuns: { "room-a": run } })).toBe(true);
  });

  it("keeps the faster run, then fewer deaths, then the stronger grade", () => {
    const slower = { timeMs: 20_000, deaths: 0, grade: "Perfect Stay" as const };
    const faster = { timeMs: 10_000, deaths: 1, grade: "Verified Stay" as const };
    expect(isBetterRun(faster, slower)).toBe(true);
    expect(isBetterRun(slower, faster)).toBe(false);

    const moreDeaths = { timeMs: 10_000, deaths: 2, grade: "Perfect Stay" as const };
    const fewerDeaths = { timeMs: 10_000, deaths: 1, grade: "Verified Stay" as const };
    expect(isBetterRun(fewerDeaths, moreDeaths)).toBe(true);

    const weakerGrade = { timeMs: 10_000, deaths: 1, grade: "Clean Stay" as const };
    expect(isBetterRun(fewerDeaths, weakerGrade)).toBe(false);
  });

  it("unlocks the next room and keeps the best per-room record", () => {
    const first = recordRun(emptySave(), "room-a", run, "room-b");
    expect(first.unlockedRooms).toEqual(["room-a", "room-b"]);
    expect(first.lastRoomId).toBe("room-b");
    expect(bestRunFor(first, "room-a")).toEqual(run);

    const slower = recordRun(first, "room-a", { ...run, timeMs: 30_000 }, "room-b");
    expect(bestRunFor(slower, "room-a")).toEqual(run);

    const faster = recordRun(first, "room-a", { ...run, timeMs: 5_000 }, "room-b");
    expect(bestRunFor(faster, "room-a")?.timeMs).toBe(5_000);
  });

  it("does not mutate the previous save object", () => {
    const before: SaveData = emptySave();
    const after = recordRun(before, "room-a", run, "room-b");
    expect(before.bestRuns).toEqual({});
    expect(before.unlockedRooms).toEqual([]);
    expect(after).not.toBe(before);
  });
});
