import { describe, expect, it } from "vitest";
import { METER_EMPTY_LOCK_TICKS, METER_MAX } from "../../src/sim/constants";
import { Meter } from "../../src/sim/meter";

describe("benefit-of-the-doubt meter", () => {
  it("does not drain while down and drains at 0.9/s while up", () => {
    const meter = new Meter();

    for (let tick = 0; tick < 60; tick += 1) meter.step("down");
    expect(meter.value).toBeCloseTo(METER_MAX, 5);

    for (let tick = 0; tick < 60; tick += 1) meter.step("up");
    expect(meter.value).toBeCloseTo(2.1, 5);
  });

  it("waits 0.4s after lowering before refilling", () => {
    const meter = new Meter();
    for (let tick = 0; tick < 60; tick += 1) meter.step("up");
    expect(meter.value).toBeCloseTo(2.1, 5);

    for (let tick = 0; tick < 24; tick += 1) meter.step("down");
    expect(meter.value).toBeCloseTo(2.1, 5);

    meter.step("down");
    expect(meter.value).toBeGreaterThan(2.1);
  });

  it("locks out for 0.6s when empty and resets to full", () => {
    const meter = new Meter();
    for (let tick = 0; tick < 205; tick += 1) meter.step("up");

    expect(meter.value).toBe(0);
    expect(meter.locked).toBe(true);
    expect(meter.lockoutTicks).toBeLessThanOrEqual(METER_EMPTY_LOCK_TICKS);
    expect(meter.lockoutTicks).toBeGreaterThan(0);

    for (let tick = 0; tick < METER_EMPTY_LOCK_TICKS; tick += 1) meter.step("down");
    expect(meter.locked).toBe(false);

    meter.reset();
    expect(meter.value).toBe(METER_MAX);
    expect(meter.locked).toBe(false);
  });
});
