const { test, expect } = require("@playwright/test");
test.use({
  channel: "chrome",
  launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  viewport: { width: 1000, height: 625 },
  hasTouch: true,
});
test("explore the 3D study room", async ({ page }) => {
  test.setTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.ROOM_URL || "http://127.0.0.1:3100");
  const skip = page.getByText(/Skip intro/);
  await expect(page.locator("canvas")).toBeVisible({ timeout: 30000 });
  await expect(page.locator(".loading")).toBeHidden({ timeout: 60000 });
  await expect(skip).toBeHidden({ timeout: 45000 });
  await page.waitForTimeout(1500);
  const shot = (name) => page.screenshot({ path: "qa" + name + ".png" });
  await shot("desktop");
  if (process.env.VISUAL) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(1350);
    await shot("portrait");
    return;
  }
  const back = async (text) => {
    await expect(page.getByRole("heading")).toHaveText(text, {
      timeout: 10000,
    });
    if (text === "Achievements" && page.viewportSize().width === 1000)
      await shot("achievements");
    await page.getByText("Back to room").click();
    await expect(page.locator("dialog")).toHaveCount(0);
  };
  for (const [x, y, name] of [
    [455, 393, "Achievements"],
    [686, 312, "Daylight"],
    [686, 312, "Night mode"],
    [791, 514, "Study resources"],
    [880, 154, "Progress"],
    [805, 268, "Study resources"],
    [588, 144, "Study planner"],
  ]) {
    await page.mouse.move(500, 313);
    await page.waitForTimeout(850);
    await page.mouse.move(x, y);
    await expect(page.locator("output")).toHaveText(name);
    await page.mouse.click(x, y);
    if (name === "Daylight" || name === "Night mode") {
      await expect(page.locator("main")).toHaveClass(
        name === "Daylight" ? "day" : "",
      );
      await page.mouse.move(85, 130);
      await page.waitForTimeout(2100);
      if (name === "Daylight") await shot("daylight");
    } else await back(name);
    if (name === "Achievements") await page.waitForTimeout(2200);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1300);
  await shot("portrait");
  await page.touchscreen.tap(183, 485);
  await back("Achievements");
  await page.waitForTimeout(2000);
  await page.touchscreen.tap(341, 426);
  await expect(page.locator("main")).toHaveClass("day");
  const session = await page.context().newCDPSession(page);
  for (const [type, x] of [
    ["touchStart", 320],
    ["touchMove", 220],
    ["touchMove", 140],
    ["touchEnd", 0],
  ]) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x ? [{ x, y: 570 }] : [],
    });
  }
  await page.waitForTimeout(1400);
  await shot("drag");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".loading")).toBeHidden({ timeout: 60000 });
  await expect(skip).toBeHidden();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading")).toHaveText("Achievements");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

