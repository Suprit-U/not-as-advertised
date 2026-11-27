import { describe, expect, it } from "vitest";
import { moveX, moveY, type CollisionBody } from "../../src/sim/collision";
import { makeGeometry, setTile } from "./helpers";

function body(partial: Partial<CollisionBody> = {}): CollisionBody {
  return {
    x: 20,
    y: 100,
    w: 12,
    h: 22,
    vx: 0,
    vy: 0,
    grounded: false,
    ...partial,
  };
}

describe("AABB collision", () => {
  it("resolves horizontal movement against a solid wall", () => {
    const geometry = makeGeometry();
    setTile(geometry, 3, 6, "solid");
    const player = body({ vx: 100 });

    const hit = moveX(geometry, player, 40);

    expect(hit).toBe(true);
    expect(player.x).toBe(36);
    expect(player.vx).toBe(0);
  });

  it("lands on a solid floor after a long fall", () => {
    const geometry = makeGeometry();
    for (let tx = 0; tx < 30; tx += 1) setTile(geometry, tx, 15, "solid");
    const player = body({ y: 0, vy: 500 });

    const hitCeiling = moveY(geometry, player, 500);

    expect(hitCeiling).toBe(false);
    expect(player.y).toBe(218);
    expect(player.vy).toBe(0);
    expect(player.grounded).toBe(true);
  });

  it("does not tunnel through a floor at terminal velocity", () => {
    const geometry = makeGeometry();
    for (let tx = 0; tx < 30; tx += 1) setTile(geometry, tx, 15, "solid");
    const player = body({ y: 218, vy: 430 });

    moveY(geometry, player, 430 / 60);

    expect(player.y).toBe(218);
    expect(player.grounded).toBe(true);
  });

  it("lands on a one-way platform from above", () => {
    const geometry = makeGeometry();
    setTile(geometry, 1, 12, "oneway");
    const player = body({ y: 160 });

    moveY(geometry, player, 40);

    expect(player.y).toBe(170);
    expect(player.grounded).toBe(true);
  });

  it("passes through a one-way platform from below", () => {
    const geometry = makeGeometry();
    setTile(geometry, 1, 12, "oneway");
    const player = body({ y: 210 });

    const hitCeiling = moveY(geometry, player, -40);

    expect(hitCeiling).toBe(false);
    expect(player.y).toBe(170);
    expect(player.grounded).toBe(false);
  });

  it("corrects a ceiling lip by up to three pixels", () => {
    const geometry = makeGeometry();
    setTile(geometry, 1, 6, "solid");
    const player = body({ x: 5, y: 100 });

    const hitCeiling = moveY(geometry, player, -10);

    expect(hitCeiling).toBe(false);
    expect(player.x).toBe(4);
    expect(player.y).toBeCloseTo(90, 5);
  });

  it("stops under a ceiling when no corner correction fits", () => {
    const geometry = makeGeometry();
    setTile(geometry, 1, 6, "solid");
    const player = body({ x: 12, y: 100 });

    const hitCeiling = moveY(geometry, player, -10);

    expect(hitCeiling).toBe(true);
    expect(player.y).toBe(112);
    expect(player.vy).toBe(0);
  });
});
