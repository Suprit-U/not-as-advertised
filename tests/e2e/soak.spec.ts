import { expect, test, type Page } from "@playwright/test";

type FlowState = "title" | "intro" | "playing" | "dead" | "complete" | "review";

interface FlowSnapshot {
  state: FlowState;
  roomIndex: number;
  roomId: string;
  title: string;
  roomCount: number;
  results: Array<{ roomId: string }>;
  completedRooms: number;
}

interface State {
  ready: boolean;
  deaths: number;
  controlEnabled: boolean;
  exit: { x: number; y: number };
  flow?: FlowSnapshot;
}

interface RoomListing {
  id: string;
  title: string;
  par: number;
  trapIds: string[];
}

const EXPECTED = [
  { id: "arrival-01-01", title: "Welcome Amenities", par: 20 },
  { id: "arrival-01-02", title: "Poolside", par: 25 },
  { id: "pool-01-01", title: "Infinity Pool", par: 30 },
  { id: "pool-01-02", title: "Room with a View", par: 30 },
  { id: "buffet-01-01", title: "Complimentary Breakfast", par: 35 },
  { id: "spa-01-01", title: "The Fine Print", par: 30 },
  { id: "penthouse-01-01", title: "Do Not Disturb", par: 35 },
  { id: "roof-01-01", title: "The Renovation", par: 45 },
];

const SOAK_DEATHS = 100;
const DEATH_TO_CONTROL_BUDGET_MS = 400;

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

test("soaks 100 deaths and warps the full eight-room campaign", async ({ page }) => {
  test.setTimeout(120_000);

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
  await page.keyboard.press("Space");
  await waitForFlow(page, "intro");
  await page.keyboard.press("Space");
  await waitForFlow(page, "playing");

  expect(await flow(page)).toMatchObject({
    roomIndex: 0,
    roomId: "arrival-01-01",
    title: "Welcome Amenities",
  });

  const soak = await page.evaluate(async (deaths) => {
    const api = (
      window as unknown as {
        __NAA__?: {
          getState: () => { controlEnabled: boolean };
          debugKill?: (cause?: string) => void;
        };
      }
    ).__NAA__;
    if (!api?.debugKill) throw new Error("debugKill debug helper missing");

    const samples: number[] = [];
    for (let index = 0; index < deaths; index += 1) {
      if (!api.getState().controlEnabled) {
        throw new Error(`soak death ${index} started without control`);
      }
      const start = performance.now();
      api.debugKill("soak test");
      while (!api.getState().controlEnabled) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }
      samples.push(performance.now() - start);
    }

    return {
      samples,
      max: Math.max(...samples),
      average: samples.reduce((sum, sample) => sum + sample, 0) / samples.length,
    };
  }, SOAK_DEATHS);

  expect(soak.samples).toHaveLength(SOAK_DEATHS);
  expect(soak.max).toBeLessThanOrEqual(DEATH_TO_CONTROL_BUDGET_MS);
  expect(soak.average).toBeLessThanOrEqual(DEATH_TO_CONTROL_BUDGET_MS);

  await waitForFlow(page, "playing");
  expect((await state(page)).deaths).toBe(SOAK_DEATHS);

  const rooms = await page.evaluate(() => {
    const api = (
      window as unknown as { __NAA__?: { debugRooms?: () => RoomListing[] } }
    ).__NAA__;
    if (!api?.debugRooms) throw new Error("debugRooms debug helper missing");
    return api.debugRooms();
  });

  expect(rooms.map((room) => room.id)).toEqual(EXPECTED.map((room) => room.id));
  rooms.forEach((room, index) => {
    expect(room.title).toBe(EXPECTED[index]?.title);
    expect(room.par).toBe(EXPECTED[index]?.par);
    expect(room.trapIds.length).toBeGreaterThan(0);
  });

  for (let index = 0; index < EXPECTED.length; index += 1) {
    const room = EXPECTED[index];
    if (!room) continue;

    const current = await flow(page);
    expect(current.roomIndex).toBe(index);
    expect(current.roomId).toBe(room.id);
    expect(current.title).toBe(room.title);

    if (index > 0) {
      await page.keyboard.press("Space");
      await waitForFlow(page, "playing");
    }

    const world = await state(page);
    await warp(page, world.exit.x, world.exit.y);
    await waitForFlow(page, "complete");

    await page.keyboard.press("Space");
    await waitForFlow(page, index === EXPECTED.length - 1 ? "review" : "intro");
  }

  const review = await flow(page);
  expect(review.state).toBe("review");
  expect(review.results.map((result) => result.roomId)).toEqual(
    EXPECTED.map((room) => room.id),
  );
  expect(review.completedRooms).toBe(EXPECTED.length);
  expect(errors).toEqual([]);
});
