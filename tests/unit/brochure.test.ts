import { describe, expect, it } from "vitest";
import { Brochure } from "../../src/sim/brochure";
import { BROCHURE_TRANSITION_TICKS } from "../../src/sim/constants";

describe("brochure state machine", () => {
  it("commits the print layer at the start of a six-tick raise", () => {
    const brochure = new Brochure();

    expect(brochure.state).toBe("down");
    expect(brochure.layer).toBe("real");

    expect(brochure.toggle(true)).toBe(true);
    expect(brochure.state).toBe("raising");
    expect(brochure.layer).toBe("print");
    expect(brochure.transitionTicks).toBe(BROCHURE_TRANSITION_TICKS);

    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) {
      brochure.step();
    }

    expect(brochure.state).toBe("up");
    expect(brochure.layer).toBe("print");
    expect(brochure.transitionTicks).toBe(0);
  });

  it("queues at most one toggle during a transition", () => {
    const brochure = new Brochure();
    brochure.toggle(true);
    brochure.toggle(true);
    brochure.toggle(true);

    expect(brochure.queuedToggle).toBe(true);

    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) {
      brochure.step();
    }

    expect(brochure.state).toBe("lowering");
    expect(brochure.layer).toBe("real");
    expect(brochure.transitionTicks).toBe(BROCHURE_TRANSITION_TICKS);

    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) {
      brochure.step();
    }

    expect(brochure.state).toBe("down");
    expect(brochure.layer).toBe("real");
  });

  it("lowers on the first tick and completes after six ticks", () => {
    const brochure = new Brochure();
    brochure.toggle(true);
    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) brochure.step();

    brochure.toggle(true);
    expect(brochure.state).toBe("lowering");
    expect(brochure.layer).toBe("real");

    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) brochure.step();
    expect(brochure.state).toBe("down");
  });

  it("denies a raise for Unphotographed pages without changing state", () => {
    const brochure = new Brochure();

    expect(brochure.toggle(false)).toBe(false);
    expect(brochure.state).toBe("down");
    expect(brochure.layer).toBe("real");
    expect(brochure.denied).toBe(true);
    expect(brochure.deniedTicks).toBe(6);

    for (let tick = 0; tick < 6; tick += 1) brochure.step();
    expect(brochure.denied).toBe(true);
    expect(brochure.deniedTicks).toBe(0);
  });

  it("forces a lower from up and resets cleanly", () => {
    const brochure = new Brochure();
    brochure.toggle(true);
    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) brochure.step();
    expect(brochure.state).toBe("up");

    brochure.forceLower();
    expect(brochure.state).toBe("lowering");
    expect(brochure.layer).toBe("real");

    for (let tick = 0; tick < BROCHURE_TRANSITION_TICKS; tick += 1) brochure.step();
    expect(brochure.state).toBe("down");

    brochure.toggle(true);
    brochure.reset();
    expect(brochure.state).toBe("down");
    expect(brochure.layer).toBe("real");
    expect(brochure.transitionTicks).toBe(0);
  });
});
