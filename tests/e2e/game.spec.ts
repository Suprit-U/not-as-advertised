import { expect, test, type Page } from "@playwright/test";

type FlowState = "title" | "intro" | "playing" | "dead" | "complete" | "review";

interface FlowSnapshot {
  state: FlowState;
  paused: boolean;
  roomIndex: number;
  roomId: string;
  title: string;
  par: number;
  elapsedTicks: number;
  deaths: number;
  grade: string | null;
  results: unknown[];
  resetToken: number;
  titleTicks: number;
  promptTicks: number;
  deathCardTicks: number;
  deathCause: string;
  completedRooms: number;
  roomCount: number;
}

interface State {
  ready: boolean;
  paused: boolean;
  player: { x: number; y: number; grounded: boolean };
  lifeState: "alive" | "dying" | "respawning";
  deaths: number;
  controlEnabled: boolean;
  spawn: { x: number; y: number };
  exit: { x: number; y: number };
  layer: "real" | "print";
  brochureState: "down" | "raising" | "up" | "lowering";
  meter: number;
  meterLocked: boolean;
  denied: boolean;
  traps: Array<{ id: string; triggered: boolean; done: boolean }>;
  completed: boolean;
  lastDeathCause: string;
  reprintTicks: number;
  flow?: FlowSnapshot;
}

async function state(page: Page): Promise<State> {
  return page.evaluate(() => {
    const api = (window as unknown as { __NAA__?: { getState: () => State } }).__NAA__;
    if (!api) throw new Error("__NAA__ debug API missing");
    return api.getState();
  });
}

async function flow(page: Page): Promise<FlowSnapshot> {
  const snapshot = await state(page);
  if (!snapshot.flow) throw new Error("flow snapshot missing");
  return snapshot.flow;
}

async function waitForFlow(page: Page, expected: FlowState, timeout = 8_000): Promise<void> {
  await expect.poll(async () => (await flow(page)).state, { timeout }).toBe(expected);
}

async function warp(page: Page, x: number, y: number): Promise<void> {
  await page.evaluate(
    ({ px, py }) => {
      const api = (
        window as unknown as { __NAA__?: { debugWarp?: (x: number, y: number) => void } }
      ).__NAA__;
      if (!api?.debugWarp) throw new Error("debugWarp debug helper missing");
      api.debugWarp(px, py);
    },
    { px: x, py: y },
  );
}

async function warpToExit(page: Page): Promise<void> {
  const snapshot = await state(page);
  await warp(page, snapshot.exit.x, snapshot.exit.y);
}

async function debugInput(page: Page, action: "left" | "right", down: boolean): Promise<void> {
  await page.evaluate(
    ({ action: name, down: pressed }) => {
      const api = (
        window as unknown as {
          __NAA__?: { debugInput?: (action: string, down: boolean) => void };
        }
      ).__NAA__;
      if (!api?.debugInput) throw new Error("debugInput debug helper missing");
      api.debugInput(name, pressed);
    },
    { action, down },
  );
}

test("plays the opening rooms through pause, death, completion, and the next room", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  await expect
    .poll(async () => (await state(page)).ready, { timeout: 10_000 })
    .toBe(true);

  await page.locator("canvas").click({ position: { x: 20, y: 20 } });
  await page.waitForTimeout(300);

  expect(await flow(page)).toMatchObject({
    state: "title",
    roomIndex: 0,
    roomId: "arrival-01-01",
    roomCount: 8,
  });

  await page.keyboard.press("Space");
  await waitForFlow(page, "intro");
  await page.keyboard.press("Space");
  await waitForFlow(page, "playing");

  await page.keyboard.press("Escape");
  await expect.poll(async () => (await flow(page)).paused, { timeout: 2_000 }).toBe(true);
  await expect.poll(async () => (await state(page)).paused, { timeout: 2_000 }).toBe(true);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await flow(page)).paused, { timeout: 2_000 }).toBe(false);

  const start = await state(page);
  await debugInput(page, "right", true);
  await page.waitForTimeout(300);
  await debugInput(page, "right", false);
  const moved = await state(page);
  expect(moved.player.x).toBeGreaterThan(start.player.x + 10);

  // Warp into the air above the opening pit; gravity supplies the death.
  const deathsBefore = moved.deaths;
  await warp(page, 150, 210);
  await expect
    .poll(async () => (await state(page)).deaths, { timeout: 8_000 })
    .toBeGreaterThan(deathsBefore);

  await expect
    .poll(async () => (await state(page)).controlEnabled, { timeout: 4_000 })
    .toBe(true);
  await waitForFlow(page, "playing");

  const respawned = await state(page);
  expect(respawned.player.x).toBe(respawned.spawn.x);
  expect(respawned.player.y).toBe(respawned.spawn.y);
  expect(respawned.meter).toBe(3);
  expect(respawned.layer).toBe("real");
  expect(respawned.traps[0]?.triggered).toBe(false);
  expect((await flow(page)).deathCause.length).toBeGreaterThan(0);

  await warpToExit(page);
  await waitForFlow(page, "complete");

  let snapshot = await flow(page);
  expect(snapshot.roomId).toBe("arrival-01-01");
  expect(snapshot.results).toHaveLength(1);
  expect(snapshot.grade).not.toBeNull();

  await page.keyboard.press("Space");
  await waitForFlow(page, "intro");
  snapshot = await flow(page);
  expect(snapshot.roomIndex).toBe(1);
  expect(snapshot.roomId).toBe("arrival-01-02");
  await page.keyboard.press("Space");
  await waitForFlow(page, "playing");
  expect((await state(page)).traps[0]?.id).toBe("photo-floor");

  expect(errors).toEqual([]);
});
