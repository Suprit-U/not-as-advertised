import { describe, expect, it } from "vitest";
import { CONTROL_TICKS, METER_MAX } from "../../src/sim/constants";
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

describe("brochure layers and meter", () => {
  function bridgeWorld(): World {
    const real = makeGeometry();
    fillRow(real, 15, 0, 29, "solid");
    fillRow(real, 15, 8, 10, "empty");

    const print = makeGeometry();
    fillRow(print, 15, 0, 29, "solid");

    return new World({
      geometry: real,
      printGeometry: print,
      spawn: spawnTopLeft(3),
      exit: { x: 432, y: 224 },
    });
  }

  it("commits the print layer immediately and crosses a print-only bridge", () => {
    const world = bridgeWorld();
    world.step(NO_INPUT);

    expect(world.realGeometry.tiles[15][8]).toBe("empty");
    expect(world.printGeometry.tiles[15][8]).toBe("solid");

    world.step(makeInput({ brochurePressed: true }));
    expect(world.brochure.layer).toBe("print");
    expect(world.geometry.tiles[15][8]).toBe("solid");

    for (let tick = 0; tick < 100; tick += 1) {
      world.step(makeInput({ right: true }));
    }

    expect(world.player.x).toBeGreaterThan(176);
    expect(world.deaths).toBe(0);
  });

  it("holds the brochure only while the button is held", () => {
    const world = bridgeWorld();
    world.brochureMode = "hold";

    world.step(makeInput({ brochurePressed: true, brochureHeld: true }));
    for (let tick = 0; tick < 6; tick += 1) {
      world.step(makeInput({ brochureHeld: true }));
    }

    expect(world.brochure.layer).toBe("print");
    expect(world.brochure.state).toBe("up");

    world.step(NO_INPUT);
    for (let tick = 0; tick < 6; tick += 1) world.step(NO_INPUT);

    expect(world.brochure.layer).toBe("real");
    expect(world.brochure.state).toBe("down");
  });

  it("drains while up and freezes while paused", () => {
    const world = makeFloorWorld();
    world.step(NO_INPUT);
    world.step(makeInput({ brochurePressed: true }));

    for (let tick = 0; tick < 30; tick += 1) world.step(NO_INPUT);
    const drained = world.meter.value;
    expect(drained).toBeLessThan(METER_MAX);

    world.setPaused(true);
    world.step(NO_INPUT);
    expect(world.meter.value).toBe(drained);
    expect(world.tick).toBe(32);

    world.setPaused(false);
    world.step(NO_INPUT);
    expect(world.tick).toBe(33);
    expect(world.meter.value).toBeLessThan(drained);
  });

  it("force-lowers and locks when the meter empties", () => {
    const world = makeFloorWorld();
    world.step(NO_INPUT);
    world.step(makeInput({ brochurePressed: true }));

    for (let tick = 0; tick < 215; tick += 1) world.step(NO_INPUT);

    expect(world.meter.value).toBe(0);
    expect(world.meter.locked).toBe(true);
    expect(world.brochure.layer).toBe("real");
    expect(world.brochure.state).not.toBe("up");
  });

  it("denies the brochure in an Unphotographed room", () => {
    const world = new World({
      geometry: makeGeometry(),
      spawn: spawnTopLeft(3),
      exit: { x: 432, y: 224 },
      brochureAllowed: false,
    });
    fillRow(world.realGeometry, 15, 0, 29, "solid");

    world.step(makeInput({ brochurePressed: true }));

    expect(world.brochure.layer).toBe("real");
    expect(world.brochure.state).toBe("down");
    expect(world.brochure.denied).toBe(true);
  });

  it("resets the meter and brochure on death", () => {    const geometry = makeGeometry();
    fillRow(geometry, 15, 0, 29, "solid");
    fillRow(geometry, 14, 5, 5, "spike");
    const world = new World({
      geometry,
      spawn: spawnTopLeft(3),
      exit: { x: 432, y: 224 },
    });

    world.step(NO_INPUT);
    world.step(makeInput({ brochurePressed: true }));
    for (let tick = 0; tick < 30; tick += 1) world.step(NO_INPUT);
    expect(world.meter.value).toBeLessThan(METER_MAX);

    world.brochure.reset();
    world.meter.value = 0.5;
    for (let tick = 0; tick < 60 && world.deaths === 0; tick += 1) {
      world.step(makeInput({ right: true }));
    }

    expect(world.deaths).toBe(1);
    expect(world.meter.value).toBe(METER_MAX);
    expect(world.brochure.state).toBe("down");
    expect(world.brochure.layer).toBe("real");
  });
});

describe("debug warp", () => {
  it("snaps out of geometry and resets traps, meter, and brochure", () => {
    const world = makeFloorWorld();
    world.meter.value = 0.2;
    world.brochure.toggle(true);

    world.warpToSafe(48, 260);

    expect(world.player.y + 22).toBeLessThanOrEqual(240);
    expect(world.player.x).toBe(48);
    expect(world.meter.value).toBe(METER_MAX);
    expect(world.brochure.state).toBe("down");
    expect(world.brochure.layer).toBe("real");
    expect(world.lifeState).toBe("alive");
    expect(world.completed).toBe(false);
  });
});
