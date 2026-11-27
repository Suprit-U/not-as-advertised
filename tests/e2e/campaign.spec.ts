import { expect, test, type Page } from "@playwright/test";

interface RoomListing {
  id: string;
  title: string;
  par: number;
  trapIds: string[];
}

interface FlowSnapshot {
  state: string;
  roomIndex: number;
  roomId: string;
  title: string;
  roomCount: number;
  titleTicks: number;
  results: Array<{ roomId: string }>;
  completedRooms: number;
}

interface State {
  ready: boolean;
  meter: number;
  layer: "real" | "print";
  traps: Array<{ id: string }>;
  reprintTicks: number;
  flow?: FlowSnapshot;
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

async function waitForFlow(page: Page, expected: string, timeout = 8_000): Promise<void> {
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

test("warps through all eight MVP rooms and reaches the final review", async ({ page }) => {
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

  await page.locator("canvas").click({ position: { x: 20, y: 20 } });
  await page.waitForTimeout(300);
  await page.keyboard.press("Space");
  await waitForFlow(page, "intro");

  for (let index = 0; index < EXPECTED.length; index += 1) {
    const room = EXPECTED[index];
    if (!room) continue;

    const intro = await flow(page);
    expect(intro.roomIndex).toBe(index);
    expect(intro.roomId).toBe(room.id);
    expect(intro.title).toBe(room.title);
    expect(intro.roomCount).toBe(EXPECTED.length);

    await page.keyboard.press("Space");
    await waitForFlow(page, "playing");

    const playing = await flow(page);
    expect(playing.title).toBe(room.title);
    expect(playing.titleTicks).toBeGreaterThan(0);
    const world = await state(page);
    expect(world.meter).toBe(3);
    expect(world.traps.length).toBeGreaterThan(0);

    if (room.id === "roof-01-01") {
      await warp(page, 160, 140);
      await expect
        .poll(async () => (await state(page)).reprintTicks, { timeout: 4_000 })
        .toBeGreaterThan(0);
      await expect
        .poll(async () => (await state(page)).layer, { timeout: 4_000 })
        .toBe("real");
    }

    const exit = await page.evaluate(() => {
      const api = (
        window as unknown as {
          __NAA__?: { getState: () => { exit: { x: number; y: number } } };
        }
      ).__NAA__;
      if (!api) throw new Error("__NAA__ debug API missing");
      return api.getState().exit;
    });
    await warp(page, exit.x, exit.y);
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
