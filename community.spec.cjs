const { test, expect } = require("@playwright/test");
const base = process.env.ROOM_URL || "http://127.0.0.1:3000";
const button = (p, name) => p.getByRole("button", { name, exact: true });
test.use({
  launchOptions: {
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  },
  viewport: { width: 1366, height: 920 },
});
test.setTimeout(120000);
test.use({ actionTimeout: 8000 });
const shot = (page, name) =>
  page.screenshot({ path: "test-results/" + name + ".png" });
test("Direct Community visit, local actions, sorting, filters, keyboard and tools", async ({
  page,
}) => {
  const assets = [],
    errors = [];
  page.on("request", (r) => {
    if (/\.(glb|wasm|webp)|basis_transcoder/.test(r.url()))
      assets.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/community");
  await page.waitForTimeout(750);
  await shot(page, "community");
  const first = page.locator("article").first();
  await expect(first).toContainText("Projectile motion");
  await expect(page.locator("article").nth(1)).toContainText("enzyme activity");
  for (const name of ["Like", "Save"]) {
    const action = button(first, name);
    const before = Number(await action.innerText());
    await action.click();
    await expect(action).toHaveText(String(before + 1));
    await action.click();
    await expect(action).toHaveText(String(before));
  }
  await button(first, "Save").click();
  await button(page, "Saved posts").click();
  await expect(page.locator("article")).toHaveCount(1);
  await button(first, "Save").click();
  await expect(page.getByText("No saved posts here")).toBeVisible();
  await button(page, "Show all posts").click();
  await button(first, "Comments").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("horizontal and vertical");
  await page.getByLabel("Add a comment").fill("My private sample");
  await button(page, "Post comment").click();
  await expect(dialog).toContainText("My private sample");
  await shot(page, "detail");
  await page.keyboard.press("Escape");
  await expect(button(first, "Comments")).toBeFocused();
  await button(page, "Study Materials").click();
  await expect(first).toContainText("Integration practice.pdf");
  await button(first, "Preview attachment").click();
  await expect(dialog).toContainText("Integrate");
  await button(dialog, "Close").click();
  await button(page, "Doubts").click();
  await expect(first).toContainText("enzyme");
  await page.getByRole("searchbox").fill("unmatched query");
  await expect(page.getByText("No matching posts")).toBeVisible();
  await button(page, "Create post").click();
  await page
    .getByRole("combobox", { name: "Category" })
    .selectOption("Discussions");
  await shot(page, "composer");
  await page.getByLabel("Subject", { exact: true }).fill("Physics");
  await page.getByLabel("Title", { exact: true }).fill("Practice tonight");
  await page
    .getByLabel("Post", { exact: true })
    .fill("Compare these solutions");
  await button(page, "Add to feed").click();
  await expect(first).toContainText("Practice tonight");
  await page.reload();
  await expect(first).toContainText("Practice tonight");
  await page.getByRole("searchbox").fill("enzyme");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("searchbox").fill("");
  await expect(
    page.getByRole("link", { name: "Study", exact: true }),
  ).toHaveAttribute("href", "/study");
  for (const tool of ["Study circles"]) {
    await button(page, tool).click();
    await expect(
      dialog.getByRole("heading", { name: tool, exact: true }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(button(page, tool)).toBeFocused();
  }
  await button(page, "Daylight").click();
  await page.waitForTimeout(350);
  await shot(page, "daylight");
  expect(assets).toEqual([]);
  expect(errors).toEqual([]);
  await page.evaluate(() => localStorage.setItem("after-hours:still", "true"));
  await page.getByRole("link", { name: "Study room" }).click();
  await expect(button(page, "Night mode")).toBeVisible();
  await button(page, "Community").click();
  await expect(page).toHaveURL(base + "/community");
  await expect(first).toContainText("Practice tonight");
});
test("Responsive feed and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base + "/community");
  for (const width of [1440, 1060, 985, 820, 768, 568, 430, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    await expect(button(page, "Community")).toBeInViewport();
    if (width === 390) await shot(page, "mobile");
  }
  await button(page, "Community options").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await button(page.getByRole("dialog"), "Momentum").click();
  await expect(page.locator("article")).toHaveCount(1);
  await button(page, "Create post").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Growth" }).click();
  await expect(page.getByText("0 of 5 earned")).toBeVisible();
});
test("Community note opens route from the live 3D room", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base);
  await expect(page.locator("main")).toHaveAttribute("data-room", "live", {
    timeout: 90000,
  });
  await button(page, "Object labels").click();
  const pin = button(
    page.getByRole("group", { name: "Room objects" }),
    "Community",
  );
  await expect(pin).toBeVisible();
  const box = await pin.boundingBox();
  await button(page, "Object labels").click();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(base + "/community", { timeout: 12000 });
});

test("Community keeps search shortcut, pagination and links to both tools", async ({
  page,
}) => {
  await page.goto(base + "/community");
  await expect(page.locator("article")).toHaveCount(10);
  await button(page, "Next").click();
  await expect(page).toHaveURL(base + "/community?page=2");
  await page.keyboard.press("/");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("enzyme activity");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page).toHaveURL(base + "/community");
  await page.getByRole("link", { name: "Planner", exact: true }).click();
  await expect(page).toHaveURL(base + "/planner");
  await page.getByRole("link", { name: "Growth", exact: true }).click();
  await expect(page).toHaveURL(base + "/growth");
  await page.getByRole("link", { name: "Community", exact: true }).click();
  await expect(button(page, "Create post")).toBeVisible();
});
