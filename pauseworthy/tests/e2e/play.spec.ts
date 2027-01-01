import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the home page says what we do and offers both ways in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your competitors are already testing their ads. We find the patterns and build yours.");
  const hero = page.locator(".hero");
  await expect(hero.getByRole("link", { name: "Get Your Free Competitor Ad Analysis" })).toHaveAttribute("href", "/free-competitor-ad-analysis");
  await expect(hero.getByRole("link", { name: "See How It Works" })).toHaveAttribute("href", "/how-it-works");
  await expect(hero.getByText("Concept")).toBeVisible();
  await expect(page.locator(".clue").getByText("Every brand, ad and number here is invented")).toBeVisible();
});

// The owner asked for this on January 1, 2027: the first version ran 18 phone screens with everything open at once.
test("the home page stays short until someone asks for more", async ({ page }, info) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const now = await main.evaluate((m: HTMLElement) => ({ parts: m.querySelectorAll(":scope > section").length, words: m.innerText.split(/\s+/).length, screens: document.body.scrollHeight / innerHeight }));
  expect(now.parts).toBe(5);
  expect(now.words).toBeLessThan(380);
  expect(now.screens).toBeLessThan(info.project.name === "phone" ? 8.5 : 6);
  await expect(page.locator(".fold[open]")).toHaveCount(0);

  const costs = page.locator(".fold", { has: page.getByRole("heading", { name: "What it costs" }) });
  await expect(costs.getByText("for 18 finished ads")).toBeHidden();
  await costs.locator("summary").click();
  await expect(costs.getByText("for 18 finished ads")).toBeVisible();
  await expect(costs.getByRole("link", { name: "What's in each package" })).toHaveAttribute("href", "/pricing");
  await costs.locator("summary").click();
  await expect(costs.getByText("for 18 finished ads")).toBeHidden();
});

test("the home page is still sound with everything open", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "See all 8 ads" }).click();
  for (const row of await page.locator(".fold summary").all()) await row.click();
  await expect(page.locator(".fold[open]")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "sideways scroll").toBeLessThanOrEqual(0);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
});

test("the chart opens in place, and picking an idea lights up the ads that use it", async ({ page }) => {
  await page.goto("/");
  const board = page.locator(".clue .board");
  await expect(board.getByRole("listitem")).toHaveCount(3);
  await board.getByRole("button", { name: "See all 8 ads" }).click();
  await expect(board.getByRole("listitem")).toHaveCount(8);
  await expect(board.getByRole("button", { name: "Before and after" })).toHaveAttribute("aria-pressed", "true");
  await board.getByRole("button", { name: "Morning routine" }).click();
  await expect(board.getByRole("button", { name: "Before and after" })).toHaveAttribute("aria-pressed", "false");
  await expect(board.getByRole("status")).toContainText("Morning routine: 2 ads from 1 of the 5 brands.");
  await board.getByRole("button", { name: "Show less" }).click();
  await expect(board.getByRole("listitem")).toHaveCount(3);
  await expect(board.locator("li[data-on]")).toHaveCount(3);
});

test("an ad steps through its opening, middle and ask, and holds when paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/face-oil");
  const ad = page.locator(".player").first();
  await expect(ad).not.toHaveAttribute("data-playing");
  await expect(ad.getByText("Read the back of your face oil.")).toBeVisible();
  await ad.getByRole("button", { name: "Play Face oil" }).click();
  await expect(ad.getByText("Ours says six plants.")).toBeVisible();
  await ad.getByRole("button", { name: "Pause Face oil" }).click();
  await page.waitForTimeout(3200);
  await expect(ad.getByText("Ours says six plants.")).toBeVisible();
  await expect(ad.getByText("Concept")).toBeVisible();
});

test("nothing moves by itself for people who asked for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(1500);
  await expect(page.locator(".player[data-playing]")).toHaveCount(0);
});

test("picking a new opening changes the ad", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("heading", { name: "One idea, twelve ads" }).click();
  const mixer = page.locator(".mixer");
  await mixer.getByRole("radio", { name: /The joke/ }).check({ force: true });
  await expect(mixer.locator(".player-line[data-on]")).toHaveText("It's basically a lemon with a tab.");
  await mixer.getByRole("radio", { name: /Go order it/ }).check({ force: true });
  await expect(mixer.locator(".player-line[data-on]")).toHaveText("Get a case sent home.");
  await expect(mixer.getByRole("radio", { name: /The joke/ })).toBeChecked();
});

test("a question opens from the keyboard", async ({ page }) => {
  await page.goto("/pricing");
  await page.locator("summary", { hasText: "Who owns the finished ads?" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("may not get copyright protection")).toBeVisible();
});

test("phone: the menu works and the button follows you down the page", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  const sticky = page.locator(".sticky");
  await expect(sticky).not.toHaveAttribute("data-show");
  await page.getByRole("heading", { name: "The details, when you want them." }).scrollIntoViewIfNeeded();
  await expect(sticky).toHaveAttribute("data-show", "true");
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByText("Menu", { exact: true }).click();
  await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.locator(".menu")).not.toHaveAttribute("open");
});

test("phone: the button at the bottom never covers what someone tabs to", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const covered: string[] = [];
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const name = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const bar = document.querySelector(".sticky[data-show] .button")?.getBoundingClientRect();
      if (!bar || el.closest(".sticky")) return null;
      const box = el.getBoundingClientRect();
      return box.bottom > bar.top && box.top < bar.bottom && box.height < innerHeight / 2 ? el.innerText : null;
    });
    if (name) covered.push(name);
  }
  expect(covered).toEqual([]);
});
