export type BrochureMode = "hold" | "toggle";

export interface GameSettings {
  master: number;
  music: number;
  sfx: number;
  shake: number;
  reducedMotion: boolean;
  colourblind: boolean;
  brochureMode: BrochureMode;
  mute: boolean;
}

export const SETTINGS_KEY = "naa.settings.v1";

export const DEFAULT_SETTINGS: GameSettings = {
  master: 80,
  music: 60,
  sfx: 80,
  shake: 100,
  reducedMotion: false,
  colourblind: false,
  brochureMode: "toggle",
  mute: false,
};

export interface SettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function clampVolume(value: unknown, fallback: number): number {
  const number = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.round(Math.min(100, Math.max(0, number)));
}

/**
 * Coerces untrusted storage into a complete settings object. Missing or
 * malformed fields fall back individually so one bad value cannot reset the
 * whole file.
 */
export function sanitizeSettings(value: unknown): GameSettings {
  const input = value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {};

  return {
    master: clampVolume(input.master, DEFAULT_SETTINGS.master),
    music: clampVolume(input.music, DEFAULT_SETTINGS.music),
    sfx: clampVolume(input.sfx, DEFAULT_SETTINGS.sfx),
    shake: clampVolume(input.shake, DEFAULT_SETTINGS.shake),
    reducedMotion:
      typeof input.reducedMotion === "boolean"
        ? input.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
    colourblind:
      typeof input.colourblind === "boolean" ? input.colourblind : DEFAULT_SETTINGS.colourblind,
    brochureMode:
      input.brochureMode === "hold" || input.brochureMode === "toggle"
        ? input.brochureMode
        : DEFAULT_SETTINGS.brochureMode,
    mute: typeof input.mute === "boolean" ? input.mute : DEFAULT_SETTINGS.mute,
  };
}

export function defaultSettingsStorage(): SettingsStorage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadSettings(storage: SettingsStorage | null = defaultSettingsStorage()): GameSettings {
  if (!storage) return { ...DEFAULT_SETTINGS };

  try {
    const raw = storage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(
  settings: GameSettings,
  storage: SettingsStorage | null = defaultSettingsStorage(),
): boolean {
  if (!storage) return false;

  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
    return true;
  } catch {
    return false;
  }
}
