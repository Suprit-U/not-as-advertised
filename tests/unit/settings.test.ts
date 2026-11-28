import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  loadSettings,
  sanitizeSettings,
  saveSettings,
  type SettingsStorage,
} from "../../src/sim/settings";

function memoryStorage(initial: Record<string, string> = {}): SettingsStorage & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("settings persistence", () => {
  it("returns defaults when the key is missing", () => {
    expect(loadSettings(memoryStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it("round-trips a complete settings object", () => {
    const storage = memoryStorage();
    const settings = {
      master: 35,
      music: 0,
      sfx: 100,
      shake: 40,
      reducedMotion: true,
      colourblind: true,
      brochureMode: "hold" as const,
      mute: true,
    };

    expect(saveSettings(settings, storage)).toBe(true);
    expect(loadSettings(storage)).toEqual(settings);
  });

  it("falls back to defaults for corrupt JSON", () => {
    const storage = memoryStorage({ [SETTINGS_KEY]: "{not json" });
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
  });

  it("repairs partial and out-of-range values", () => {
    const storage = memoryStorage({
      [SETTINGS_KEY]: JSON.stringify({
        master: 140,
        music: -20,
        sfx: 42.6,
        shake: "loud",
        reducedMotion: "yes",
        colourblind: true,
        brochureMode: "sideways",
      }),
    });

    expect(loadSettings(storage)).toEqual({
      master: 100,
      music: 0,
      sfx: 43,
      shake: DEFAULT_SETTINGS.shake,
      reducedMotion: DEFAULT_SETTINGS.reducedMotion,
      colourblind: true,
      brochureMode: DEFAULT_SETTINGS.brochureMode,
      mute: DEFAULT_SETTINGS.mute,
    });
  });

  it("sanitizes non-object payloads and NaN", () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings(42)).toEqual(DEFAULT_SETTINGS);
    expect(
      sanitizeSettings({ master: Number.NaN, music: Infinity, sfx: -Infinity }),
    ).toMatchObject({
      master: DEFAULT_SETTINGS.master,
      music: DEFAULT_SETTINGS.music,
      sfx: DEFAULT_SETTINGS.sfx,
    });
  });

  it("reports a failed write without throwing", () => {
    const storage: SettingsStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };

    expect(saveSettings(DEFAULT_SETTINGS, storage)).toBe(false);
  });

  it("works without browser storage", () => {
    expect(loadSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(saveSettings(DEFAULT_SETTINGS, null)).toBe(false);
  });
});
