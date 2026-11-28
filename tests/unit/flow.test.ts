import { describe, expect, it } from "vitest";
import { emptySave, type SaveData } from "../../src/save/schema";
import { recordRun } from "../../src/save/save";
import { makeInput, NO_INPUT } from "../../src/sim/input";
import {
  DEATH_CARD_TICKS,
  GameFlow,
  gradeFor,
  INTRO_TICKS,
  menuItemsFor,
  PROMPT_TICKS,
  type FlowRoom,
} from "../../src/sim/flow";
import type { TickInput } from "../../src/sim/types";
import type { World } from "../../src/sim/world";

interface StubWorld {
  deaths: number;
  lastDeathCause: string;
  completed: boolean;
  controlEnabled: boolean;
}

const rooms: FlowRoom[] = [
  { id: "room-a", title: "Room A", par: 20 },
  { id: "room-b", title: "Room B", par: 30 },
];

function stubWorld(): StubWorld {
  return { deaths: 0, lastDeathCause: "", completed: false, controlEnabled: true };
}

function step(flow: GameFlow, world: StubWorld, input: TickInput = NO_INPUT): void {
  flow.step(input, world as unknown as World);
}

function enterPlaying(flow: GameFlow, world: StubWorld): void {
  step(flow, world, makeInput({ jumpPressed: true }));
  step(flow, world, makeInput({ jumpPressed: true }));
}

describe("stay grades", () => {
  it("awards Perfect below par without deaths", () => {
    expect(gradeFor(0, 19 * 60, 20)).toBe("Perfect Stay");
  });

  it("awards Clean at or above par without deaths", () => {
    expect(gradeFor(0, 20 * 60, 20)).toBe("Clean Stay");
    expect(gradeFor(0, 25 * 60, 20)).toBe("Clean Stay");
  });

  it("awards Verified once the guest has died", () => {
    expect(gradeFor(1, 5 * 60, 20)).toBe("Verified Stay");
  });
});

describe("flow transitions", () => {
  it("starts on the title card and enters the intro on jump", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();

    expect(flow.state).toBe("title");
    expect(flow.shouldStepWorld).toBe(false);

    step(flow, world, makeInput({ jumpPressed: true }));

    expect(flow.state).toBe("intro");
    expect(flow.introTicks).toBe(INTRO_TICKS);
    expect(flow.promptTicks).toBe(PROMPT_TICKS);
    expect(flow.shouldStepWorld).toBe(false);
  });

  it("runs the intro for 1.5 seconds and lets jump skip it", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    step(flow, world, makeInput({ jumpPressed: true }));

    for (let tick = 0; tick < INTRO_TICKS; tick += 1) step(flow, world);
    expect(flow.state).toBe("playing");
    expect(flow.elapsedTicks).toBe(0);

    const skipped = new GameFlow(rooms);
    step(skipped, world, makeInput({ jumpPressed: true }));
    step(skipped, world, makeInput({ jumpPressed: true }));
    expect(skipped.state).toBe("playing");
  });

  it("counts play time and fades the room title and one-time prompt", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);

    for (let tick = 0; tick < PROMPT_TICKS; tick += 1) step(flow, world);

    expect(flow.elapsedTicks).toBe(PROMPT_TICKS);
    expect(flow.promptTicks).toBe(0);
    expect(flow.titleTicks).toBe(0);
  });

  it("only shows the prompt in the first room", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);
    flow.next();

    expect(flow.roomIndex).toBe(1);
    expect(flow.state).toBe("intro");
    expect(flow.promptTicks).toBe(0);
  });

  it("pauses the sim and blocks world stepping", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);

    flow.togglePause();
    expect(flow.paused).toBe(true);
    expect(flow.shouldStepWorld).toBe(false);

    const before = flow.elapsedTicks;
    step(flow, world);
    expect(flow.elapsedTicks).toBe(before);

    flow.togglePause();
    expect(flow.paused).toBe(false);
    expect(flow.shouldStepWorld).toBe(true);
  });

  it("does not pause on the title or review cards", () => {
    const flow = new GameFlow(rooms);
    flow.togglePause();
    expect(flow.paused).toBe(false);

    const world = stubWorld();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);
    flow.next();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);
    flow.next();

    expect(flow.state).toBe("review");
    flow.togglePause();
    expect(flow.paused).toBe(false);
  });
});

