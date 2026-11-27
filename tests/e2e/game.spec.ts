import { expect, test } from "@playwright/test";

interface State {
  ready: boolean;
  paused: boolean;
  player: { x: number; y: number; grounded: boolean };
  lifeState: "alive" | "dying" | "respawning";
  deaths: number;
  controlEnabled: boolean;
  spawn: { x: number; y: number };
}

async function state(page: import("@playwright/test").Page): Promise<State> {
  return page.evaluate(() => {
    const api = (window as unknown as { __NAA__?: { getState: () => State } }).__NAA__;
    if (!api) throw new Error("__NAA__ debug API missing");
    return api.getState();
  });
}

test("boots, moves, jumps, dies on spikes, and respawns", async ({ page }) => {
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
  expect(errors).toEqual([]);
});
