import { expect, test, type Page } from "@playwright/test";

type FlowState =
  | "title"
  | "intro"
  | "playing"
  | "dead"
  | "complete"
  | "review"
  | "settings"
  | "credits";

type MenuScreen = "title" | "pause" | "settings" | "credits";

interface Settings {
  master: number;
  music: number;
  sfx: number;
  shake: number;
  reducedMotion: boolean;
  colourblind: boolean;
  brochureMode: "hold" | "toggle";
}

interface FlowSnapshot {
  state: FlowState;
  paused: boolean;
  menu: MenuScreen | null;
  menuIndex: number;
  settings: Settings;
  roomIndex: number;
  roomCount: number;
  results: unknown[];
}

interface State {
  ready: boolean;
  paused: boolean;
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

async function press(page: Page, key: string): Promise<void> {
  await page.keyboard.press(key);
  await page.waitForTimeout(80);
}

test("navigates menus, restarts, shows credits, and persists settings", async ({ page }) => {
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

  expect(await flow(page)).toMatchObject({
    state: "title",
    menu: "title",
    menuIndex: 0,
  });

  // Title -> Settings.
  await press(page, "ArrowDown");
  await expect.poll(async () => (await flow(page)).menuIndex).toBe(1);
  await press(page, "Enter");
  await waitForFlow(page, "settings");
  expect((await flow(page)).menu).toBe("settings");

  // Adjust master volume and toggle reduced motion.
  const masterBefore = (await flow(page)).settings.master;
  await press(page, "ArrowRight");
  await press(page, "ArrowRight");
  const masterAfter = Math.min(100, masterBefore + 10);
  await expect.poll(async () => (await flow(page)).settings.master).toBe(masterAfter);

  for (let index = 0; index < 4; index += 1) await press(page, "ArrowDown");
  await expect.poll(async () => (await flow(page)).menuIndex).toBe(4);
  await press(page, "Enter");
  await expect.poll(async () => (await flow(page)).settings.reducedMotion).toBe(true);

  // Settings -> Title, then start.
  await press(page, "Escape");
  await waitForFlow(page, "title");
  expect((await flow(page)).menuIndex).toBe(1);

  await press(page, "ArrowUp");
  await press(page, "Enter");
  await waitForFlow(page, "intro");
  await press(page, "Space");
  await waitForFlow(page, "playing");

  // Pause -> Settings -> back to pause.
  await press(page, "Escape");
  await expect.poll(async () => (await flow(page)).paused).toBe(true);
  expect((await flow(page)).menu).toBe("pause");

  await press(page, "ArrowDown");
  await press(page, "ArrowDown");
  await press(page, "Enter");
  await waitForFlow(page, "settings");
  await press(page, "Escape");
  await expect.poll(async () => (await flow(page)).state).toBe("playing");
  await expect.poll(async () => (await flow(page)).paused).toBe(true);
  expect((await flow(page)).menuIndex).toBe(2);

  // Resume, then restart the room from pause.
  await press(page, "ArrowUp");
  await press(page, "ArrowUp");
  await press(page, "Enter");
  await expect.poll(async () => (await flow(page)).paused).toBe(false);

  await press(page, "Escape");
  await press(page, "ArrowDown");
  await press(page, "Enter");
  await waitForFlow(page, "intro");
  expect((await flow(page)).roomIndex).toBe(0);
  await press(page, "Space");
  await waitForFlow(page, "playing");

  // Credits from pause, back to pause, then quit to title.
  await press(page, "Escape");
  for (let index = 0; index < 3; index += 1) await press(page, "ArrowDown");
  await press(page, "Enter");
  await waitForFlow(page, "credits");
  await press(page, "Escape");
  await expect.poll(async () => (await flow(page)).state).toBe("playing");
  await expect.poll(async () => (await flow(page)).paused).toBe(true);

  await press(page, "ArrowDown");
  await press(page, "Enter");
  await waitForFlow(page, "title");

  const beforeReload = await flow(page);
  expect(beforeReload.settings.master).toBe(masterAfter);
  expect(beforeReload.settings.reducedMotion).toBe(true);
  expect(beforeReload.results).toHaveLength(0);

  // Reload and confirm settings survived.
  await page.reload();
  await expect(page.locator("canvas")).toBeVisible();
  await expect.poll(async () => (await state(page)).ready, { timeout: 10_000 }).toBe(true);

  const afterReload = await flow(page);
  expect(afterReload.state).toBe("title");
  expect(afterReload.settings.master).toBe(masterAfter);
  expect(afterReload.settings.reducedMotion).toBe(true);

  const stored = await page.evaluate(() => localStorage.getItem("naa.settings.v1"));
  expect(stored).not.toBeNull();
  expect(JSON.parse(stored ?? "{}")).toMatchObject({
    master: masterAfter,
    reducedMotion: true,
  });
  expect(errors).toEqual([]);
});
