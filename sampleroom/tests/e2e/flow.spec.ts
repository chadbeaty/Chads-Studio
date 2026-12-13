import { expect, test } from "@playwright/test";

// The whole loop on a phone: product → niche version → supplier quote → daily concepts → order → verdict.
test("a product goes from idea to its first verdict", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "One proven product. Many niche versions." })).toBeVisible();
  await page.getByRole("link", { name: "Add your first product" }).click();

  await page.getByLabel("Product (generic name)").fill("Silicone cable organiser");
  await page.getByLabel("Typical retail price ($)").fill("12");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Silicone cable organiser").first()).toBeVisible();

  // IP tripwire
  await page.getByLabel("Niche", { exact: true }).fill("Marvel fans");
  await expect(page.getByText(/protected name/).first()).toBeVisible();
  await page.getByLabel("Niche", { exact: true }).fill("Hairstylists");
  await page.getByLabel("Who exactly (plural)").last().fill("hairstylists");
  await page.getByLabel("Their problem").fill("tangled dryer and iron cords at the station");
  await page.getByLabel("What you'd change").fill("heat-safe clips sized for dryer cords");
  await page.getByRole("button", { name: /Insert card/ }).click();
  await page.getByRole("button", { name: /Add or swap a part/ }).click();
  await page.getByLabel("Planned price ($)").fill("19");
  await page.getByRole("button", { name: "Add niche version" }).click();

  const niche = page.locator("details#" + (await page.locator("details[id^=niche-]").first().getAttribute("id")));
  await expect(niche.getByText(/Launch with the no-MOQ changes first/)).toBeVisible();
  await niche.getByLabel("Stage").selectOption("live");
  await niche.getByLabel("Shopify product name contains").fill("Stylist Cord");
  await niche.getByRole("button", { name: "Save changes" }).click();

  // Supplier + quote
  await page.goto("/sourcing");
  await page.getByRole("button", { name: "Add a supplier" }).click();
  await page.getByLabel("Supplier name").fill("Test Supplier");
  await page.getByRole("button", { name: "Save supplier" }).click();
  await expect(page.getByRole("heading", { name: "Test Supplier" })).toBeVisible();
  await page.getByLabel("New quote for").selectOption({ label: "Hairstylists" });
  await page.getByRole("button", { name: "Start quote" }).click();
  await page.getByLabel("Unit cost ($)").fill("1.8");
  await page.getByLabel("Shipping per unit ($)").fill("3.5");
  await page.getByLabel("MOQ (1 = none)").fill("300");
  await page.getByRole("button", { name: "Save quote" }).click();
  await expect(page.getByText(/profit per unit/)).toBeVisible();
  await page.getByRole("button", { name: "Use for Hairstylists" }).click();

  // Negotiation drafter
  await page.getByText("Draft a message to Test Supplier").click();
  await page.getByRole("button", { name: "Ask for a lower MOQ" }).click();
  await expect(page.locator(".message")).toContainText("300 pcs is too many");
  await page.getByRole("button", { name: /I sent it/ }).click();
  await expect(page.getByText("Negotiating").first()).toBeVisible();

  // Studio: today's concepts
  await page.goto("/studio");
  const cards = page.locator("article.card-index");
  await expect(cards).toHaveCount(6);
  await cards.first().getByRole("button", { name: "Posted it" }).click();
  await cards.first().getByRole("button", { name: "Save" }).click();
  await expect(cards.first().getByText(/Posted/)).toBeVisible();

  // Numbers: an order, then the verdict
  await page.goto("/numbers");
  await page.getByLabel("Version").first().selectOption({ label: "Hairstylists" });
  await page.getByRole("button", { name: "Add order" }).click();
  await expect(page.getByRole("cell", { name: "Hairstylists" }).first()).toBeVisible();
  await expect(page.locator(".stamp", { hasText: "Keep testing" }).first()).toBeVisible();

  // Survives a reload (saved in the browser)
  await page.reload();
  await expect(page.getByText("$19.00").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("a research pack link adds its products", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/settings?add=/packs/2026-12-13-top3.json");
  await expect(page.getByRole("heading", { name: /the 3 to test first/ })).toBeVisible();
  await page.getByRole("button", { name: "Add to my workspace" }).click();
  await expect(page.getByText("Added 3 products, 3 niche versions.")).toBeVisible();
  await page.getByRole("link", { name: "See the products" }).click();
  await expect(page.getByText("Hand-crank solar emergency radio").first()).toBeVisible();
  await expect(page.getByText("Ultra-thin under-pillow Bluetooth speaker").first()).toBeVisible();
  await expect(page.getByText("Heated desk pad (mouse and keyboard mat)").first()).toBeVisible();
  // adding again does nothing
  await page.goto("/settings?add=/packs/2026-12-13-top3.json");
  await page.getByRole("button", { name: "Add to my workspace" }).click();
  await expect(page.getByText(/nothing new/)).toBeVisible();
  expect(errors).toEqual([]);
});
