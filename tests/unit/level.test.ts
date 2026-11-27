import { describe, expect, it } from "vitest";
import greybox from "../../content/levels/greybox-01.json";
import { parseLevel } from "../../src/level/loader";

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
