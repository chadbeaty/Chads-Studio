import { expect, test, type Page } from "@playwright/test";

async function noSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

/** Plays a What If? or Chaos scenario to the end, picking the first open option each time. */
async function playDecisions(page: Page, offRecordAt = -1) {
  for (let i = 0; i < 6; i++) {
    const next = page.getByRole("button", { name: /^Make the call|^Choose a move/ });
    if (!(await next.isVisible().catch(() => false))) break;
    await page.locator("fieldset button:not([disabled])").first().click();
    if (i === offRecordAt) await page.getByRole("button", { name: /Go off the record/ }).click();
    await page.getByRole("button", { name: /^Make the call/ }).click();
    const go = page.getByRole("button", { name: /Next decision|Read the front page/ });
    await expect(go).toBeVisible();
    const label = (await go.textContent()) ?? "";
    await go.click();
    if (/front page/.test(label)) break;
  }
}

test("a first-time player finishes a game from the home page in a few taps", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("link", { name: /Play your first game/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Choose your character" }).click();
  await page.getByRole("button", { name: /^Play as/ }).click();
  await noSidewaysScroll(page);
  await playDecisions(page, 1);
  await expect(page.getByText("The Morning Record").first()).toBeVisible();
  await expect(page.getByText("THE SCORE")).toBeVisible();
  await expect(page.getByText("Sworn In")).toBeVisible();
  await expect(page.getByText(/We won.t make numbers up/)).toBeVisible();
  await noSidewaysScroll(page);
  // Progress shows on the profile.
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByText("Sworn In")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a game left half-way picks up where it stopped", async ({ page }) => {
  await page.goto("/play/iran-endgame");
  await page.getByRole("button", { name: "Choose your character" }).click();
  await page.getByRole("button", { name: /^Play as/ }).click();
  await page.locator("fieldset button:not([disabled])").first().click();
  await page.getByRole("button", { name: /^Make the call/ }).click();
  await page.getByRole("button", { name: "Next decision" }).click();
  await expect(page.getByLabel("Decision 2 of 5")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(/Continue/).first()).toBeVisible();
  await page.goto("/play/iran-endgame");
  await expect(page.getByLabel("Decision 2 of 5")).toBeVisible();
});

test("a conspiracy case: follow a lead, connect evidence, check it, make the call", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/play/missing-trillion");
  await page.getByRole("button", { name: "Open the file" }).click();
  await expect(page.getByText("OFFICIAL STORY")).toBeVisible();
  await page.locator('h3:has-text("LEADS") + div button').first().click();
  await expect(page.getByText("LEAD FOLLOWED")).toBeVisible();
  await page.getByRole("tab", { name: /Light table/ }).click();
  await page.getByRole("button", { name: "Pick", exact: true }).first().click();
  await page.getByRole("button", { name: "Pick", exact: true }).first().click();
  await page.getByRole("button", { name: "Connect these two" }).click();
  await expect(page.getByText(/connection|dead end/).first()).toBeVisible();
  // Open a file and send it to the lab.
  await page.locator("[data-ev] button").first().click();
  await expect(page.getByText(/NOT A REAL DOCUMENT/)).toBeVisible();
  await page.getByRole("button", { name: /Send to the lab/ }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("tab", { name: "Make the call" }).click();
  await page.locator("fieldset, [role=radiogroup]").first().getByRole("radio").nth(1).click();
  await page.locator("button[aria-pressed]").filter({ hasText: /unchecked|Confirmed|Strong|Weak|Misleading|Planted|Unreliable/ }).first().click();
  await page.getByRole("button", { name: "Go to print" }).click();
  await expect(page.getByText("The Morning Record").first()).toBeVisible();
  await expect(page.getByText("YOUR CALL")).toBeVisible();
  await noSidewaysScroll(page);
  expect(errors).toEqual([]);
});

test("Today's Crisis is the same fixed setup and counts once", async ({ page }) => {
  await page.goto("/daily");
  await page.getByRole("link", { name: /Play today.s crisis/ }).click();
  await expect(page).toHaveURL(/daily=1/);
  await expect(page.getByText("TODAY'S CRISIS", { exact: true })).toBeVisible();
  const isCase = await page.getByRole("button", { name: "Open the file" }).isVisible();
  if (isCase) {
    await page.getByRole("button", { name: "Open the file" }).click();
    await page.getByRole("tab", { name: "Make the call" }).click();
    await page.locator("button[aria-pressed]").filter({ hasText: /unchecked/ }).first().click();
    await page.getByRole("button", { name: "Go to print" }).click();
  } else {
    await expect(page.getByText(/Everyone plays today as/)).toBeVisible();
    await page.getByRole("button", { name: /^Play as/ }).click();
    await playDecisions(page);
  }
  await expect(page.getByText("DAILY CRISIS EDITION").first()).toBeVisible();
  await page.goto("/daily");
  await expect(page.getByText("YOU FILED")).toBeVisible();
});

test("a player writes a scenario and test-plays it", async ({ page }) => {
  await page.goto("/create");
  await page.getByPlaceholder("The Great Summit Mix-up").fill("Summit Shoes");
  await page.getByPlaceholder(/Two leaders, one microphone/).fill("Two leaders, one pair of shoes.");
  await page.getByPlaceholder(/Set the scene/).fill("The shoes were left outside the door. Only one pair came back.");
  await page.getByPlaceholder(/Get out of the summit/).fill("Leave with a deal and both shoes.");
  const heads = page.getByPlaceholder("Headline: what just happened");
  const bodies = page.getByPlaceholder(/The situation, in a few sentences/);
  for (let i = 0; i < 3; i++) {
    await heads.nth(i).fill(`Shoe crisis, part ${i + 1}`);
    await bodies.nth(i).fill("{them} is wearing your shoes. Cameras are rolling.");
  }
  const labels = page.getByPlaceholder("The move, in a few words");
  for (let i = 0; i < (await labels.count()); i++) {
    await labels.nth(i).fill(`Move ${i + 1}`);
    await page.getByPlaceholder("One sentence on what it means").nth(i).fill("Bold, barefoot diplomacy.");
    await page.getByPlaceholder("What happens right after").nth(i).fill("The room goes very quiet.");
    await page.getByRole("button", { name: "Raise World stability" }).nth(i).click();
  }
  for (let i = 0; i < 3; i++) {
    await page.getByPlaceholder("Ending name").nth(i).fill(`Ending ${i + 1}`);
    await page.getByPlaceholder(/Front-page headline/).nth(i).fill(`I DID THING ${i + 1}.`);
    await page.getByPlaceholder("How the story ends").nth(i).fill("And that was that, more or less.");
  }
  await expect(page.getByText("Everything checks out.")).toBeVisible();
  await page.getByRole("button", { name: "Test play it" }).click();
  await expect(page.getByText("TEST PLAY · NOT SAVED")).toBeVisible();
  await playDecisions(page);
  await expect(page.getByText(/^Score \d+/)).toBeVisible();
});
