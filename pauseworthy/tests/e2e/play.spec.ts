import { expect, test } from "@playwright/test";

test("the home page says what we do and offers both ways in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your competitors are already testing their ads. We find the patterns and build yours.");
  const hero = page.locator(".hero");
  await expect(hero.getByRole("link", { name: "Get Your Free Competitor Ad Analysis" })).toHaveAttribute("href", "/free-competitor-ad-analysis");
  await expect(hero.getByRole("link", { name: "See How It Works" })).toHaveAttribute("href", "/how-it-works");
  await expect(hero.getByText("Every brand, ad and number here is invented")).toBeVisible();
});

test("picking an idea lights up the ads that use it", async ({ page }) => {
  await page.goto("/");
  const board = page.locator(".hero .board");
  await expect(board.getByRole("button", { name: "Before and after" })).toHaveAttribute("aria-pressed", "true");
  await board.getByRole("button", { name: "Morning routine" }).click();
  await expect(board.getByRole("button", { name: "Before and after" })).toHaveAttribute("aria-pressed", "false");
  await expect(board.getByRole("status")).toContainText("Morning routine: 2 ads from 1 of the 5 brands.");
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
  await page.getByRole("heading", { name: "What we do" }).scrollIntoViewIfNeeded();
  await expect(sticky).toHaveAttribute("data-show", "true");
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByText("Menu", { exact: true }).click();
  await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.locator(".menu")).not.toHaveAttribute("open");
});
