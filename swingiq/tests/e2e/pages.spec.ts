import { expect, test } from "@playwright/test";

// Every page renders on a phone and a desktop without errors or sideways scrolling, and the first-run flow works.
const errorsOf = (page: import("@playwright/test").Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
};

async function noSideScroll(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

test("first run: the landing page, then setup, then home shows the live session button", async ({ page }) => {
  const errors = errorsOf(page);
  // A new visitor gets the landing page at "/" (public/site), not the app.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Stop guessing\.\s*Start hitting/i })).toBeVisible();
  // Slow pitch is obvious up top ("Built for slowpitch." always in the lime), the platform line is there, and the
  // page is built around record, analyze, improve.
  const tagline = page.locator(".hero-sub");
  await expect(tagline).toHaveText("Built for slowpitch.");
  await expect(tagline).toHaveCSS("color", "rgb(196, 241, 53)");
  await expect(page.getByText(/performance analytics platform for the slow-pitch community/i).first()).toBeVisible();
  await expect(page.locator("#how .pillar")).toHaveCount(3);
  await page.getByRole("link", { name: "Analyze your swing" }).first().click();
  await expect(page).toHaveURL(/\/start$/);
  await page.getByLabel("Name").fill("Chad");
  await page.getByRole("radio", { name: "Left-handed" }).click();
  await page.getByLabel("Feet").fill("6");
  await page.getByLabel("Inches").fill("1");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Hit live/ })).toBeVisible();
  await expect(page.getByText("Chad · Lefty")).toBeVisible();
  // Swing goal: "500 cuts this week".
  await page.getByLabel("Number of swings").fill("500");
  await page.getByRole("radio", { name: "This week", exact: true }).click();
  await page.getByRole("button", { name: "Start goal" }).click();
  await expect(page.getByLabel("0 of 500 swings")).toBeVisible();
  await noSideScroll(page);
  // Once a hitter exists, "/" is the app on every visit.
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("landing page: one tap to the sample report, the tracked swing draws, every number is labelled", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("/");
  await noSideScroll(page);
  // The hero caption carries the example's one number, spelled out.
  await expect(page.getByText(/Front heel down\s*14\s*± 4 frames before contact/)).toBeVisible();
  // The sample read on the page is Gapper's real output on a stock clip, and says so.
  await expect(page.getByText("Sample read")).toBeAttached();
  await expect(page.getByText(/A stock clip of a real hitter, run through Gapper/)).toBeAttached();
  await expect(page.locator("[data-frames]")).toHaveText("14");
  // Every measurement carries one of the three labels, and hip turn is honestly not measured.
  await expect(page.getByRole("row", { name: /Bat speed/ })).toContainText("Estimated");
  await expect(page.getByRole("row", { name: /Exit velocity/ })).toContainText("Slo-mo only");
  await expect(page.getByRole("row", { name: /Hip and shoulder turn/ })).toContainText("Not measured");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator(".close .cta")).toHaveAttribute("href", "/start");
  await expect(page.getByRole("link", { name: "Contact" })).toBeVisible();
  await expect(page.getByText(/Gapper is free today/)).toBeVisible();

  // One tap from the hero, no setup.
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByRole("link", { name: /See a sample report/ }).click();
  await expect(page).toHaveURL(/\/sample$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sample swing report" })).toBeVisible();
  await expect(page.getByText("Example report")).toBeVisible();
  await noSideScroll(page);
  for (const t of ["Is 83 good?", "One strength", "The one fix", "Drill: Hands-at-the-shoulder holds.", "Next step"]) await expect(page.getByText(t, { exact: true }).first()).toBeVisible();
  // The tracked skeleton actually draws on the canvas.
  const read = page.locator('canvas[data-swing="read"]');
  await read.scrollIntoViewIfNeeded();
  await expect
    .poll(() => read.evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      let lit = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 0) lit++;
      return lit;
    }))
    .toBeGreaterThan(200);
  await expect(page.locator(".rep-turn").getByRole("link", { name: /Analyze your swing/ })).toHaveAttribute("href", "/start");
  expect(errors).toEqual([]);
});

test("setup can be skipped to see the sample report first", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("link", { name: /Skip for now/ }).click();
  await expect(page).toHaveURL(/\/sample$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sample swing report" })).toBeVisible();
});

