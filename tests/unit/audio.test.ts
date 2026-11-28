import { describe, expect, it } from "vitest";
import {
  dbToGain,
  MUSIC_BEDS,
  musicBedForZone,
  volumeToGain,
  type MusicZone,
} from "../../src/audio/AudioEngine";

describe("audio mix math", () => {
  it("converts decibels to linear gain", () => {
    expect(dbToGain(0)).toBeCloseTo(1, 6);
    expect(dbToGain(-6)).toBeCloseTo(0.501, 3);
    expect(dbToGain(-12)).toBeCloseTo(0.251, 3);
  });

  it("uses a squared, clamped volume curve", () => {
    expect(volumeToGain(0)).toBe(0);
    expect(volumeToGain(50)).toBeCloseTo(0.25, 6);
    expect(volumeToGain(100)).toBe(1);
    expect(volumeToGain(-20)).toBe(0);
    expect(volumeToGain(150)).toBe(1);
  });
});

describe("music beds", () => {
  it("uses the six GDD zone BPMs", () => {
    expect(MUSIC_BEDS.arrival.bpm).toBe(92);
    expect(MUSIC_BEDS.pool.bpm).toBe(104);
    expect(MUSIC_BEDS.buffet.bpm).toBe(120);
    expect(MUSIC_BEDS.spa.bpm).toBe(70);
    expect(MUSIC_BEDS.penthouse.bpm).toBe(96);
    expect(MUSIC_BEDS.roof.bpm).toBe(110);
  });

  it("maps every zone to its own real bed", () => {
    const zones: MusicZone[] = ["arrival", "pool", "buffet", "spa", "penthouse", "roof"];
    for (const zone of zones) {
      expect(musicBedForZone(zone)).toBe(MUSIC_BEDS[zone]);
      expect(musicBedForZone(zone).notes.length).toBeGreaterThan(0);
    }
  });
});
