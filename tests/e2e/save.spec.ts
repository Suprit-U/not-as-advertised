import { expect, test, type Page } from "@playwright/test";

interface FlowSnapshot {
  state: string;
  roomIndex: number;
  roomId: string;
  hasProgress: boolean;
  bestRuns: Record<string, { grade: string }>;
}

interface State {
  ready: boolean;
  exit: { x: number; y: number };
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

test("continues the campaign after a reload", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  await expect.poll(async () => (await state(page)).ready, { timeout: 10_000 }).toBe(true);
  await page.locator("canvas").click({ position: { x: 20, y: 20 } });
  await page.waitForTimeout(300);

  await page.keyboard.press("Space");
  await waitForFlow(page, "intro");
  await page.keyboard.press("Space");
  await waitForFlow(page, "playing");

  const exit = (await state(page)).exit;
  await warp(page, exit.x, exit.y);
  await waitForFlow(page, "complete");

  const stored = await page.evaluate(() => localStorage.getItem("naa.save.v1"));
  expect(stored).not.toBeNull();
  expect(JSON.parse(stored ?? "{}")).toMatchObject({
    version: 1,
    lastRoomId: "arrival-01-02",
    bestRuns: {
      "arrival-01-01": { grade: "Perfect Stay", deaths: 0 },
    },
  });

  await page.reload();
  await expect(page.locator("canvas")).toBeVisible();
  await expect.poll(async () => (await state(page)).ready, { timeout: 10_000 }).toBe(true);

  const title = await flow(page);
  expect(title.state).toBe("title");
  expect(title.hasProgress).toBe(true);
  expect(title.bestRuns["arrival-01-01"]?.grade).toBe("Perfect Stay");

  await page.locator("canvas").click({ position: { x: 20, y: 20 } });
  await page.waitForTimeout(300);
  await page.keyboard.press("Enter");
  await waitForFlow(page, "intro");

  const continued = await flow(page);
  expect(continued.roomIndex).toBe(1);
  expect(continued.roomId).toBe("arrival-01-02");
  expect(errors).toEqual([]);
});
