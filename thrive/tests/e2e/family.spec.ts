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

async function setUp(page: Page, name = "Maya", years = 3) {
  await page.goto("/");
  await expect(page).toHaveURL(/\/welcome/);
  await page.getByRole("button", { name: "Let's start" }).click();
  await page.getByPlaceholder("e.g. Maya").fill(name);
  await page.locator('input[type="date"]').fill(dob(years));
  await page.getByRole("button", { name: "Show me today's idea" }).click();
  await expect(page).toHaveURL(/\/$/);
}

test("a new parent sets up and has an idea in front of them, one tap from starting", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const started = Date.now();
  await setUp(page);

  // Today: a greeting, one idea with a clear button, a few backups.
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Here's one for Maya");
  const idea = page.getByRole("article", { name: "Today's idea" });
  await expect(idea.getByRole("link", { name: "Let's do it!" })).toBeVisible();
  await expect(idea.getByText(/^Helps with /)).toBeVisible();
  await expect(idea.getByText(/\d+ min/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Or try one of these" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Or try one of these" }).getByRole("link")).toHaveCount(3);
  // No counts, checklists or "left to do" language anywhere on Today.
  await expect(page.getByText(/left|overdue|streak|of \d+ done/i)).toHaveCount(0);
  await noSidewaysScroll(page);
  expect(Date.now() - started).toBeLessThan(15_000);

  // "Show me a different idea" changes the idea without any questions.
  const title = await idea.getByRole("heading").textContent();
  await page.getByRole("button", { name: "Show me a different idea" }).click();
  await expect(idea.getByRole("heading")).not.toHaveText(title!);

  // Let's do it: the activity reads top to bottom, steps first, research folded away.
  await idea.getByRole("link", { name: "Let's do it!" }).click();
  await expect(page.getByRole("heading", { name: "What to do" })).toBeVisible();
  await expect(page.getByText("Why it matters:")).toBeVisible();
  await expect(page.getByText("Citing a source doesn't mean")).toBeHidden();
  await page.getByText("The research", { exact: true }).click();
  await expect(page.getByText("Citing a source doesn't mean")).toBeVisible();

  // Marking it done is optional, one tap, can be undone, and asks one optional question.
  await page.getByRole("button", { name: "We did it" }).click();
  await expect(page.getByText("Did Maya enjoy it?")).toBeVisible();
  await page.getByRole("button", { name: "Yes" }).click();
  await expect(page.getByText("Saved. Thanks!")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(idea.getByText("Done today. Nice.")).toBeVisible();
  await page.reload();
  await expect(idea.getByText("Done today. Nice.")).toBeVisible();

  expect(errors).toEqual([]);
});

test("Explore, My Child and settings stay simple", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await setUp(page);
  const nav = page.getByRole("navigation", { name: "Main" });

  // Explore: categories and quick filters, then pictures.
  await nav.getByRole("link", { name: "Explore" }).click();
  await expect(page.getByRole("heading", { name: "Explore" })).toBeVisible();
  const list = page.getByRole("list", { name: "Activities" });
  const all = await list.getByRole("listitem").count();
  expect(all).toBeGreaterThan(20);
  await page.getByRole("button", { name: "Movement" }).click();
  await page.getByRole("button", { name: "10 minutes" }).click();
  await expect(page).toHaveURL(/c=movement/);
  const some = await list.getByRole("listitem").count();
  expect(some).toBeGreaterThan(0);
  expect(some).toBeLessThan(all);
  await noSidewaysScroll(page);
  await list.getByRole("link").first().click();
  await expect(page.getByRole("heading", { name: "What to do" })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page).toHaveURL(/c=movement/);

  // My Child: name, age, interests; the development guide is there but folded.
  await nav.getByRole("link", { name: "My Child" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Maya" })).toBeVisible();
  await page.getByRole("button", { name: "animals" }).click();
  await expect(page.getByRole("button", { name: "animals" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/talk with your pediatrician/)).toBeHidden();
  await page.getByText(/^What most kids do by/).click();
  await expect(page.getByText(/talk with your pediatrician/)).toBeVisible();
  await noSidewaysScroll(page);

  // Old links still land somewhere sensible.
  await page.goto("/roadmap");
  await expect(page).toHaveURL(/\/child$/);

  // Add a sibling, who gets their own idea on Today.
  await page.getByRole("button", { name: "+ Add a child" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("First name or nickname").fill("Leo");
  await dialog.getByLabel("Birthday").fill(dob(4, 8));
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Leo" })).toBeVisible();
  await nav.getByRole("link", { name: "Today" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Here's one for Leo");
  await page.getByRole("tab", { name: "Maya" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Here's one for Maya");

  // Settings sit behind one row on My Child.
  await nav.getByRole("link", { name: "My Child" }).click();
  await page.getByRole("link", { name: /Settings/ }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();

  expect(errors).toEqual([]);
});
