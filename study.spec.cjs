const { test, expect } = require("@playwright/test");
const base = process.env.ROOM_URL || "http://127.0.0.1:3000";
test.use({
  launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  reducedMotion: "reduce",
  viewport: { width: 1366, height: 900 },
  actionTimeout: 9000,
});
test.setTimeout(60000);
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const cards = (p) => p.locator("article");
test("Study library, keyboard answers and saved revision", async ({
  page: p,
}) => {
  const models = [];
  p.on("request", (req) => {
    if (/\.(glb|gltf)/.test(req.url())) models.push(req.url());
  });
  await p.goto(base + "/study");
  await expect(p.getByRole("status")).toHaveText("4 resources");
  await p.screenshot({ path: "test-results/study-desktop.png" });
  await p.getByLabel("Board", { exact: true }).selectOption("JEE");
  await expect(p.getByText("No matching resources")).toBeVisible();
  await btn(p, "Clear filters").click();
  await p.getByRole("searchbox").fill("staircase");
  await expect(cards(p)).toHaveCount(1);
  await btn(p, "Read").press("Enter");
  const dialog = p.getByRole("dialog");
  for (const [i, answer] of [
    "51 problems.",
    "192 lines.",
    "120 tiles.",
  ].entries()) {
    const text = dialog.getByText(answer, { exact: false });
    await expect(text).toBeHidden();
    await dialog.locator("summary").nth(i).press("Enter");
    await expect(text).toBeVisible();
  }
  await btn(dialog, "Mark revised").click();
  await btn(dialog, "Bookmark Three pattern problems").click();
  await p.keyboard.press("Escape");
  await expect(btn(p, "Read")).toBeFocused();
  await p.reload();
  await btn(p, "Saved").click();
  await expect(cards(p)).toHaveCount(1);
  await expect(btn(p, "✓ Revised")).toHaveAttribute("aria-pressed", "true");
  await btn(p, "Focus timer").click();
  await expect(p.getByLabel("Study notes")).toBeVisible();
  expect(models).toEqual([]);
});
test("Community catalog, previews, original posts and mobile layout", async ({
  page: p,
}) => {
  await p.goto(base + "/study");
  for (const width of [320, 390, 820, 1024]) {
    await p.setViewportSize({ width, height: 844 });
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await btn(p, "Daylight").click();
  await btn(p, "Community Resources").click();
  await p.getByRole("button", { name: /Academic filters/ }).click();
  await p.getByLabel("Resource type").selectOption("PDF");
  await p.getByRole("button", { name: /Hide filters/ }).click();
  await expect(cards(p)).toHaveCount(4);
  await p.screenshot({ path: "test-results/study-mobile.png" });
  await p.getByLabel("Sort resources").selectOption("Oldest first");
  await expect(cards(p).first()).toContainText("Cell structure");
  await p.getByRole("searchbox").fill("Integrals");
  await expect(cards(p)).toHaveCount(1);
  await btn(p, "Preview").click();
  const d = p.getByRole("dialog");
  await expect(d).toContainText("substitute");
  await btn(d, "Report").click();
  await expect(d).toContainText("Flagged locally");
  await d.getByRole("link").click();
  await expect(p.getByRole("dialog")).toContainText(
    "Integration practice for the weekend",
  );
  await p.keyboard.press("Escape");
  await p.getByRole("link", { name: "Study", exact: true }).click();
  await expect(p).toHaveURL(base + "/study");
});
test("Local upload validation, removal, preview and cancel", async ({
  page: p,
}) => {
  await p.goto(base + "/study");
  await btn(p, "Community Resources").click();
  await btn(p, "Upload resource").click();
  const d = p.getByRole("dialog"),
    file = d.locator("input[type=file]");
  await file.setInputFiles({
    name: "bad.html",
    mimeType: "text/html",
    buffer: Buffer.from("bad"),
  });
  await expect(d.getByRole("alert")).toBeVisible();
  const txt = {
    name: "math.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Review arithmetic progressions"),
  };
  await file.setInputFiles(txt);
  await btn(d, "Remove file").click();
  await expect(btn(d, "Remove file")).toHaveCount(0);
  for (const name of ["Title", "Description", "Subject", "Chapter"])
    await d.getByLabel(name, { exact: true }).fill("My " + name);
  for (const box of await d.getByRole("combobox").all())
    await box.selectOption({ index: 1 });
  await file.setInputFiles(txt);
  await btn(d, "Preview resource").click();
  await expect(d.getByRole("checkbox")).not.toBeChecked();
  await d.getByRole("checkbox").check();
  await btn(d, "Preview resource").click();
  await expect(d).toContainText("Review arithmetic progressions");
  await btn(d, "Edit details").click();
  await expect(d.getByLabel("Title")).toHaveValue("My Title");
  await btn(d, "Cancel").click();
  await expect(d).toHaveCount(0);
});