describe("death and respawn", () => {
  it("names the death and returns to play after control is restored", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);

    world.deaths = 1;
    world.lastDeathCause = "pool water";
    world.controlEnabled = false;
    step(flow, world);

    expect(flow.state).toBe("dead");
    expect(flow.deathCause).toBe("pool water");
    expect(flow.deathCardTicks).toBe(DEATH_CARD_TICKS);
    expect(flow.shouldStepWorld).toBe(true);

    const elapsed = flow.elapsedTicks;
    step(flow, world);
    expect(flow.elapsedTicks).toBe(elapsed);

    world.controlEnabled = true;
    step(flow, world);

    expect(flow.state).toBe("playing");
    expect(flow.deathCardTicks).toBeGreaterThan(0);
    expect(flow.deathCause).toBe("pool water");
  });

  it("does not report the same death twice", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);

    world.deaths = 1;
    step(flow, world);
    world.controlEnabled = true;
    step(flow, world);
    step(flow, world);

    expect(flow.state).toBe("playing");
    expect(flow.deathCause).toBe("unadvertised hazard");
  });
});

describe("completion, replay, and review", () => {
  it("grades a completed room and advances to the next intro", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);

    for (let tick = 0; tick < 5; tick += 1) step(flow, world);
    world.completed = true;
    step(flow, world);

    expect(flow.state).toBe("complete");
    expect(flow.snapshot().grade).toBe("Perfect Stay");
    expect(flow.results).toHaveLength(1);
    expect(flow.results[0]).toMatchObject({
      roomId: "room-a",
      timeTicks: 6,
      deaths: 0,
      grade: "Perfect Stay",
    });

    const token = flow.resetToken;
    flow.next();

    expect(flow.state).toBe("intro");
    expect(flow.roomIndex).toBe(1);
    expect(flow.resetToken).toBe(token + 1);
  });

  it("replays the current room from the complete card", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);

    const token = flow.resetToken;
    flow.replay();

    expect(flow.state).toBe("intro");
    expect(flow.roomIndex).toBe(0);
    expect(flow.results).toHaveLength(1);
    expect(flow.resetToken).toBe(token + 1);
  });

  it("replaces a replayed room result instead of duplicating it", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);

    flow.replay();
    expect(flow.results).toHaveLength(1);

    step(flow, world, makeInput({ jumpPressed: true }));
    step(flow, world);

    expect(flow.state).toBe("complete");
    expect(flow.results).toHaveLength(1);
    expect(flow.results[0]?.roomId).toBe("room-a");
  });

  it("ends the slice on review and restarts the whole slice", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();

    for (let room = 0; room < rooms.length; room += 1) {
      enterPlaying(flow, world);
      world.completed = true;
      step(flow, world);
      flow.next();
    }

    expect(flow.state).toBe("review");
    expect(flow.results).toHaveLength(2);

    const token = flow.resetToken;
    step(flow, world, makeInput({ jumpPressed: true }));

    expect(flow.state).toBe("intro");
    expect(flow.roomIndex).toBe(0);
    expect(flow.results).toHaveLength(0);
    expect(flow.resetToken).toBe(token + 1);
  });

  it("exposes a snapshot for the HUD and debug API", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);

    const snapshot = flow.snapshot();
    expect(snapshot).toMatchObject({
      state: "complete",
      roomIndex: 0,
      roomId: "room-a",
      title: "Room A",
      par: 20,
      completedRooms: 1,
      roomCount: 2,
      grade: "Perfect Stay",
    });
    expect(snapshot.results).not.toBe(flow.results);
  });
});

