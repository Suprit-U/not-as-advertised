import { describe, expect, it } from "vitest";
import greybox from "../../content/levels/greybox-01.json";
import { parseLevel } from "../../src/level/loader";
import { TrapRuntime, type TrapDefinition, type TrapEntity } from "../../src/sim/trap";
import type { PlayerState } from "../../src/sim/types";

function makePlayer(x = 0, y = 0): PlayerState {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 1,
    coyoteTicks: 0,
    bufferTicks: 0,
    jumpCutApplied: false,
  };
}

function makeEntity(overrides: Partial<TrapEntity> = {}): TrapEntity {
  return {
    id: "bridge",
    type: "platform",
    x: 0,
    y: 0,
    w: 16,
    h: 16,
    layer: "both",
    active: true,
    solid: true,
    hazard: false,
    ...overrides,
  };
}

function context(player = makePlayer(), layer: "real" | "print" = "real") {
  return {
    player,
    layer,
    meterEmpty: false,
    onBrochureToggle: () => undefined,
  };
}

function runtimeWith(primitives: TrapDefinition["primitives"], entity = makeEntity()) {
  return new TrapRuntime([{ id: "trap", family: "photo-floor", layer: "both", primitives }], [entity]);
}

describe("trap runtime primitives", () => {
  it("fires an enter trigger and applies its toggle", () => {
    const runtime = runtimeWith([
      { type: "trigger", shape: [0, 0, 2, 2], on: "enter", once: true },
      { type: "toggle", target: "bridge", active: false },
    ]);

    runtime.step(context());
    expect(runtime.isTriggered("trap")).toBe(true);
    expect(runtime.getSolids("real")).toHaveLength(0);
  });

  it("fires an exit trigger only after the player leaves", () => {
    const player = makePlayer(0, 0);
    const runtime = runtimeWith([
      { type: "trigger", shape: [0, 0, 2, 2], on: "exit", once: true },
      { type: "toggle", target: "bridge", active: false },
    ]);

    runtime.step(context(player));
    expect(runtime.isTriggered("trap")).toBe(false);
    player.x = 64;
    runtime.step(context(player));
    expect(runtime.isTriggered("trap")).toBe(true);
  });

  it("waits for timer ticks before advancing", () => {
    const runtime = runtimeWith([
      { type: "timer", delay: 3 },
      { type: "toggle", target: "bridge", active: false },
    ]);

    runtime.step(context());
    runtime.step(context());
    expect(runtime.getSolids("real")).toHaveLength(1);
    runtime.step(context());
    expect(runtime.getSolids("real")).toHaveLength(0);
  });

  it("moves a solid and carries a grounded player", () => {
    const entity = makeEntity({ x: 0, y: 0, w: 32, h: 16 });
    const player = makePlayer(0, -22);
    const runtime = runtimeWith(
      [{ type: "mover", target: "bridge", dx: 16, dy: 0, ticks: 4, carry: true }],
      entity,
    );

    runtime.step(context(player));
    expect(runtime.getSolids("real")[0]?.x).toBe(4);
    expect(player.x).toBe(4);
  });

  it("spawns a temporary hazard after telegraph and expires it", () => {
    const runtime = runtimeWith([
      { type: "spawner", x: 32, y: 32, w: 16, h: 16, lifetime: 3, telegraph: 2 },
    ]);

    runtime.step(context());
    runtime.step(context());
    expect(runtime.getHazards("real")).toHaveLength(0);
    runtime.step(context());
    expect(runtime.getHazards("real")).toHaveLength(1);
    runtime.step(context());
    runtime.step(context());
    expect(runtime.getHazards("real")).toHaveLength(1);
    runtime.step(context());
    expect(runtime.getHazards("real")).toHaveLength(0);
  });

  it("runs an ordered sequence and loops when requested", () => {
    const runtime = runtimeWith([
      {
        type: "sequence",
        loop: false,
        steps: [
          { type: "toggle", target: "bridge", active: false },
          { type: "timer", delay: 2 },
          { type: "toggle", target: "bridge", active: true },
        ],
      },
    ]);

    runtime.step(context());
    expect(runtime.getSolids("real")).toHaveLength(0);
    runtime.step(context());
    runtime.step(context());
    expect(runtime.getSolids("real")).toHaveLength(1);
  });

  it("evaluates layer and meter conditions every tick", () => {
    const runtime = runtimeWith([
      {
        type: "condition",
        layer: "real",
        then: [{ type: "toggle", target: "bridge", active: false }],
        else: [{ type: "toggle", target: "bridge", active: true }],
      },
    ]);

    runtime.step(context(makePlayer(), "real"));
    expect(runtime.getSolids("real")).toHaveLength(0);
    runtime.step(context(makePlayer(), "print"));
    expect(runtime.getSolids("print")).toHaveLength(1);
  });

  it("previews then swaps the layer for a management reprint", () => {
    const events: string[] = [];
    const runtime = runtimeWith([{ type: "reprint", layer: "print", delay: 3 }]);
    const reprintContext = {
      ...context(),
      onReprintPreview: (layer: "real" | "print", ticks: number) =>
        events.push(`preview:${layer}:${ticks}`),
      onReprint: (layer: "real" | "print") => events.push(`reprint:${layer}`),
    };

    runtime.step(reprintContext);
    expect(events).toEqual(["preview:print:3"]);
    runtime.step(reprintContext);
    runtime.step(reprintContext);
    expect(events).toEqual(["preview:print:3"]);
    runtime.step(reprintContext);
    expect(events).toEqual(["preview:print:3", "reprint:print"]);
  });

  it("restores the initial snapshot on reset", () => {
    const runtime = runtimeWith([
      { type: "trigger", shape: [0, 0, 2, 2], on: "enter", once: true },
      { type: "toggle", target: "bridge", active: false },
    ]);

    runtime.step(context());
    expect(runtime.getSolids("real")).toHaveLength(0);
    runtime.reset();
    expect(runtime.getSolids("real")).toHaveLength(1);
    expect(runtime.isTriggered("trap")).toBe(false);
  });

  it("is deterministic for the same inputs", () => {
    const definition: TrapDefinition[] = [
      {
        id: "trap",
        family: "photo-floor",
        layer: "both",
        primitives: [
          { type: "trigger", shape: [0, 0, 2, 2], on: "enter", once: true },
          { type: "timer", delay: 4 },
          { type: "toggle", target: "bridge", active: false },
        ],
      },
    ];
    const entities = [makeEntity()];
    const a = new TrapRuntime(definition, entities);
    const b = new TrapRuntime(definition, entities);

    for (let tick = 0; tick < 12; tick += 1) {
      a.step(context(makePlayer(), "real"));
      b.step(context(makePlayer(), "real"));
    }

    expect(a.snapshots()).toEqual(b.snapshots());
    expect(a.getRenderables("real")).toEqual(b.getRenderables("real"));
  });
});

