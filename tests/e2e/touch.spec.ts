import { expect, test, type Page } from "@playwright/test";

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

interface TouchState {
  ready: boolean;
  controlEnabled: boolean;
  player: { x: number; y: number };
  flow?: { state: string };
}

async function state(page: Page): Promise<TouchState> {
  return page.evaluate(() => {
    const api = (window as unknown as { __NAA__?: { getState: () => TouchState } }).__NAA__;
    if (!api) throw new Error("__NAA__ debug API missing");
    return api.getState();
  });
}

test("touch overlay renders and the right button moves the player", async ({ page }) => {
  await page.goto("/");

  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  await expect.poll(async () => (await state(page)).ready, { timeout: 10_000 }).toBe(true);

  for (const action of ["left", "right", "jump", "brochure"]) {
    await expect(page.locator(`.touch-btn[data-action="${action}"]`)).toBeVisible();
  }

  // Touch devices still need a real gesture before Phaser/WebAudio unlock.
  // Top-left avoids the title menu hit targets at the centre of the canvas.
  await page.touchscreen.tap(20, 20);
  await page.waitForTimeout(200);
  await page.keyboard.press("Space");
  await page.waitForTimeout(200);
  await page.keyboard.press("Space");
  await expect
    .poll(async () => (await state(page)).flow?.state, { timeout: 8_000 })
    .toBe("playing");

  const start = await state(page);
  const right = page.locator('.touch-btn[data-action="right"]');
  const box = await right.boundingBox();
  if (!box) throw new Error("right touch button has no box");
  const client = await page.context().newCDPSession(page);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await page.waitForTimeout(400);
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });

  await expect
    .poll(async () => (await state(page)).player.x, { timeout: 4_000 })
    .toBeGreaterThan(start.player.x + 10);
});