describe("menus and settings flow", () => {
  it("opens settings from the title and returns to the title selection", () => {
    const flow = new GameFlow(rooms);

    expect(flow.menu).toBe("title");
    expect(flow.menuIndex).toBe(0);

    expect(flow.handleInput(makeInput({ downPressed: true }))).toBe(true);
    expect(flow.menuIndex).toBe(1);
    flow.handleInput(makeInput({ confirmPressed: true }));

    expect(flow.state).toBe("settings");
    expect(flow.menu).toBe("settings");
    expect(flow.menuIndex).toBe(0);

    flow.handleInput(makeInput({ cancelPressed: true }));

    expect(flow.state).toBe("title");
    expect(flow.menu).toBe("title");
    expect(flow.menuIndex).toBe(1);
  });

  it("restarts the current room from the pause menu", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);
    const token = flow.resetToken;

    flow.handleInput(makeInput({ pausePressed: true }));
    expect(flow.paused).toBe(true);
    expect(flow.menu).toBe("pause");

    flow.handleInput(makeInput({ downPressed: true }));
    expect(flow.menuIndex).toBe(1);
    flow.handleInput(makeInput({ confirmPressed: true }));

    expect(flow.state).toBe("intro");
    expect(flow.paused).toBe(false);
    expect(flow.roomIndex).toBe(0);
    expect(flow.resetToken).toBe(token + 1);
  });

  it("quits to the title and clears slice results", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();

    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);
    flow.next();
    world.completed = false;
    enterPlaying(flow, world);

    expect(flow.results).toHaveLength(1);
    expect(flow.roomIndex).toBe(1);

    flow.handleInput(makeInput({ pausePressed: true }));
    for (let index = 0; index < 4; index += 1) {
      flow.handleInput(makeInput({ downPressed: true }));
    }
    expect(flow.menuIndex).toBe(4);
    flow.handleInput(makeInput({ confirmPressed: true }));

    expect(flow.state).toBe("title");
    expect(flow.paused).toBe(false);
    expect(flow.roomIndex).toBe(0);
    expect(flow.results).toHaveLength(0);
    expect(flow.menuIndex).toBe(0);
  });

  it("adjusts, clamps, and toggles settings", () => {
    const flow = new GameFlow(rooms);
    flow.handleInput(makeInput({ downPressed: true }));
    flow.handleInput(makeInput({ confirmPressed: true }));

    expect(flow.state).toBe("settings");
    const master = flow.settings.master;

    flow.handleInput(makeInput({ rightPressed: true }));
    expect(flow.settings.master).toBe(Math.min(100, master + 5));
    flow.handleInput(makeInput({ leftPressed: true }));
    flow.handleInput(makeInput({ leftPressed: true }));
    expect(flow.settings.master).toBe(Math.max(0, master - 5));

    for (let index = 0; index < 30; index += 1) {
      flow.handleInput(makeInput({ rightPressed: true }));
    }
    expect(flow.settings.master).toBe(100);

    for (let index = 0; index < 4; index += 1) {
      flow.handleInput(makeInput({ downPressed: true }));
    }
    expect(flow.menuIndex).toBe(4);
    flow.handleInput(makeInput({ confirmPressed: true }));
    expect(flow.settings.reducedMotion).toBe(true);

    flow.handleInput(makeInput({ downPressed: true }));
    flow.handleInput(makeInput({ downPressed: true }));
    expect(flow.menuIndex).toBe(6);
    flow.handleInput(makeInput({ confirmPressed: true }));
    expect(flow.settings.brochureMode).toBe("hold");

    expect(flow.settingsRevision).toBeGreaterThan(0);
    expect(flow.snapshot().settings).toEqual(flow.settings);
  });

  it("reaches credits from pause and returns to the pause selection", () => {
    const flow = new GameFlow(rooms);
    const world = stubWorld();
    enterPlaying(flow, world);

    flow.handleInput(makeInput({ pausePressed: true }));
    for (let index = 0; index < 3; index += 1) {
      flow.handleInput(makeInput({ downPressed: true }));
    }
    expect(flow.menuIndex).toBe(3);
    flow.handleInput(makeInput({ confirmPressed: true }));

    expect(flow.state).toBe("credits");
    expect(flow.menu).toBe("credits");

    flow.handleInput(makeInput({ cancelPressed: true }));

    expect(flow.state).toBe("playing");
    expect(flow.paused).toBe(true);
    expect(flow.menu).toBe("pause");
    expect(flow.menuIndex).toBe(3);
  });

  it("activates menu rows by index for pointer input", () => {
    const flow = new GameFlow(rooms);

    flow.focusMenuIndex(2);
    expect(flow.menuIndex).toBe(2);
    flow.activateMenuIndex(2);

    expect(flow.state).toBe("credits");

    flow.activateMenuIndex(0);

    expect(flow.state).toBe("title");
    expect(flow.menuIndex).toBe(2);
  });

  it("uses the pointer delta to lower or raise a setting", () => {
    const flow = new GameFlow(rooms);
    flow.handleInput(makeInput({ downPressed: true }));
    flow.handleInput(makeInput({ confirmPressed: true }));

    const master = flow.settings.master;
    flow.activateMenuIndex(0, -1);
    expect(flow.settings.master).toBe(Math.max(0, master - 5));

    flow.activateMenuIndex(0, 1);
    expect(flow.settings.master).toBe(master);
  });

  it("toggles mute from the settings menu", () => {
    const flow = new GameFlow(rooms);
    flow.handleInput(makeInput({ downPressed: true }));
    flow.handleInput(makeInput({ confirmPressed: true }));

    for (let index = 0; index < 7; index += 1) {
      flow.handleInput(makeInput({ downPressed: true }));
    }
    expect(flow.menuIndex).toBe(7);
    expect(flow.settings.mute).toBe(false);

    flow.handleInput(makeInput({ confirmPressed: true }));
    expect(flow.settings.mute).toBe(true);
    expect(flow.settingsRevision).toBeGreaterThan(0);
  });
});