test("Upload a video lands on Upload a video, and the camera view carries into the live session", async ({ page }) => {
  await page.goto("/start");
  await page.getByLabel("Name").fill("Pat");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await page.getByRole("link", { name: /Upload a video/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Upload a video" })).toBeVisible();
  // The clip questions and what a good clip looks like come before the file picker.
  const about = await page.getByText("About this clip").boundingBox();
  const picker = await page.locator('label[for="up-input"]').boundingBox();
  expect(about!.y).toBeLessThan(picker!.y);
  await expect(page.getByText("What a good clip looks like")).toBeVisible();
  await page.getByRole("radio", { name: /Behind/ }).click();
  await expect(page.getByRole("radio", { name: /Behind/ })).toHaveAttribute("aria-checked", "true");
  // Then on to the live session the way a hitter would: the Record button, then Hit live.
  await page.getByRole("button", { name: /Record a swing/ }).filter({ visible: true }).first().click();
  await page.getByRole("dialog").getByRole("link", { name: /Hit live/ }).click();
  await expect(page).toHaveURL(/\/live$/);
  await expect(page.getByRole("radio", { name: /Behind/ })).toHaveAttribute("aria-checked", "true");
});

test("deleting a hitter asks in the page first and confirms after", async ({ page }) => {
  await page.goto("/start");
  await page.getByLabel("Name").fill("Pat");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
  await page.goto("/profile");
  await page.getByRole("button", { name: "Delete Pat" }).click();
  const ask = page.getByRole("alertdialog", { name: "Confirm delete" });
  await expect(ask).toContainText("can't be undone");
  await ask.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("Pat").first()).toBeVisible();
  await page.getByRole("button", { name: "Delete Pat" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Deleted Pat and all their swings." })).toBeVisible();
});

test("a returning hitter without the cookie is sent from the site to the app", async ({ page, context }) => {
  await page.goto("/start");
  await page.getByLabel("Name").fill("Returning");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
  await context.clearCookies();
  await page.goto("/");
  await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
});

test("validates the hitter form", async ({ page }) => {
  await page.goto("/start");
  await page.getByLabel("Feet").fill("9");
  await page.getByLabel("Name").fill("X");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await expect(page.getByText(/Height should be between/)).toBeVisible();
});

test("profile: add a bat, change settings, add a second hitter", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("/start");
  await page.getByLabel("Name").fill("Sam");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await page.getByRole("link", { name: "Profile" }).click();
  await page.getByRole("main").getByRole("link", { name: /Bat DNA/ }).click();
  await page.getByRole("button", { name: "Add a bat" }).click();
  await page.getByLabel("Brand", { exact: true }).selectOption("Miken");
  await page.getByLabel("Model", { exact: true }).selectOption("Freak Primo");
  await page.getByLabel("Weight in ounces").fill("27");
  // A photo of the bat, from the camera or camera roll, shrunk and kept on the phone.
  await page.getByLabel("Add a photo of your bat").setInputFiles({ name: "bat.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAEAAAAAgCAIAAAAt/+nTAAAARElEQVR4nO3PQQ3AIADAQEAX/sMbRRPB47Kkp6Cd5+7xZ0sHvGpAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQGtAa0BrQPsAZoECFgzhXjwAAAAASUVORK5CYII=", "base64") });
  await expect(page.getByRole("img", { name: "Your bat" })).toBeVisible();
  await page.getByRole("button", { name: "Save bat" }).click();
  await expect(page.getByText("Miken Freak Primo").first()).toBeVisible();
  await expect(page.getByRole("img", { name: "Miken Freak Primo" })).toBeVisible();
  await expect(page.getByText(/34 in · 27 oz · drop -7/)).toBeVisible();
  await page.getByRole("link", { name: "Profile" }).click();

  await page.getByText("Quiet mode", { exact: true }).click();
  await expect(page.getByRole("switch", { name: /Quiet mode/ })).toBeChecked();
  await page.reload();
  await expect(page.getByRole("switch", { name: /Quiet mode/ })).toBeChecked();

  await page.getByRole("button", { name: "Add hitter" }).click();
  await page.getByLabel("Name").fill("Kid");
  await page.getByRole("button", { name: "Save hitter" }).click();
  await expect(page.getByText("Kid").first()).toBeVisible();
  await noSideScroll(page);
  expect(errors).toEqual([]);
});

test("public bat search: find a bat, filter, share the link, open a brand", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("/slowpitch-bats");
  await expect(page.getByRole("heading", { level: 1, name: "Find your slowpitch bat" })).toBeVisible();
  await noSideScroll(page);
  const rack = page.getByRole("link", { name: /^Miken \d+ bats$/ });
  await expect(rack).toBeVisible();
  const box = await rack.boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);

  await page.getByLabel("Type a bat or a brand").fill("dont blink");
  await expect(page.getByRole("heading", { level: 3, name: "Don't Blink" }).first()).toBeVisible();
  await expect(rack).toHaveCount(0);

  await page.getByLabel("Type a bat or a brand").fill("freak");
  await page.getByLabel("Stamp").selectOption("USA/ASA");
  await expect(page).toHaveURL(/q=freak&stamp=USA%2FASA/);
  const count = await page.getByRole("list", { name: "Matching bats" }).getByRole("listitem").count();
  expect(count).toBeGreaterThan(0);
  await expect(page.getByText(/no stamp on file/)).toBeVisible();
  await noSideScroll(page);
  // The address holds the whole search, so sending it to a teammate shows them the same list.
  await page.reload();
  await expect(page.getByLabel("Type a bat or a brand")).toHaveValue("freak");
  await expect(page.getByRole("list", { name: "Matching bats" }).getByRole("listitem")).toHaveCount(count);

  await page.getByLabel("Type a bat or a brand").fill("zzzz");
  await expect(page.getByText("No bat on the list fits that.")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/slowpitch-bats$/);

  await page.getByRole("link", { name: /^Miken \d+ bats$/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Miken slowpitch bats" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Freak Primo", exact: true })).toBeVisible();
  await noSideScroll(page);
  expect(errors).toEqual([]);
});

