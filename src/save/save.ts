import { emptySave, sanitizeSave, type BestRun, type SaveData, type SaveGrade } from "./schema";

export const SAVE_KEY = "naa.save.v1";
export const SAVE_BACKUP_KEY = "naa.save.v1.bak";

export interface SaveStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export function defaultSaveStorage(): SaveStorage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function readSave(storage: SaveStorage, key: string): SaveData | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return sanitizeSave(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * Primary first, then the last known-good backup, then an empty save. A corrupt
 * file never throws and never blocks the title screen.
 */
export function loadSave(storage: SaveStorage | null = defaultSaveStorage()): SaveData {
  if (!storage) return emptySave();
  return readSave(storage, SAVE_KEY) ?? readSave(storage, SAVE_BACKUP_KEY) ?? emptySave();
}

/**
 * Writes the current valid primary to the backup before replacing it. Returns
 * false instead of throwing when storage is unavailable or over quota.
 */
export function saveSave(
  save: SaveData,
  storage: SaveStorage | null = defaultSaveStorage(),
): boolean {
  const sanitized = sanitizeSave(save);
  if (!storage || !sanitized) return false;

  try {
    const existing = storage.getItem(SAVE_KEY);
    if (existing) {
      const parsed = sanitizeSave(JSON.parse(existing));
      if (parsed) storage.setItem(SAVE_BACKUP_KEY, existing);
    }
    storage.setItem(SAVE_KEY, JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}

export function resetSave(storage: SaveStorage | null = defaultSaveStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem?.(SAVE_KEY);
    storage.removeItem?.(SAVE_BACKUP_KEY);
  } catch {
    // A failed clear must not crash the game.
  }
}

export function hasProgress(save: SaveData): boolean {
  return Object.keys(save.bestRuns).length > 0 || save.unlockedRooms.length > 1;
}

const GRADE_RANK: Record<SaveGrade, number> = {
  "Verified Stay": 0,
  "Clean Stay": 1,
  "Perfect Stay": 2,
};

/** Lower time wins; ties prefer fewer deaths, then the stronger grade. */
export function isBetterRun(candidate: BestRun, current: BestRun): boolean {
  if (candidate.timeMs !== current.timeMs) return candidate.timeMs < current.timeMs;
  if (candidate.deaths !== current.deaths) return candidate.deaths < current.deaths;
  return GRADE_RANK[candidate.grade] > GRADE_RANK[current.grade];
}

/**
 * Records a run, keeps the best result per room, and unlocks the next room.
 * Pure: callers decide when to persist the returned object.
 */
export function recordRun(
  save: SaveData,
  roomId: string,
  run: BestRun,
  nextRoomId?: string,
  now = new Date().toISOString(),
): SaveData {
  const current = save.bestRuns[roomId];
  const best = !current || isBetterRun(run, current) ? { ...run } : current;
  const unlocked = new Set(save.unlockedRooms);
  unlocked.add(roomId);
  if (nextRoomId) unlocked.add(nextRoomId);

  return {
    ...save,
    unlockedRooms: [...unlocked],
    bestRuns: { ...save.bestRuns, [roomId]: best },
    lastRoomId: nextRoomId ?? roomId,
    updatedAt: now,
  };
}

export function bestRunFor(save: SaveData, roomId: string): BestRun | null {
  return save.bestRuns[roomId] ?? null;
}
