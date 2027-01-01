import { expect, test } from "@playwright/test";

test("the two hero ads start together and one tap stops both", async ({ page }) => {
  await page.goto("/");
  const ads = page.locator(".hero .player");
  await expect(ads.nth(0)).toHaveAttribute("data-playing", "true");
  await expect(ads.nth(1)).toHaveAttribute("data-playing", "true");
  await ads.nth(1).getByRole("button", { name: /^Pause/ }).click();
  await expect(page.locator(".hero .player[data-playing]")).toHaveCount(0);
});

test("an ad steps through its opening, middle and ask, and holds when paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work");
  const ad = page.locator("#face-oil .player");
  await ad.scrollIntoViewIfNeeded();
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

test("the work page filters by kind of business", async ({ page }) => {
  await page.goto("/work");
  await expect(page.locator(".work > li:visible")).toHaveCount(10);
  await page.getByRole("button", { name: "Local businesses" }).click();
  await expect(page.locator(".work > li:visible")).toHaveCount(4);
  await expect(page.getByRole("status")).toHaveText("4 ads showing");
  await page.getByRole("button", { name: "Everything" }).click();
  await expect(page.locator(".work > li:visible")).toHaveCount(10);
});

test("a question opens from the keyboard", async ({ page }) => {
  await page.goto("/pricing");
  const q = page.locator("summary", { hasText: "Who owns the finished content?" });
  await q.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("may not get copyright protection")).toBeVisible();
});

test("phone: the menu works and the button follows you down the page", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  await page.goto("/");
  const sticky = page.locator(".sticky");
  await expect(sticky).not.toHaveAttribute("data-show");
  await page.locator(".make").scrollIntoViewIfNeeded();
  await expect(sticky).toHaveAttribute("data-show", "true");
  await page.evaluate(() => scrollTo(0, 0));
  await page.getByText("Menu", { exact: true }).click();
  await page.getByRole("navigation", { name: "Menu" }).getByRole("link", { name: "Pricing" }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.locator(".menu")).not.toHaveAttribute("open");
});
