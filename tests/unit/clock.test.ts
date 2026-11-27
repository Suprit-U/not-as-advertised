import { describe, expect, it } from "vitest";
import { MAX_CATCHUP_STEPS, STEP_SECONDS } from "../../src/sim/constants";
import { FixedStepClock } from "../../src/sim/clock";

describe("FixedStepClock", () => {
  it("turns elapsed seconds into deterministic fixed steps", () => {
    const clock = new FixedStepClock();
    const steps: number[] = [];

    for (const dt of [1 / 120, 1 / 120, 1 / 30, 0.005, 0.1, 1 / 60]) {
      steps.push(clock.advance(dt));
    }

    expect(steps).toEqual([0, 1, 2, 0, 5, 1]);
    expect(clock.pendingSeconds).toBeCloseTo(0, 6);
  });

  it("produces the same step sequence for the same frame times", () => {
    const a = new FixedStepClock();
    const b = new FixedStepClock();
    const frames = [0.016, 0.017, 0.033, 0.001, 0.05, 0.016, 0.016, 0.12];

    expect(frames.map((dt) => a.advance(dt))).toEqual(
      frames.map((dt) => b.advance(dt)),
    );
  });

  it("caps catch-up and drops the backlog instead of spiralling", () => {
    const clock = new FixedStepClock();
    expect(clock.advance(0.25)).toBe(MAX_CATCHUP_STEPS);
    expect(clock.pendingSeconds).toBe(0);
    expect(clock.advance(1)).toBe(MAX_CATCHUP_STEPS);
    expect(clock.pendingSeconds).toBe(0);
  });

  it("stops while paused and clears pending time", () => {
    const clock = new FixedStepClock();
    clock.advance(STEP_SECONDS / 2);
    expect(clock.pendingSeconds).toBeGreaterThan(0);

    clock.setPaused(true);
    expect(clock.advance(1)).toBe(0);
    expect(clock.pendingSeconds).toBe(0);

    clock.setPaused(false);
    expect(clock.advance(STEP_SECONDS)).toBe(1);
  });

  it("resets without changing pause state", () => {
    const clock = new FixedStepClock();
    clock.advance(STEP_SECONDS / 2);
    clock.reset();
    expect(clock.pendingSeconds).toBe(0);
    expect(clock.isPaused).toBe(false);
  });
});
