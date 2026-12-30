const { test, expect } = require("@playwright/test");
const base = process.env.ROOM_URL || "http://127.0.0.1:3000";
test.use({
  launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  timezoneId: "Asia/Kolkata",
  reducedMotion: "reduce",
  actionTimeout: 5000,
  viewport: { width: 1366, height: 900 },
});
test.setTimeout(90000);
const button = (p, name) => p.getByRole("button", { name, exact: true });
const field = (p, name) => p.getByLabel(name, { exact: true });
const shot = (page, name) =>
  page.screenshot({ path: "test-results/planner-" + name + ".png" });
test("Create, adjust, schedule and complete goals across local midnight", async ({
  page,
}) => {
  const errors = [],
    models = [];
  page.on("request", (r) => {
    if (/\.(glb|gltf|wasm|ktx2|webp)|basis_transcoder/.test(r.url()))
      models.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install({ time: new Date("2027-03-01T09:00:00+05:30") });
  await page.goto(base + "/planner");
  const click = (n) => button(page, n).click();
  const fill = (n, v) => field(page, n).fill(v);
  await expect(button(page, "Add task")).toBeVisible();
  await shot(page, "today");
  // Leave space for four simultaneous plans in this deadline test.
  await click("Daily budget · 120 min");
  await fill("Shared minutes per day", "300");
  await click("Save budget");
  await click("Custom plans");
  await expect(page.getByText("What would you like to learn?")).toBeVisible();
  for (const [i, end] of [
    "2027-03-01",
    "2027-03-07",
    "2027-05-01",
    "2028-02-29",
  ].entries()) {
    await click("New plan");
    await fill("Goal name", "Goal " + i);
    await fill("Subject or exam", "Mechanics");
    await fill("Deadline", end);
    await fill("Topic 1", "Forces " + i);
    if (!i) {
      await fill("Deadline time (optional)", "12:00");
      await fill("Minutes", "120");
      await expect(button(page, "Save plan")).toBeDisabled();
      await fill("Minutes", "30");
    } else {
      await fill("Minutes", "90");
      await click("Add topic");
      await fill("Topic 2", "Torque " + i);
      await button(page, "↑ Up").last().click();
      await expect(field(page, "Topic 1")).toHaveValue("Torque " + i);
      await field(page, "Fixed date").first().fill("2027-03-02");
      await click("Sun");
    }
    await click("Save plan");
    await expect(page.locator("article")).toHaveCount(i + 1);
    await button(page, "Edit plan").first().click();
    await fill("Goal name", "Updated " + i);
    await fill("Minutes per day", "50");
    await click("Save plan");
    await expect(page.locator("article").first()).toContainText("Updated " + i);
  }
  await shot(page, "plans");
  const stored = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("after-hours:plans:v1")),
    );
  const plans = await stored();
  for (const plan of plans) {
    const totals = {};
    for (const step of plan.steps) {
      expect(step.date >= plan.start && step.date <= plan.end).toBeTruthy();
      totals[step.date] = (totals[step.date] || 0) + step.minutes;
      expect(totals[step.date]).toBeLessThanOrEqual(50);
    }
    if (plan.topics.length > 1) {
      expect(
        plan.steps.filter((s) => s.topic === plan.topics[0].id)[0].date,
      ).toBe("2027-03-02");
      expect(plan.steps.reduce((a, b) => a + b.minutes, 0)).toBe(115);
    }
  }
  await button(page, "Today").first().click();
  const task = page.getByRole("checkbox", { name: /Forces 0/ });
  await expect(task).toHaveCount(1);
  await task.check();
  await click("Custom plans");
  const short = page.locator("article").last();
  await expect(short).toContainText("Completed");
  await expect(short).toContainText("100%");
  await short.locator("summary").click();
  await short.getByRole("checkbox").uncheck();
  await expect(short).toContainText(/2h 59m|3h 0m/);
  await page.clock.fastForward(3600000);
  await page.reload();
  await click("Custom plans");
  await expect(short).toContainText(/1h 59m|2h 0m/);
  await page.clock.fastForward(7200000);
  await expect(short).toContainText("Overdue");
  await button(page, "Today").first().click();
  await expect(task).not.toBeChecked();
  await task.check();
  await page.clock.fastForward(13 * 3600000);
  await expect(
    page.getByRole("heading", { name: "Tuesday, March 2, 2027" }),
  ).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Torque 1/ })).toHaveCount(1);
  await click("Custom plans");
  await expect(short).toContainText("Completed");
  expect(models).toEqual([]);
  expect(errors).toEqual([]);
});
test("Dates, daily edits, keyboard, navigation, mobile layout and light", async ({
  page,
}) => {
  await page.goto(base + "/community");
  await page.getByRole("link", { name: "Planner" }).click();
  await expect(page).toHaveURL(base + "/planner");
  const click = (n) => button(page, n).click();
  await field(page, "View date").fill("2035-04-20");
  await expect(page.getByText("A clear day")).toBeVisible();
  await click("Add task");
  await field(page, "Task title").fill("Circuits");
  await field(page, "Subject").fill("Physics");
  await field(page, "Time").fill("11:30");
  await page.getByRole("combobox", { name: "Priority" }).selectOption("High");
  await click("Save task");
  await expect(page.getByText("High")).toBeVisible();
  await click("Edit Circuits");
  await field(page, "Task title").fill("Current");
  await click("Save task");
  const checkbox = page.getByRole("checkbox", { name: /Current/ });
  await checkbox.focus();
  await page.keyboard.press("Space");
  await expect(checkbox).toBeChecked();
  await page.reload();
  await field(page, "View date").fill("2035-04-20");
  await expect(checkbox).toBeChecked();
  await click("Edit Current");
  page.once("dialog", (d) => d.accept());
  await click("Delete task");
  await expect(page.getByText("A clear day")).toBeVisible();
  await button(page, "Today").first().click();
  await click("Daylight");
  await shot(page, "daylight");
  for (const width of [1440, 1000, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.locator("main button small").first()).toBeVisible();
    expect(
      await page
        .locator("main button small")
        .evaluateAll((labels) =>
          labels.every((el) => el.getBoundingClientRect().height < 24),
        ),
    ).toBe(true);
    if (width === 390) await shot(page, "mobile");
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    await expect(button(page, "Planner")).toBeInViewport();
  }
  await click("Custom plans");
  await click("New plan");
  await shot(page, "editor");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(button(page, "New plan")).toBeFocused();
  await page.getByRole("link", { name: "Community" }).click();
  await expect(button(page, "Night mode")).toBeVisible();
  await expect(page.locator("article")).toHaveCount(10);
});
test("Year of weekday blocks stays compact and preserves completed work after edits", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-03-01T09:00:00+05:30") });
  await page.goto(base + "/planner");
  const click = (n) => button(page, n).click();
  const fill = (name, v) => field(page, name).fill(v);
  await click("Custom plans");
  await click("New plan");
  await fill("Goal name", "Physics practice");
  await fill("Subject or exam", "JEE");
  await fill("Deadline", "2028-02-29");
  await fill("Topic 1", "Problems");
  await fill("Minutes", "12000");
  await click("Sat");
  await click("Sun");
  await click("Save plan");
  await page.locator("summary").click();
  const blocks = page.locator("article input[type=checkbox]");
  await expect(blocks).toHaveCount(8);
  await blocks.first().check();
  await expect(page.locator("article")).toContainText("199h left");
  await click("Edit plan");
  await fill("Minutes per day", "55");
  await click("Save plan");
  await expect(blocks.first()).toBeChecked();
  await click("Next");
  await expect(blocks).toHaveCount(8);
  const steps = await page.evaluate(
    () => JSON.parse(localStorage.getItem("after-hours:plans:v1"))[0].steps,
  );
  expect(steps.length).toBeGreaterThan(200);
  expect(
    steps.every((s) => ![0, 6].includes(new Date(s.date).getUTCDay())),
  ).toBeTruthy();
  expect(steps.reduce((sum, s) => sum + s.minutes, 0)).toBe(12000);
  await click("Today");
  await expect(page.getByRole("checkbox", { name: /Problems/ })).toHaveCount(1);
});
test("Shared minutes reserve work once, protect completed blocks and flag reduced budgets", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-03-01T09:00:00+05:30") });
  await page.goto(base + "/planner");
  const click = (name) => button(page, name).click();
  const fill = (name, value) => field(page, name).fill(value);
  const date = "2027-03-04",
    tomorrow = "2027-03-05";
  const read = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("after-hours:plans:v1")),
    );
  await expect(button(page, "Daily budget · 120 min")).toBeVisible();
  await click("Custom plans");
  async function draft(name) {
    await click("New plan");
    await fill("Goal name", name);
    await fill("Subject or exam", "History");
    await fill("Start date", date);
    await fill("Deadline", date);
    await fill("Minutes per day", "90");
    await fill("Topic 1", name + " review");
    await fill("Minutes", "90");
  }
  await draft("Ancient");
  await click("Save plan");
  await click("Edit plan");
  await fill("Minutes per day", "100");
  await click("Save plan");
  const first = (await read())[0];
  expect(first.steps).toHaveLength(1);
  await draft("Modern");
  const warning = page.getByRole("dialog").getByRole("alert");
  await expect(warning).toContainText("Only 30 of 90");
  await expect(button(page, "Save plan")).toBeDisabled();
  await click("Close");
  await click("Today");
  await field(page, "View date").fill(date);
  await page.getByRole("checkbox", { name: /Ancient review/ }).check();
  await click("Add task");
  await fill("Task title", "Map practice");
  await fill("Estimated minutes", "15");
  await click("Save task");
  await page.getByRole("checkbox", { name: /Map practice/ }).check();
  await click("Add task");
  await fill("Task title", "Unestimated");
  await click("Save task");
  await click("Custom plans");
  await draft("Modern");
  await expect(warning).toContainText("Only 15 of 90");
  await fill("Deadline", tomorrow);
  await fill("Fixed date", date);
  await expect(warning).toContainText(date + " has 15 min");
  await expect(button(page, "Save plan")).toBeDisabled();
  await fill("Fixed date", "");
  await click("Save plan");
  const [modern, ancient] = await read();
  expect(modern.steps.map((s) => [s.date, s.minutes])).toEqual([
    [date, 15],
    [tomorrow, 75],
  ]);
  expect(ancient.steps[0].done).toBe(true);
  expect(ancient.due).toBe(first.due);
  await click("Today");
  await field(page, "View date").fill(date);
  await page.getByRole("checkbox", { name: /Modern review/ }).check();
  await click("Custom plans");
  await button(page, "Edit plan").first().click();
  await fill("Minutes per day", "80");
  await click("Save plan");
  const before = await read();
  expect(before[0].steps.map((s) => [s.date, s.minutes, s.done])).toEqual([
    [date, 15, true],
    [tomorrow, 75, false],
  ]);
  await page.setViewportSize({ width: 320, height: 810 });
  await click("Daily budget · 120 min");
  await fill("Shared minutes per day", "60");
  await click("Save budget");
  await expect(page.getByRole("status")).toContainText("60 min over budget");
  await click("Next conflict · 1/2");
  await expect(page.getByRole("status")).toContainText(tomorrow);
  await click("View day");
  await expect(page.getByRole("status")).toContainText("15 min over budget");
  await page.reload();
  await expect(button(page, "Daily budget · 60 min")).toBeVisible();
  await click("Custom plans");
  await expect(page.getByRole("status")).toContainText(date);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  expect(await read()).toEqual(before);
  await button(page, "Edit plan").first().click();
  await expect(button(page, "Save plan")).toBeDisabled();
  await expect(warning).toContainText(tomorrow);
  await fill("Deadline", "2027-03-06");
  await click("Save plan");
  const [revised, untouched] = await read();
  expect(revised.steps[0]).toEqual(before[0].steps[0]);
  expect(revised.steps.slice(1).map((s) => s.minutes)).toEqual([60, 15]);
  expect(untouched).toEqual(before[1]);
});
