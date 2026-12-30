const { test, expect } = require("@playwright/test");
const base = process.env.ROOM_URL || "http://127.0.0.1:3000";
test.use({
  launchOptions: {
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  },
  timezoneId: "Asia/Kolkata",
  reducedMotion: "reduce",
  actionTimeout: 7000,
  viewport: { width: 1366, height: 980 },
});
test.setTimeout(120000);
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const link = (p, name) => p.getByRole("link", { name, exact: true });
const shot = (page, name) =>
  page.screenshot({ path: "test-results/growth-" + name + ".png" });
const clock = async (page) =>
  page.clock.setFixedTime(new Date("2027-03-03T11:00:00+05:30"));
async function seed(page, tasks, minutes = 0) {
  await page.addInitScript(
    ({ tasks, minutes }) => {
      if (localStorage.getItem("after-hours:progress:v1")) return;
      localStorage.setItem(
        "after-hours:progress:v1",
        JSON.stringify({
          tasks,
          completed: minutes
            ? [{ when: Date.now(), minutes, sample: false }]
            : [],
          notes: "",
          groups: [],
          session: null,
        }),
      );
    },
    { tasks, minutes },
  );
}
test("Period boundaries, streaks, private analytics, demo ranks, responsive and no room assets", async ({
  page,
}) => {
  const models = [],
    errors = [];
  page.on("request", (r) => {
    if (/\.(glb|gltf|wasm|webp|ktx2)|basis_transcoder/.test(r.url()))
      models.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await clock(page);
  await seed(
    page,
    [
      "2027-02-28",
      "2027-03-01",
      "2027-03-02",
      "2027-03-03",
      "2027-03-05",
      "2027-03-08",
      "2027-04-01",
    ].map((date, i) => ({
      title: "Reading " + i,
      subject: i % 2 ? "English" : "History",
      done: i < 4,
      minutes: 20,
      date,
      completedAt: i < 4 ? Date.parse(date + "T00:00:00+05:30") : undefined,
    })),
    75,
  );
  await page.goto(base + "/growth");
  const meter = page.getByRole("progressbar", {
    name: "Scheduled targets completed",
  });
  await expect(meter).toHaveAttribute("aria-valuenow", "75");
  await expect(page.getByText("4-day streak")).toBeVisible();
  await expect(page.getByText("2 of 5 earned")).toBeVisible();
  await expect(
    page.getByRole("group", { name: /Daily targets/ }).getByRole("img"),
  ).toHaveCount(7);
  await expect(page.getByText(/Fictional students/)).toBeVisible();
  await expect(page.getByText("#4", { exact: true })).toHaveCount(2);
  await expect(page.locator("aside li strong")).toHaveText([
    "Luna Pine",
    "Nova Reed",
    "Echo Moss",
    "Mint Finch",
    "Fern Fox",
    "Blue Jay",
  ]);
  await shot(page, "desktop");
  await btn(page, "Monthly").click();
  await expect(page.locator("aside li strong").first()).toHaveText(
    "Mint Finch",
  );
  for (const [period, rate] of [
    ["Today", "100"],
    ["This month", "60"],
    ["All time", "57"],
  ]) {
    await btn(page, period).click();
    await expect(meter).toHaveAttribute("aria-valuenow", rate);
  }
  await btn(page, "Daylight").click();
  for (const width of [1200, 986, 820, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await expect(link(page, "Growth")).toBeInViewport();
    if (width === 390) await shot(page, "mobile");
  }
  await link(page, "Achievements").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#achievements")).toBeInViewport();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.reload();
  await expect(btn(page, "Night mode")).toBeVisible();
  expect(models).toEqual([]);
  expect(errors).toEqual([]);
});
test("No targets, then undated legacy completion and study time without fake streaks", async ({
  page,
}) => {
  await clock(page);
  await seed(page, [], 400);
  await page.goto(base + "/growth");
  await expect(page.getByText("0 of 5 earned")).toBeVisible();
  await expect(page.getByText(/No targets scheduled/)).toBeVisible();
  await page.evaluate(() => {
    const key = "after-hours:progress:v1";
    const data = JSON.parse(localStorage.getItem(key));
    data.tasks = [
      { title: "Old", done: true, minutes: 20, date: "2027-02-01" },
    ];
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload();
  await expect(page.getByText(/no recorded finish/)).toBeVisible();
  await expect(page.getByText("Finished this week").locator("..")).toHaveText(
    /0\s*Finished/,
  );
  await expect(page.getByText("0-day streak")).toBeVisible();
  await btn(page, "All time").click();
  await expect(page.getByText("1 of 5 earned")).toBeVisible();
  await expect(page.getByText("Finished overall").locator("..")).toHaveText(
    /1\s*Finished/,
  );
});
test("Planner blocks count once and laptop opens matching achievements", async ({
  page,
}) => {
  await clock(page);
  await page.goto(base + "/planner");
  const click = (n) => btn(page, n).click();
  const fill = (n, v) => page.getByLabel(n, { exact: true }).fill(v);
  await click("Custom plans");
  await click("New plan");
  await fill("Goal name", "Mechanics");
  await fill("Subject or exam", "Physics");
  await fill("Deadline", "2027-03-04");
  await fill("Topic 1", "Torque");
  await fill("Minutes", "90");
  await click("Save plan");
  await click("Today");
  await page.getByRole("checkbox", { name: /Torque/ }).check();
  await link(page, "Growth").click();
  await expect(page.getByText("0 of 5 earned")).toBeVisible();
  await link(page, "Planner").click();
  await page.getByRole("checkbox", { name: /laws of motion/ }).check();
  await click("Custom plans");
  await page.locator("summary").click();
  await page.locator("article input[type=checkbox]").last().check();
  await link(page, "Growth").click();
  await expect(
    page.getByRole("progressbar", { name: "Scheduled targets completed" }),
  ).toHaveAttribute("aria-valuenow", "50");
  await expect(page.getByText("Finished this week").locator("..")).toHaveText(
    /2\s*Finished/,
  );
  await page.reload();
  await expect(page.getByText("1 of 5 earned")).toBeVisible();
  await link(page, "Study room").click();
  await expect(page.locator("main")).toHaveAttribute("data-room", "live", {
    timeout: 90000,
  });
  await click("Object labels");
  const target = btn(
    page.getByRole("group", { name: "Room objects" }),
    "Achievements",
  );
  await expect(target).toBeVisible();
  const box = await target.boundingBox();
  await click("Object labels");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByRole("dialog")).toContainText("1 of 5 badges earned", {
    timeout: 15000,
  });
  await click("View all achievements");
  await expect(page).toHaveURL(base + "/growth#achievements");
  await expect(page.locator("#achievements")).toBeInViewport();
  await shot(page, "badges");
  await expect(page.getByText("1 of 5 earned")).toBeVisible();
});
test("Two open tabs stay consistent and a newly finished legacy topic has a real date", async ({
  page,
  context,
}) => {
  await clock(page);
  await page.goto(base + "/growth");
  await expect(page.getByText("0 of 5 earned")).toBeVisible();
  await page.evaluate(() => {
    const plan = {
      id: "archive",
      name: "Archive",
      subject: "Biology",
      daily: 30,
      start: "2027-03-02",
      end: "2027-03-04",
      days: [1, 2, 3, 4, 5],
      time: "",
      due: Date.parse("2027-03-04T23:59:59+05:30"),
      topics: [{ id: "A", title: "Cells", pin: "", minutes: 60 }],
      steps: [
        { topic: "A", date: "2027-03-02", minutes: 30, done: true },
        { topic: "A", date: "2027-03-03", minutes: 30, done: false },
      ],
    };
    localStorage.setItem("after-hours:plans:v1", JSON.stringify([plan]));
  });
  const planner = await context.newPage();
  await clock(planner);
  await planner.goto(base + "/planner");
  const daily = planner.getByRole("checkbox", { name: /laws of motion/ });
  await daily.check();
  await expect(page.getByText("1 of 5 earned")).toBeVisible();
  await daily.uncheck();
  await expect(page.getByText("0 of 5 earned")).toBeVisible();
  await planner.getByRole("checkbox", { name: /Cells/ }).check();
  await btn(page, "Today").click();
  await expect(page.getByText("Finished today").locator("..")).toHaveText(
    /1\s*Finished/,
  );
  await expect(page.getByText("1 of 5 earned")).toBeVisible();
  await planner.close();
});
test("Target thresholds use distinct IDs and do not depend on minutes", async ({
  page,
}) => {
  await clock(page);
  await seed(
    page,
    Array.from({ length: 26 }, (_, i) => ({
      id: "t" + Math.min(i, 24),
      date: "2027-03-03",
      title: "Quiz",
      minutes: 5,
      done: true,
      completedAt: Date.parse("2027-03-03T09:00:00+05:30"),
    })),
  );
  await page.goto(base + "/growth");
  await expect(page.getByText("4 of 5 earned")).toBeVisible();
  await expect(page.getByText("Finished this week").locator("..")).toHaveText(
    /25\s*Finished/,
  );
  await expect(page.getByText("Locked · 1/3")).toBeVisible();
  await expect(page.getByText("Focus minutes", { exact: true })).toHaveCount(0);
  await shot(page, "targets");
});