describe("save and continue", () => {
  const progressSave: SaveData = recordRun(
    emptySave(),
    "room-a",
    { timeMs: 12_000, deaths: 0, grade: "Perfect Stay" },
    "room-b",
  );

  it("shows Continue only when the save has progress", () => {
    const fresh = new GameFlow(rooms, undefined, emptySave());
    expect(fresh.hasProgress).toBe(false);
    expect(menuItemsFor("title", false).map((item) => item.id)).toEqual([
      "start",
      "settings",
      "credits",
    ]);

    const saved = new GameFlow(rooms, undefined, progressSave);
    expect(saved.hasProgress).toBe(true);
    expect(menuItemsFor("title", true).map((item) => item.id)).toEqual([
      "continue",
      "new",
      "settings",
      "credits",
    ]);
  });

  it("continues at the saved room and starts a new stay from the first room", () => {
    const flow = new GameFlow(rooms, undefined, progressSave);

    flow.activateMenuIndex(0);
    expect(flow.state).toBe("intro");
    expect(flow.roomIndex).toBe(1);

    flow.quitToTitle();
    flow.activateMenuIndex(1);
    expect(flow.state).toBe("intro");
    expect(flow.roomIndex).toBe(0);
  });

  it("records a completed room, persists it, and exposes the best run", () => {
    let persisted: SaveData | null = null;
    const flow = new GameFlow(rooms, undefined, emptySave(), (next) => {
      persisted = next;
    });
    const world = stubWorld();
    enterPlaying(flow, world);
    world.completed = true;
    step(flow, world);

    expect(persisted).not.toBeNull();
    expect(persisted).toBe(flow.save);
    expect(flow.saveRevision).toBe(1);
    expect(flow.save.grades["room-a"]).toMatchObject({
      timeMs: 17,
      deaths: 0,
      grade: "Perfect Stay",
    });
    expect(flow.save.unlockedRoom).toBe("room-b");
    expect(flow.snapshot().bestRuns["room-a"]?.grade).toBe("Perfect Stay");
  });
});
