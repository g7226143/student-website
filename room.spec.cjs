const { test, expect } = require("@playwright/test");
const { existsSync } = require("node:fs");
const url = process.env.ROOM_URL || "http://127.0.0.1:3000";
const executablePath =
  process.env.CHROMIUM_PATH ||
  (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined);
test.use({
  launchOptions: { executablePath, args: ["--enable-unsafe-swiftshader"] },
  viewport: { width: 1280, height: 800 },
  reducedMotion: "reduce",
});
test.setTimeout(180000);

const button = (page, name) => page.getByRole("button", { name, exact: true });
const heading = (page, name) =>
  page
    .getByRole("dialog")
    .getByRole("heading", { name, exact: true, level: 2 });
async function still(page) {
  await page.addInitScript(() =>
    localStorage.setItem("after-hours:still", "true"),
  );
  await page.goto(url);
  await expect(page.locator("main")).toHaveAttribute("data-room", "still");
}

test("Keyboard, focus return, no WebGL, lighting and all shortcuts", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === "webgl2" ? null : get.call(this, kind, ...args);
    };
  });
  const models = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".glb")) models.push(r.url());
  });
  await page.goto(url);
  await expect(page.locator("main")).toHaveAttribute("data-room", "failed");
  await button(page, "Daylight").click();
  await expect(button(page, "Night mode")).toBeVisible();
  await button(page, "Study").press("Enter");
  await expect(page).toHaveURL(url + "/study");
  await button(page, "Focus timer").press("Enter");
  await expect(heading(page, "Study")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button(page, "Focus timer")).toBeFocused();
  await page.getByRole("link", { name: "Study room" }).click();
  await button(page, "Room settings").click();
  await button(page, "View achievements").click();
  await expect(heading(page, "Achievements")).toBeVisible();
  expect(models).toEqual([]);
  await page.keyboard.press("Escape");
  await button(page, "Growth").click();
  await expect(page).toHaveURL(url + "/growth");
});

test("Timer, note, sample progress and group preview persist locally", async ({
  page,
}) => {
  await still(page);
  await button(page, "Try a sample plan").click();
  await page.getByRole("button", { name: /Start 25 minutes/ }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  await button(page, "Pause timer").click();
  await page.getByLabel("Study notes").fill("Check the Newton example");
  await page.reload();
  await page.getByRole("button", { name: /Study timer ·/ }).click();
  await expect(page.getByLabel("Study notes")).toHaveValue(
    "Check the Newton example",
  );
  await button(page, "Resume timer").click();
  await button(page, "Preview completion").click();
  await button(page, "See your growth").click();
  await expect(page.getByText("0 of 5 earned")).toBeVisible();
  await expect(page.getByText("Focus minutes", { exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Community" }).click();
  await expect(page).toHaveURL(url + "/community");
  await button(page, "Study circles").click();
  await button(page, "Join Physics lab preview").click();
  await expect(button(page, "Leave Physics lab preview")).toBeVisible();
});

test("Custom task and ordinary timer finish without preview credit", async ({
  page,
}) => {
  await page.clock.install();
  await still(page);
  await button(page, "Planner").click();
  await button(page, "Add task").click();
  await page.getByLabel("Task title").fill("Read Act II");
  await page.getByLabel("Estimated minutes").fill("5");
  await button(page, "Save task").click();
  await page
    .getByRole("button", { name: /Start 5 minutes · Read Act II/ })
    .click();
  await page.clock.fastForward(302000);
  await button(page, "See your growth").click();
  await expect(
    page.getByText("Focus minutes", { exact: true }).locator(".."),
  ).toHaveText(/5\s*Focus minutes/);
  await expect(page.getByText("1 of 5 earned")).toBeVisible();
});

test("Short and narrow screens keep all study shortcuts and dialog controls reachable", async ({
  page,
}) => {
  await still(page);
  for (const [width, height] of [
    [320, 256],
    [320, 568],
    [390, 844],
    [430, 932],
    [568, 320],
    [844, 390],
    [768, 1024],
    [1000, 625],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    for (const name of ["Planner", "Study", "Growth", "Community"]) {
      await expect(button(page, name)).toBeInViewport({ ratio: 0.98 });
    }
    await button(page, "Planner").click();
    await button(page, "Add task").click();
    await expect(page.getByLabel("Task title")).toBeEditable();
    await button(page, "Close").click();
    await expect(button(page, "Add task")).toBeFocused();
    await page.getByRole("link", { name: "Study room" }).click();
    await expect(page.locator("main")).toHaveAttribute("data-room", "still");
  }
});

test("Loss of an essential model keeps the planner accessible", async ({
  page,
}) => {
  await page.route("**/student.glb", (route) => route.abort());
  await page.goto(url);
  await expect(page.locator("main")).toHaveAttribute("data-room", "failed", {
    timeout: 100000,
  });
  await button(page, "Planner").click();
  await expect(page).toHaveURL(url + "/planner");
  await expect(button(page, "Add task")).toBeEnabled();
});

test.describe("Live WebGL", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  test("Mobile room preserves object actions without the optional chair", async ({
    page,
  }) => {
    test.setTimeout(480000);
    const errors = [],
      assets = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (r.url().endsWith(".glb")) assets.push(r.url());
    });
    await page.route("**/office-chair.glb", (route) => route.abort());
    await page.goto(url);
    await expect(page.locator("main")).toHaveAttribute("data-room", "live", {
      timeout: 240000,
    });
    expect(assets.filter((x) => x.endsWith("/student.glb"))).toHaveLength(1);
    expect(assets.some((x) => x.endsWith("/lite/student.glb"))).toBe(true);
    async function check(x, y, name) {
      await page.touchscreen.tap(x, y);
      await expect(heading(page, name)).toBeVisible({ timeout: 30000 });
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }

    await check(182, 477, "Achievements");
    await check(279, 545, "Study");
    await button(page, "Shelf").click();
    await expect(button(page, "Shelf")).toHaveAttribute("aria-pressed", "true");
    await page.waitForFunction(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(true)),
          ),
        ),
    );

    await check(175, 517, "Study");
    await button(page, "Desk").click();
    await page.waitForFunction(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(true)),
          ),
        ),
    );
    await page.touchscreen.tap(336, 432);
    await expect(button(page, "Night mode")).toBeVisible({ timeout: 30000 });
    await page.touchscreen.tap(261, 313);
    await expect(page).toHaveURL(url + "/planner", { timeout: 30000 });
    expect(errors).toEqual([]);
    await page.getByRole("link", { name: "Study room" }).click();
    await expect(page.locator("main")).toHaveAttribute("data-room", "live", {
      timeout: 90000,
    });
    await button(page, "Shelf").click();
    await page.waitForFunction(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(true)),
          ),
        ),
    );
    await page.touchscreen.tap(211, 337);
    await expect(page).toHaveURL(url + "/growth", { timeout: 15000 });
  });
});
