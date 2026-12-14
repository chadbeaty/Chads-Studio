import { expect, test, type Page } from "@playwright/test";

/** A birthday that makes the child `years` old today (plus a few months). */
function dob(years: number, months = 3): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  d.setMonth(d.getMonth() - months);
  return d.toISOString().slice(0, 10);
}

async function noSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

test("a parent sets up, does today's plan, swaps, and checks the roadmap and progress", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  const nav = page.getByRole("navigation", { name: "Main" });
  await page.goto("/");
  await expect(page).toHaveURL(/\/welcome/);
  await page.getByRole("button", { name: "Let's start" }).click();
  await page.getByPlaceholder("e.g. Maya").fill("Maya");
  await page.locator('input[type="date"]').fill(dob(3));
  await page.getByRole("button", { name: "See today's plan" }).click();

  // Today: 1–3 activities for Maya within about 15 minutes.
  await expect(page).toHaveURL(/\/$/);
  const section = page.getByRole("region", { name: "Maya's activities" });
  await expect(section).toBeVisible();
  const toggles = section.getByRole("button", { name: /^Mark .* as done$/ });
  const n = await toggles.count();
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(3);
  await noSidewaysScroll(page);

  // One tap to complete, and it can be undone.
  await toggles.first().click();
  await expect(section.getByRole("button", { name: /as not done$/ })).toHaveCount(1);
  await page.reload();
  await expect(section.getByRole("button", { name: /as not done$/ })).toHaveCount(1);

  // Open an activity that isn't done yet and swap it for something else.
  if (n > 1) {
    const links = section.getByRole("link");
    const before = await links.nth(1).getAttribute("href");
    await links.nth(1).click();
    await expect(page.getByRole("heading", { name: "What to do" })).toBeVisible();
    // Research is one tap away, not in the way.
    await expect(page.getByText("Citing a source doesn't mean")).toBeHidden();
    await page.getByText("The research", { exact: true }).click();
    await expect(page.getByText("Citing a source doesn't mean")).toBeVisible();
    await page.getByRole("button", { name: "Swap" }).click();
    await page.getByRole("button", { name: /Just not today/ }).click();
    await expect(page).not.toHaveURL(before!.split("?")[0]);
    await nav.getByRole("link", { name: "Today" }).click();
    await expect(section.getByRole("button", { name: /^Mark .* as / })).toHaveCount(n);
  }

  // Roadmap: CDC milestones shown separately from enrichment, with the pediatrician note.
  await nav.getByRole("link", { name: "Roadmap" }).click();
  await page.getByText(/^What most kids do by/).click();
  await expect(page.getByText(/talk with your pediatrician/)).toBeVisible();
  await expect(page.getByText("Optional extras", { exact: true })).toBeVisible();
  await noSidewaysScroll(page);

  // Progress: one activity this week, never framed as ability.
  await nav.getByRole("link", { name: "Progress" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("1 activity");
  await expect(page.getByText(/isn't a measure of ability/)).toBeVisible();
  await page.getByText("What you practiced", { exact: true }).click();
  await expect(page.getByText("Each mark is one chance to practice.")).toBeVisible();
  await noSidewaysScroll(page);

  // Family: add a sibling, who gets their own plan.
  await page.getByRole("link", { name: "Family" }).click();
  await page.getByRole("button", { name: "+ Add a child" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("First name or nickname").fill("Leo");
  await dialog.getByLabel("Birthday").fill(dob(4, 8));
  await dialog.getByRole("button", { name: "Save" }).click();
  await nav.getByRole("link", { name: "Today" }).click();
  await expect(page.getByRole("region", { name: "Leo's activities" })).toBeVisible();

  expect(errors).toEqual([]);
});
