import { expect, test } from "@playwright/test";

interface State {
  ready: boolean;
  paused: boolean;
  player: { x: number; y: number; grounded: boolean };
  lifeState: "alive" | "dying" | "respawning";
  deaths: number;
  controlEnabled: boolean;
  spawn: { x: number; y: number };
  layer: "real" | "print";
  brochureState: "down" | "raising" | "up" | "lowering";
  meter: number;
  meterLocked: boolean;
  denied: boolean;
  traps: Array<{ id: string; triggered: boolean; done: boolean }>;
}

async function state(page: import("@playwright/test").Page): Promise<State> {
  return page.evaluate(() => {
    const api = (window as unknown as { __NAA__?: { getState: () => State } }).__NAA__;
    if (!api) throw new Error("__NAA__ debug API missing");
    return api.getState();
  });
}

test("boots, moves, jumps, toggles the brochure, crosses a print bridge, dies, and respawns", async ({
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
  const start = await state(page);
  expect(start.player.x).toBe(start.spawn.x);
  expect(start.layer).toBe("real");
  expect(start.meter).toBe(3);

  await page.keyboard.down("KeyD");
  await page.waitForTimeout(400);
  await page.keyboard.up("KeyD");
  const moved = await state(page);
  expect(moved.player.x).toBeGreaterThan(start.player.x + 10);

  const beforeJump = await state(page);
  await page.keyboard.press("Space");
  await page.waitForTimeout(120);
  const jumped = await state(page);
  expect(jumped.player.y).toBeLessThan(beforeJump.player.y - 5);

  await page.keyboard.press("KeyX");
  await expect
    .poll(async () => (await state(page)).layer, { timeout: 2_000 })
    .toBe("print");
  await expect
    .poll(async () => (await state(page)).meter, { timeout: 2_000 })
    .toBeLessThan(3);

  await page.keyboard.down("KeyD");
  await expect
    .poll(async () => (await state(page)).player.x, { timeout: 5_000 })
    .toBeGreaterThan(180);
  await page.keyboard.up("KeyD");

  await page.keyboard.press("KeyX");
  await expect
    .poll(async () => (await state(page)).layer, { timeout: 2_000 })
    .toBe("real");

  await page.keyboard.down("KeyD");
  await expect
    .poll(async () => (await state(page)).deaths, { timeout: 8_000 })
    .toBeGreaterThan(0);
  await page.keyboard.up("KeyD");

  const dead = await state(page);
  expect(dead.lifeState).not.toBe("alive");

  await expect
    .poll(async () => (await state(page)).controlEnabled, { timeout: 3_000 })
    .toBe(true);

  const respawned = await state(page);
  expect(respawned.player.x).toBe(respawned.spawn.x);
  expect(respawned.player.y).toBe(respawned.spawn.y);
  expect(respawned.meter).toBe(3);
  expect(respawned.layer).toBe("real");
  expect(errors).toEqual([]);
});

test("loads a trap room, triggers the photo floor, and resets it on death", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/?level=arrival-01-01");
  await expect(page.locator("canvas")).toBeVisible();
  await expect
    .poll(async () => (await state(page)).ready, { timeout: 10_000 })
    .toBe(true);

  await page.locator("canvas").click({ position: { x: 20, y: 20 } });
  const start = await state(page);
  expect(start.traps.map((trap) => trap.id)).toEqual(["photo-floor"]);
  expect(start.traps[0]?.triggered).toBe(false);

  await page.keyboard.press("KeyX");
  await expect
    .poll(async () => (await state(page)).layer, { timeout: 2_000 })
    .toBe("print");

  await page.keyboard.down("KeyD");
  await expect
    .poll(async () => (await state(page)).player.x, { timeout: 4_000 })
    .toBeGreaterThan(128);
  await page.keyboard.up("KeyD");

  await expect
    .poll(async () => (await state(page)).traps[0]?.triggered, { timeout: 2_000 })
    .toBe(true);

  await expect
    .poll(async () => (await state(page)).deaths, { timeout: 4_000 })
    .toBeGreaterThan(0);

  await expect
    .poll(async () => (await state(page)).controlEnabled, { timeout: 3_000 })
    .toBe(true);

  const respawned = await state(page);
  expect(respawned.player.x).toBe(respawned.spawn.x);
  expect(respawned.player.y).toBe(respawned.spawn.y);
  expect(respawned.layer).toBe("real");
  expect(respawned.meter).toBe(3);
  expect(respawned.traps[0]?.triggered).toBe(false);
  expect(errors).toEqual([]);
});
