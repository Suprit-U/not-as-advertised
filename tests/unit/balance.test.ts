import { describe, expect, it } from "vitest";
import { SLICE_MANIFEST, type RoomZone } from "../../content/levels/manifest";
import { validateManifest } from "../../src/level/loader";
import { loadRoom } from "../../src/level/rooms";

const ZONES: readonly RoomZone[] = [
  "arrival",
  "pool",
  "buffet",
  "spa",
  "penthouse",
  "roof",
];

const ROOM_IDS = SLICE_MANIFEST.map((room) => room.id);

describe("MVP balance contract", () => {
  it("declares eight unique rooms with a valid zone and par band", () => {
    expect(SLICE_MANIFEST).toHaveLength(8);
    expect(new Set(ROOM_IDS).size).toBe(SLICE_MANIFEST.length);
    expect(() => validateManifest(SLICE_MANIFEST, ROOM_IDS)).not.toThrow();

    for (const room of SLICE_MANIFEST) {
      expect(room.id).toMatch(/^[a-z]+-\d{2}-\d{2}$/);
      expect(room.title.length).toBeGreaterThan(0);
      expect(ZONES).toContain(room.zone);
      expect(room.par).toBeGreaterThanOrEqual(20);
      expect(room.par).toBeLessThanOrEqual(45);
    }
  });

  it("loads every room at 30x17 with a real exit and at least one trap", () => {
    for (const room of SLICE_MANIFEST) {
      const level = loadRoom(room.id);

      expect(level.data.id).toBe(room.id);
      expect(level.data.grid).toMatchObject({ w: 30, h: 17, tile: 16 });
      expect(level.geometry.tiles).toHaveLength(17);
      expect(level.geometry.tiles.every((row) => row.length === 30)).toBe(true);
      expect(level.printGeometry.tiles).toHaveLength(17);
      expect(level.printGeometry.tiles.every((row) => row.length === 30)).toBe(true);

      const realExits = level.data.entities.filter(
        (entity) => entity.type === "exit" && entity.layer !== "print",
      );
      expect(realExits.length).toBeGreaterThanOrEqual(1);
      expect(level.traps.length).toBeGreaterThanOrEqual(1);

      // The validator is also exercised directly so a manifest-only change
      // cannot bypass the loader's room checks.
      expect(() => validateManifest([room], ROOM_IDS)).not.toThrow();
    }
  });

  it("re-loads every room deterministically", () => {
    for (const room of SLICE_MANIFEST) {
      const first = loadRoom(room.id);
      const second = loadRoom(room.id);

      expect(JSON.stringify(second.data)).toBe(JSON.stringify(first.data));
      expect(second.data).toEqual(first.data);
      expect(second.geometry).toEqual(first.geometry);
      expect(second.printGeometry).toEqual(first.printGeometry);
      expect(second.spawn).toEqual(first.spawn);
      expect(second.exit).toEqual(first.exit);
    }
  });
});
