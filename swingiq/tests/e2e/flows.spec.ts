import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

// The MVP flows end to end: profile details, Bat DNA, recording/uploading a real swing video, the coach, personal best,
// comparing two swings, and the dashboard. Everything is stored on the device, so each test starts fresh.
const video = join(__dirname, "..", "fixtures", "video", "swing.webm");
// The same batter at 240 fps with a softball of known speed drawn in (85 mph, 18° launch, 25 mph pitch).
// Built by scripts/fetch-test-video.sh; see tests/fixtures/build/speed-video.build.ts.
const speed240 = join(__dirname, "..", "fixtures", "video", "speed240.webm");
const speed240x8 = join(__dirname, "..", "fixtures", "video", "speed240x8.webm");
// The same swing with the ball sitting on a tee until it's hit (80 mph, 15° launch, no pitch).
const tee240 = join(__dirname, "..", "fixtures", "video", "tee240.webm");

async function speedOnSwingPage(page: Page) {
  await page.getByRole("link", { name: /Exit velo/ }).first().click();
  const card = page.getByRole("region", { name: "Speed" });
  await expect(card.getByText("From high-speed video")).toBeVisible();
  const ev = Number((await card.getByTestId("speed-ev").locator(".num").innerText()).trim());
  const bat = Number((await card.getByTestId("speed-bat").locator(".num").innerText()).trim());
  return { card, ev, bat };
}

async function newHitter(page: Page, name = "Tester") {
  await page.goto("/start");
  await page.getByLabel("Name").fill(name);
  await page.getByRole("button", { name: "Let's hit" }).click();
  await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
}

async function uploadSwing(page: Page) {
  await page.goto("/record");
  await page.getByRole("radio", { name: /Front/ }).click();
  await page.setInputFiles("#up-input", video);
  await expect(page.getByRole("heading", { name: /swings? analyzed|No swing found/ })).toBeVisible({ timeout: 180_000 });
  await expect(page.getByRole("heading", { name: /1 swing analyzed/ })).toBeVisible();
}