describe("trap schema validation", () => {
  const base = structuredClone(greybox) as Record<string, unknown> & {
    entities: Array<Record<string, unknown>>;
    traps: unknown[];
  };

  it("rejects duplicate trap ids", () => {
    const trap = {
      id: "dupe",
      family: "photo-floor",
      layer: "both",
      primitives: [{ type: "toggle", target: "photo-bridge", active: false }],
    };
    const level = structuredClone(base);
    level.entities.push({
      id: "photo-bridge",
      type: "platform",
      x: 8,
      y: 15,
      layer: "print",
    });
    level.traps = [trap, structuredClone(trap)];

    expect(() => parseLevel(level)).toThrow(/Duplicate trap id/);
  });

  it("rejects a trap targeting a missing entity", () => {
    const level = structuredClone(base);
    level.traps = [
      {
        id: "missing",
        family: "photo-floor",
        layer: "both",
        primitives: [{ type: "toggle", target: "nope", active: false }],
      },
    ];

    expect(() => parseLevel(level)).toThrow(/missing entity/);
  });

  it("rejects a print trap targeting a real-only entity", () => {
    const level = structuredClone(base);
    level.entities.push({
      id: "real-only",
      type: "platform",
      x: 8,
      y: 15,
      layer: "real",
    });
    level.traps = [
      {
        id: "wrong-layer",
        family: "photo-floor",
        layer: "print",
        primitives: [{ type: "toggle", target: "real-only", active: false }],
      },
    ];

    expect(() => parseLevel(level)).toThrow(/missing layer/);
  });
});
