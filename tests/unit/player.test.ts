import { describe, expect, it } from "vitest";
import { GRAVITY, JUMP_VELOCITY, STEP_SECONDS } from "../../src/sim/constants";
import { makeInput, NO_INPUT } from "../../src/sim/input";
import { World } from "../../src/sim/world";
import { fillRow, makeFloorWorld, makeGeometry, spawnTopLeft } from "./helpers";

function settle(world: World): void {
  world.step(NO_INPUT);
  expect(world.player.grounded).toBe(true);
}

describe("player movement", () => {
  it("jumps to the documented 42 px peak within one pixel", () => {
    const world = makeFloorWorld(spawnTopLeft(3));
    settle(world);
    const startY = world.player.y;
    let minY = startY;

    for (let tick = 0; tick < 120; tick += 1) {
      const input = makeInput({
        jumpPressed: tick === 0,
        jumpHeld: tick < 60,
      });
      world.step(input);
      minY = Math.min(minY, world.player.y);
    }

    const peak = startY - minY;
    expect(peak).toBeGreaterThanOrEqual(41);
    expect(peak).toBeLessThanOrEqual(43);
  });

  it("cuts a short hop when jump is released", () => {
    const full = makeFloorWorld(spawnTopLeft(3));
    const tap = makeFloorWorld(spawnTopLeft(3));
    settle(full);
    settle(tap);

    let fullPeak = 0;
    let tapPeak = 0;
    for (let tick = 0; tick < 120; tick += 1) {
      full.step(makeInput({ jumpPressed: tick === 0, jumpHeld: tick < 60 }));
      tap.step(makeInput({ jumpPressed: tick === 0, jumpHeld: false }));
      fullPeak = Math.max(fullPeak, 218 - full.player.y);
      tapPeak = Math.max(tapPeak, 218 - tap.player.y);
    }

    expect(fullPeak - tapPeak).toBeGreaterThan(5);
  });

  it("allows a jump within six ticks of leaving a ledge", () => {
    const geometry = makeGeometry();
    fillRow(geometry, 15, 0, 5, "solid");
    const world = new World({
      geometry,
      spawn: { x: 64, y: 218 },
      exit: { x: 432, y: 224 },
    });

    world.step(NO_INPUT);
    let leftGround = false;
    for (let tick = 0; tick < 60; tick += 1) {
      world.step(makeInput({ right: true }));
      if (!world.player.grounded) {
        leftGround = true;
        break;
      }
    }
    expect(leftGround).toBe(true);

    world.step(makeInput({ jumpPressed: true, jumpHeld: true }));

    expect(world.player.vy).toBeLessThan(0);
  });

  it("fires a buffered jump on the tick after landing", () => {
    const world = makeFloorWorld(spawnTopLeft(3));
    world.player.y = 216;
    world.player.grounded = false;

    world.step(makeInput({ jumpPressed: true, jumpHeld: true }));
    for (let tick = 0; tick < 10 && !world.player.grounded; tick += 1) {
      world.step(makeInput({ jumpHeld: true }));
    }
    expect(world.player.grounded).toBe(true);
    expect(world.player.bufferTicks).toBeGreaterThan(0);

    world.step(makeInput({ jumpHeld: true }));

    expect(world.player.vy).toBeLessThan(0);
  });

  it("does not double jump", () => {
    const world = makeFloorWorld(spawnTopLeft(3));
    settle(world);

    world.step(makeInput({ jumpPressed: true, jumpHeld: true }));
    const firstJumpVy = world.player.vy;
    world.step(makeInput({ jumpPressed: true, jumpHeld: true }));

    expect(world.player.vy).toBeGreaterThan(firstJumpVy);
  });

  it("keeps launch impulse and gravity aligned with the tuning table", () => {
    expect(JUMP_VELOCITY).toBe(-310);
    expect(GRAVITY).toBe(1150);
    expect(STEP_SECONDS).toBeCloseTo(1 / 60, 8);
  });
});
