import { describe, expect, it } from "vitest";
import { CONTROL_TICKS } from "../../src/sim/constants";
import { makeInput, NO_INPUT } from "../../src/sim/input";
import { World } from "../../src/sim/world";
import { fillRow, makeFloorWorld, makeGeometry, spawnTopLeft } from "./helpers";

describe("death and respawn", () => {
  it("kills on spikes and respawns at the room spawn", () => {
    const geometry = makeGeometry();
    fillRow(geometry, 15, 0, 29, "solid");
    fillRow(geometry, 14, 5, 5, "spike");
    const spawn = spawnTopLeft(3);
    const world = new World({
      geometry,
      spawn,
      exit: { x: 432, y: 224 },
    });

    world.step(NO_INPUT);
    for (let tick = 0; tick < 60 && world.deaths === 0; tick += 1) {
      world.step(makeInput({ right: true }));
    }

    expect(world.deaths).toBe(1);
    expect(world.lifeState).toBe("dying");
    expect(world.controlEnabled).toBe(false);

    let ticksToControl = 0;
    while (!world.controlEnabled && ticksToControl < 60) {
      world.step(NO_INPUT);
      ticksToControl += 1;
    }

    expect(world.controlEnabled).toBe(true);
    expect(ticksToControl).toBeLessThanOrEqual(CONTROL_TICKS);
    expect((ticksToControl / 60) * 1000).toBeLessThanOrEqual(400);
    expect(world.player.x).toBe(spawn.x);
    expect(world.player.y).toBe(spawn.y);
    expect(world.deaths).toBe(1);
  });

  it("treats the room as the checkpoint on restart", () => {
    const world = makeFloorWorld(spawnTopLeft(3));
    world.step(NO_INPUT);
    world.player.x = 300;
    world.player.y = 100;

    world.step(makeInput({ restartPressed: true }));

    expect(world.player.x).toBe(48);
    expect(world.player.y).toBe(218);
    expect(world.lifeState).toBe("alive");
  });

  it("increments the death counter once per death", () => {
    const geometry = makeGeometry();
    fillRow(geometry, 15, 0, 29, "solid");
    fillRow(geometry, 14, 3, 3, "spike");
    const world = new World({
      geometry,
      spawn: { x: 48, y: 218 },
      exit: { x: 432, y: 224 },
    });

    world.step(NO_INPUT);
    world.step(makeInput({ right: true }));

    expect(world.deaths).toBe(1);
    world.step(NO_INPUT);
    expect(world.deaths).toBe(1);
  });
});