test("profile: playing level, positions, goals and Bat DNA with balance", async ({ page }) => {
  await newHitter(page);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByRole("button", { name: /level, position and goals/ }).click();
  await page.getByLabel("Playing level").selectOption("tournament");
  await page.getByRole("button", { name: "SS", exact: true }).click();
  await page.getByRole("button", { name: "More line drives" }).click();
  await page.getByRole("button", { name: "Save hitter" }).click();
  await expect(page.getByRole("button", { name: "Edit" })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Playing level")).toHaveValue("tournament");
  await expect(page.getByRole("button", { name: "SS", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "More line drives" })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/bats");
  await expect(page.getByText("No bats yet")).toBeVisible();
  await page.getByRole("button", { name: "Add a bat" }).click();
  // Search the catalog: picking a listed model fills in its usual load.
  await page.getByLabel("Search bats").fill("hammer");
  await page.getByRole("list", { name: "Matching bats" }).getByRole("button", { name: /Easton Hammer/ }).click();
  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("Easton");
  await expect(page.getByLabel("Model", { exact: true })).toHaveValue("Hammer");
  await expect(page.getByLabel("Balance")).toHaveValue("end-loaded");
  await page.getByLabel("Weight in ounces").fill("26");
  await page.getByRole("button", { name: "Save bat" }).click();
  await expect(page.getByRole("heading", { name: "Easton Hammer" })).toBeVisible();
  await expect(page.getByText(/End-loaded \(1 oz or more\)/)).toBeVisible();

  // A bat missing from the list can still be typed in.
  await page.getByRole("button", { name: "Add bat" }).click();
  // A bat whose load isn't known clears the last pick's load instead of keeping it.
  await page.getByLabel("Search bats").fill("easton hammer");
  await page.getByRole("list", { name: "Matching bats" }).getByRole("button", { name: /Easton Hammer/ }).click();
  await expect(page.getByLabel("Balance")).toHaveValue("end-loaded");
  await page.getByLabel("Search bats").fill("454 titan");
  await page.getByRole("list", { name: "Matching bats" }).getByRole("button", { name: /Worth 454 Titan/ }).click();
  await expect(page.getByLabel("Balance")).toHaveValue("unknown");
  // A maker with no models on file goes straight to typing one.
  await page.getByLabel("Brand", { exact: true }).selectOption("Soldier Sports");
  await expect(page.getByLabel("Model name")).toBeVisible();
  await page.getByLabel("Brand", { exact: true }).selectOption("Miken");
  await page.getByLabel("Model", { exact: true }).selectOption("Not listed (type it)");
  await page.getByLabel("Model name").fill("Prototype X");
  await page.getByRole("button", { name: "Save bat" }).click();
  await expect(page.getByRole("heading", { name: "Miken Prototype X" })).toBeVisible();
  await expect(page.getByText(/No swings with this bat yet/)).toHaveCount(2);
});

test("record a swing from a video: analyzed, coached, saved, comparable", async ({ page }) => {
  test.skip(!existsSync(video), "Run scripts/fetch-test-video.sh to download the test clip.");
  test.setTimeout(420_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await newHitter(page, "Uploader");

  // A bat to link the swing to.
  await page.goto("/bats");
  await page.getByRole("button", { name: "Add a bat" }).click();
  await page.getByLabel("Brand", { exact: true }).selectOption("Miken");
  await page.getByLabel("Model", { exact: true }).selectOption("Freak");
  await page.getByRole("button", { name: "Save bat" }).click();
  await expect(page.getByRole("heading", { name: "Miken Freak" })).toBeVisible();

  await page.goto("/record");
  await page.locator("#rbat").selectOption({ label: "Miken Freak" });
  await page.getByRole("radio", { name: /Front/ }).click();
  await page.setInputFiles("#up-input", video);
  await expect(page.getByRole("heading", { name: /1 swing analyzed/ })).toBeVisible({ timeout: 180_000 });
  await expect(page.getByText(/Processed from video at \d+ fps/)).toBeVisible();

  // The swing page: source label, score breakdown, coach, bat.
  await page.getByRole("link", { name: /Fix:|Nice:|Note:/ }).first().click();
  await expect(page.getByText("Processed from video · every frame")).toBeVisible();
  await expect(page.getByText("Score breakdown", { exact: false })).toBeVisible();
  const breakdown = page.getByRole("list", { name: "Score breakdown" });
  for (const c of ["Balance", "Timing", "Rotation", "Bat path", "Contact", "Follow-through"]) {
    await expect(breakdown.getByRole("button", { name: new RegExp(`^${c}`) })).toBeVisible();
  }
  const coach = page.getByRole("region", { name: "Coach" });
  await expect(coach.getByText("Why it matters")).toBeVisible();
  await expect(coach.getByText(/^Drill:/)).toBeVisible();
  await expect(coach.getByText("10-swing challenge")).toBeVisible();
  await expect(page.getByLabel("Bat used")).toHaveValue(/.+/);
  await page.getByRole("button", { name: /Mark as personal best/ }).click();
  await expect(page.getByRole("button", { name: /★ Personal best/ })).toBeVisible();

  // Bat DNA counts the swing.
  await page.goto("/bats");
  await expect(page.getByText(/14 more to compare/)).toBeVisible();

  // A second swing, then compare the two side by side.
  await uploadSwing(page);
  await page.goto("/compare");
  await expect(page.getByLabel(/^A · Swing/)).toBeVisible();
  await expect(page.getByLabel(/^B · Swing.*best/)).toBeVisible();
  await page.getByRole("button", { name: "Play both" }).click();
  await page.getByRole("radio", { name: "Foot down" }).click();
  await expect(page.getByRole("row", { name: /Gapper Score/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Foot down/ })).toBeVisible();

  // The dashboard shows recent swings and the personal best.
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Recent swings" })).toBeVisible();
  await expect(page.getByText("Personal best swing")).toBeVisible();

  // A swing goal counts the swings already logged this weekend/week, and the work report is proof of the reps.
  await page.getByLabel("Number of swings").fill("100");
  await page.getByRole("radio", { name: "Today" }).click();
  await page.getByRole("button", { name: "Start goal" }).click();
  await expect(page.getByLabel("2 of 100 swings")).toBeVisible();
  await page.getByRole("button", { name: "Share work report" }).click();
  await expect(page.getByRole("dialog").getByRole("img", { name: /work report/ })).toBeInViewport();
  await page.keyboard.press("Escape");

  // My Hitting Profile sums it up and draws a shareable player report.
  await page.goto("/profile");
  await expect(page.getByRole("heading", { level: 1, name: /My Hitting Profile/i })).toBeVisible();
  await expect(page.getByText("Season line")).toBeVisible();
  await page.getByRole("button", { name: "Share player report" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("img", { name: /player report/ })).toBeVisible();
  // The sheet sits on the screen, not at the bottom of the long profile page.
  await expect(sheet.getByRole("img", { name: /player report/ })).toBeInViewport();
  await expect(sheet.getByRole("button", { name: "Save image" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("compare and Bat DNA explain what's missing when there isn't enough data", async ({ page }) => {
  await newHitter(page);
  await page.goto("/compare");
  await expect(page.getByText("Record two swings to compare")).toBeVisible();
  await page.goto("/record");
  await expect(page.getByText("Record with camera", { exact: true })).toBeVisible();
  await expect(page.getByText("Upload a video", { exact: true })).toBeVisible();
});

test("slo-mo video: exit velo, launch angle, pitch speed and bat speed", async ({ page }) => {
  test.skip(!existsSync(speed240), "Run scripts/fetch-test-video.sh to build the slo-mo test clip.");
  test.setTimeout(420_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await newHitter(page, "Slugger");
  await page.goto("/record");
  await page.getByRole("radio", { name: /Front/ }).click();
  // A true 240 fps file: "Normal speed" is right (the file itself runs at 240 frames a second).
  await page.setInputFiles("#up-input", speed240);
  await expect(page.getByRole("heading", { name: /1 swing analyzed/ })).toBeVisible({ timeout: 300_000 });
  await expect(page.getByText(/Exit velo \d+ ± \d+ mph · Bat \d+ ± \d+ mph/)).toBeVisible();
  const { card, ev, bat } = await speedOnSwingPage(page);
  // Truth is 85 mph; the reading must land within about 10% and show its ± range.
  expect(ev).toBeGreaterThan(76);
  expect(ev).toBeLessThan(94);
  expect(bat).toBeGreaterThan(55);
  expect(bat).toBeLessThan(85);
  await expect(card.getByText(/± \d+ mph/).first()).toBeVisible();
  await expect(card.getByText(/^1[5-9]°|^2[01]°/)).toBeVisible(); // launch angle, truth 18°
  await expect(card.getByText(/^2[2-8] mph$/)).toBeVisible(); // pitch speed, truth 25 mph
  // Bat DNA and the dashboard pick it up.
  await page.goto("/");
  await expect(page.getByText("Top exit velo")).toBeVisible();
  expect(errors).toEqual([]);
});

test("slo-mo video off a tee: exit velo with no pitch, labeled off a tee", async ({ page }) => {
  test.skip(!existsSync(tee240), "Run scripts/fetch-test-video.sh to build the slo-mo test clip.");
  test.setTimeout(420_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await newHitter(page, "Tee Work");
  await page.goto("/record");
  await page.getByRole("radio", { name: /Front/ }).click();
  await page.setInputFiles("#up-input", tee240);
  await expect(page.getByRole("heading", { name: /1 swing analyzed/ })).toBeVisible({ timeout: 300_000 });
  const { card, ev } = await speedOnSwingPage(page);
  // Truth is 80 mph; the reading must land within about 10% and show its ± range.
  expect(ev).toBeGreaterThan(71);
  expect(ev).toBeLessThan(89);
  await expect(card.getByText(/± \d+ mph/).first()).toBeVisible();
  // No pitch to show: the card says how the ball got there instead.
  await expect(card.getByTestId("speed-hit-from")).toHaveText(/Off a tee/);
  await expect(card.getByText("Pitch drop")).toHaveCount(0);
  // A true 240 fps file proves its own clock, so there's no slo-mo warning.
  await expect(card.getByTestId("speed-clock-warning")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("slo-mo video filmed at 8x but uploaded as normal speed gets fixed automatically", async ({ page }) => {
  test.skip(!existsSync(speed240x8), "Run scripts/fetch-test-video.sh to build the slo-mo test clip.");
  // Two full passes over a 29 s clip: slow on a CI runner (about 8 minutes there).
  test.setTimeout(900_000);
  await newHitter(page, "Wrong Setting");
  await page.goto("/record");
  await page.getByRole("radio", { name: /Front/ }).click();
  // An iPhone Slo-mo share: 30 fps, slowed 8x. Left on "Normal speed" on purpose.
  await page.setInputFiles("#up-input", speed240x8);
  await expect(page.getByRole("heading", { name: /1 swing analyzed/ })).toBeVisible({ timeout: 840_000 });
  await expect(page.getByText(/8× slow motion, so it was re-analyzed/)).toBeVisible();
  const { ev } = await speedOnSwingPage(page);
  expect(ev).toBeGreaterThan(76);
  expect(ev).toBeLessThan(94);
});

test("hip turn lab: the belt phone catches a swing and the lab compares it with a saved swing", async ({ page }) => {
  test.skip(!existsSync(video), "Run scripts/fetch-test-video.sh to download the test clip.");
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await newHitter(page, "Lab");
  await uploadSwing(page);

  // The belt phone: feed it a hip turn through the motion sensor (stance, coil back, open about 140°).
  await page.context().grantPermissions(["accelerometer", "gyroscope"]);
  await page.goto("/lab/belt");
  await expect(page.getByRole("heading", { name: "Belt sensor test" })).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByText("Swings caught")).toBeVisible();
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const at = (t: number) =>
          t < 2000 ? 0 : t < 2300 ? (-20 * (t - 2000)) / 300 : t < 2500 ? -20 + (120 * (t - 2300)) / 200 : t < 2800 ? 100 + (40 * (t - 2500)) / 300 : 140;
        const t0 = performance.now();
        const id = setInterval(() => {
          const t = performance.now() - t0;
          const rate = (at(t + 1) - at(t - 1)) * 500;
          window.dispatchEvent(
            new DeviceMotionEvent("devicemotion", {
              rotationRate: { alpha: rate, beta: 0, gamma: 0 },
              accelerationIncludingGravity: { x: 0, y: 0, z: 9.81 },
              interval: 16,
            }),
          );
          if (t > 4600) {
            clearInterval(id);
            done();
          }
        }, 16);
      }),
  );
  await expect(page.getByText(/Last swing: hips turned 1[3-6]\d°/)).toBeVisible({ timeout: 5000 });
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByText("1 swing recorded")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Share the file" }).click();
  const file = await (await download).path();

  // The lab: estimates for the saved swing, then the belt file matched to it.
  await page.goto("/lab/hips");
  await expect(page.getByRole("heading", { name: "Hip turn lab" })).toBeVisible();
  const row = page.locator("tbody tr").filter({ hasText: "Front" }).first();
  await expect(row).toContainText("°");
  await page.setInputFiles('input[type="file"]', file);
  await expect(page.getByText(/1 belt swing from/)).toBeVisible();
  // The upload's clock time is when it was processed, not filmed: match by order.
  const byOrder = page.getByRole("button", { name: /Match by order instead/ });
  if (await byOrder.isVisible()) await byOrder.click();
  await expect(page.getByText("How close is the camera to the belt?")).toBeVisible();
  await row.click();
  await expect(page.getByRole("img", { name: "Hip turn curves" })).toBeVisible();
  await expect(page.getByText("Belt (truth)")).toBeVisible();
  expect(errors).toEqual([]);
});

type Readout = { coverage: number; reader: string; fps: number; frames: number; metrics: unknown };
const readout = (page: Page) => page.evaluate(() => (window as unknown as { __swingiqVideo: Readout }).__swingiqVideo);

test("the same video gives the same numbers every time, from every frame", async ({ page }) => {
  test.skip(!existsSync(video), "Run scripts/fetch-test-video.sh to download the test clip.");
  test.setTimeout(300_000);
  await newHitter(page, "Repeat");
  const runs: Readout[] = [];
  for (let i = 0; i < 2; i++) {
    await uploadSwing(page);
    runs.push(await readout(page));
  }
  for (const r of runs) {
    expect(r.reader).toBe("file");
    expect(r.coverage).toBe(1);
  }
  expect(runs[1].frames).toBe(runs[0].frames);
  expect(runs[1].metrics).toEqual(runs[0].metrics);
});

test("a true 240 fps file is read at real speed even with the wrong slo-mo setting", async ({ page }) => {
  test.skip(!existsSync(speed240), "Run scripts/fetch-test-video.sh to build the slo-mo test clip.");
  test.setTimeout(420_000);
  await newHitter(page, "Auto Speed");
  await page.goto("/record");
  await page.getByRole("radio", { name: /Front/ }).click();
  await page.getByRole("radio", { name: /240 fps/ }).click();
  await page.setInputFiles("#up-input", speed240);
  await expect(page.getByRole("heading", { name: /1 swing analyzed/ })).toBeVisible({ timeout: 300_000 });
  await expect(page.getByText(/runs at 240 frames a second, so no slow-motion setting was needed/)).toBeVisible();
  const { ev } = await speedOnSwingPage(page);
  expect(ev).toBeGreaterThan(76);
  expect(ev).toBeLessThan(94);
});
