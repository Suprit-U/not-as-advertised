import { describe, expect, it } from "vitest";
import greybox from "../../content/levels/greybox-01.json";
import { SLICE_MANIFEST } from "../../content/levels/manifest";
import { parseLevel, validateManifest } from "../../src/level/loader";
import { loadSliceRoom, roomIds } from "../../src/level/rooms";

describe("level schema and loader", () => {
  it("loads the greybox room at the 30x17 contract", () => {
    const level = parseLevel(greybox);

    expect(level.data.id).toBe("greybox-01");
    expect(level.geometry.tiles).toHaveLength(17);
    expect(level.geometry.tiles[0]).toHaveLength(30);
    expect(level.spawn).toEqual({ x: 48, y: 218 });
    expect(level.exit).toEqual({ x: 432, y: 224 });
    expect(level.geometry.tiles[15][3]).toBe("solid");
    expect(level.geometry.tiles[14][18]).toBe("spike");
    expect(level.geometry.tiles[12][8]).toBe("oneway");
    expect(level.geometry.tiles[15][8]).toBe("empty");
    expect(level.printGeometry.tiles[15][8]).toBe("solid");
    expect(level.printGeometry.tiles[14][18]).toBe("empty");
  });

  it("accepts optional per-layer tile/entity objects", () => {
    const layered = {
      ...greybox,
      layers: {
        real: {
          tiles: greybox.layers.real,
          entities: [{ id: "real-platform", type: "platform", x: 4, y: 10, layer: "real" }],
        },
        print: {
          tiles: greybox.layers.print,
          entities: [{ id: "print-platform", type: "platform", x: 5, y: 10, layer: "print" }],
        },
      },
    };

    const level = parseLevel(layered);
    expect(level.layerEntities.real[0]?.id).toBe("real-platform");
    expect(level.layerEntities.print[0]?.id).toBe("print-platform");
  });

  it("rejects a print-only exit", () => {
    const bad = {
      ...greybox,
      entities: greybox.entities.map((entity) =>
        entity.type === "exit" ? { ...entity, layer: "print" } : entity,
      ),
    };

    expect(() => parseLevel(bad)).toThrow(/print-only exit/i);
  });

  it("rejects hazards in the print layer", () => {
    const badTile = {
      ...greybox,
      layers: {
        ...greybox.layers,
        print: greybox.layers.print.map((row, index) =>
          index === 14 ? "#.................^^^........#" : row,
        ),
      },
    };
    expect(() => parseLevel(badTile)).toThrow(/hazards are real-only/i);

    const badEntity = {
      ...greybox,
      layers: {
        ...greybox.layers,
        print: {
          tiles: greybox.layers.print,
          entities: [{ id: "print-hazard", type: "hazard", x: 2, y: 14, layer: "print" }],
        },
      },
    };
    expect(() => parseLevel(badEntity)).toThrow(/hazards are real-only/i);
  });

  it("rejects a grid that is not the room contract", () => {
    const bad = {
      ...greybox,
      grid: { ...greybox.grid, w: 29 },
    };

    expect(() => parseLevel(bad)).toThrow();
  });

  it("rejects a level without exactly one spawn", () => {
    const bad = {
      ...greybox,
      entities: [
        ...greybox.entities,
        { id: "spawn-2", type: "spawn", x: 4, y: 15, layer: "real" },
      ],
    };

    expect(() => parseLevel(bad)).toThrow(/one spawn/i);
  });

  it("rejects a malformed tile row", () => {
    const bad = {
      ...greybox,
      layers: {
        ...greybox.layers,
        real: ["#".repeat(29), ...greybox.layers.real.slice(1)],
      },
    };

    expect(() => parseLevel(bad)).toThrow();
  });
});

describe("slice manifest", () => {
  it("declares the three-room slice in order", () => {
    expect(SLICE_MANIFEST.map((room) => room.id)).toEqual([
      "arrival-01-01",
      "arrival-01-02",
      "pool-01-02",
    ]);
    expect(SLICE_MANIFEST.every((room) => room.par > 0)).toBe(true);
    expect(roomIds).toEqual(expect.arrayContaining(SLICE_MANIFEST.map((room) => room.id)));
  });

  it("loads each slice room by index", () => {
    SLICE_MANIFEST.forEach((room, index) => {
      const loaded = loadSliceRoom(index);
      expect(loaded.data.id).toBe(room.id);
      expect(loaded.data.title).toBe(room.title);
      expect(loaded.data.par).toBe(room.par);
    });
  });

  it("rejects unknown, duplicate, and non-positive manifest entries", () => {
    const available = SLICE_MANIFEST.map((room) => room.id);

    expect(() =>
      validateManifest([{ id: "missing-room", title: "Missing", par: 10 }], available),
    ).toThrow(/does not exist/i);

    expect(() =>
      validateManifest(
        [
          { id: "arrival-01-01", title: "First", par: 10 },
          { id: "arrival-01-01", title: "Again", par: 10 },
        ],
        available,
      ),
    ).toThrow(/duplicated/i);

    expect(() =>
      validateManifest([{ id: "arrival-01-01", title: "First", par: 0 }], available),
    ).toThrow(/positive/i);
  });
});