test("a visitor adds a bat from the public list: set up a hitter, land on the form, save it", async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto("/slowpitch-bats/monsta");
  await page.getByRole("link", { name: "Add Monsta Torch to my bats", exact: true }).click();
  await expect(page.getByText("Add the Monsta Torch")).toBeVisible();
  await page.getByRole("link", { name: "Set up my hitter" }).click();
  await page.getByLabel("Name").fill("Pat");
  await page.getByRole("button", { name: "Let's hit" }).click();
  await expect(page).toHaveURL(/\/bats\?brand=Monsta&model=Torch/);
  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("Monsta");
  await expect(page.getByLabel("Model", { exact: true })).toHaveValue("Torch");
  await page.getByLabel("Weight in ounces").fill("26");
  await page.getByRole("button", { name: "Save bat" }).click();
  await expect(page.getByText("Monsta Torch").first()).toBeVisible();
  await expect(page).toHaveURL(/\/bats$/);
  // A made-up bat in the address does nothing: the form stays shut. (The empty page's "Add a bat" only shows until the
  // saved bat loads, so this checks the header's button and the saved bat instead.)
  await page.goto("/bats?brand=Acme&model=Rocket");
  await expect(page.getByText("Monsta Torch").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Add bat", exact: true })).toBeVisible();
  await expect(page.getByLabel("Weight in ounces")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("search engines get the bats in the page itself, each page under its own address", async ({ request }) => {
  const html = await (await request.get("/slowpitch-bats/miken")).text();
  expect(html).toContain("Freak Primo");
  expect(html).toMatch(/<link rel="canonical" href="[^"]+\/slowpitch-bats\/miken"/);
  expect(html).toContain("BreadcrumbList");
  expect(await (await request.get("/guide")).text()).toMatch(/<link rel="canonical" href="[^"]+\/guide"/);
  expect((await request.get("/slowpitch-bats/acme")).status()).toBe(404);
});

for (const path of ["/swings", "/progress", "/guide", "/how-it-works", "/privacy", "/terms", "/contact", "/sign-in", "/live", "/record", "/bats", "/compare", "/profile", "/lab/belt", "/lab/hips"]) {
  test(`renders ${path}`, async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto("/start");
    await page.getByLabel("Name").fill("Pat");
    await page.getByRole("button", { name: "Let's hit" }).click();
    await expect(page.getByRole("link", { name: /Upload a video/ })).toBeVisible();
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });
}

test("how-it-works is honest about bat speed and exit velo", async ({ page }) => {
  await page.goto("/how-it-works");
  // Not from live mode; from slo-mo video, bat speed is labeled an estimate.
  const bat = page.getByRole("row", { name: /Bat speed/ });
  await expect(bat).toContainText("No");
  await expect(bat).toContainText("Estimated");
  await expect(page.getByRole("row", { name: /Hip turn/ })).toContainText("Not measured");
  await expect(page.getByRole("row", { name: /Exit velocity/ })).toContainText("±");
  await expect(page.getByRole("heading", { name: /Exit velo and bat speed from slo-mo/ })).toBeVisible();
});

test("a visitor with no hitter triggers no missing pages, and search engines get a robots file and a sitemap", async ({ page, request }) => {
  const missing: string[] = [];
  page.on("response", (r) => {
    if (r.status() === 404) missing.push(r.url());
  });
  // Home is a static page for visitors, so the app must not try to load it as an app screen (a 404 on the live host).
  page.on("request", (r) => {
    if (/\/\?_rsc/.test(r.url())) missing.push(r.url());
  });
  for (const path of ["/guide", "/how-it-works", "/record"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  expect(missing).toEqual([]);

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(/Disallow: \/lab\/[\s\S]*Sitemap: https:\/\/.+\/sitemap\.xml/);
  const map = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/sample", "/guide", "/how-it-works", "/privacy", "/slowpitch-bats", "/slowpitch-bats/louisville-slugger"]) expect(map).toContain(`${path}</loc>`);
  expect(map).not.toMatch(/\/lab|\/terms|\/contact/);
});

test("nothing covers Save and continue, and header links are big enough to tap", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/record");
  const save = page.getByRole("button", { name: "Save and continue" });
  await expect(save).toBeVisible();
  // Wherever the page is scrolled, the button is never under the Record button or the tab bar.
  for (const y of [0, 100, 200, 400, 2000]) {
    await page.evaluate((top) => scrollTo(0, top), y);
    const covered = await save.evaluate((b) => {
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const mid = r.top + r.height / 2;
      if (mid < 0 || mid > innerHeight) return false;
      return !b.contains(document.elementFromPoint(x, mid));
    });
    expect(covered).toBe(false);
  }
  await page.goto("/");
  for (const link of [page.locator(".bar-signin"), page.locator(".bar-acct .btn"), ...(await page.locator(".foot nav a").all())]) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});
