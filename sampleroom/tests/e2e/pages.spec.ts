import { expect, test } from "@playwright/test";

// Every screen renders with the example workspace, without errors, on a desktop screen.
test("every page renders with example data", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Explore with example data" }).click();
  await expect(page.locator(".stamp").first()).toBeVisible();
  for (const [path, text] of [
    ["/products", "Hard-shell EVA zip case"],
    ["/products/b-eva?niche=n-knit", "Knitters"],
    ["/sourcing?niche=n-film", "Compare quotes for a niche version"],
    ["/sourcing/s-a", "Example Supplier A"],
    ["/studio", "Film photographers"],
    ["/studio?view=posted", "Results"],
    ["/studio?view=working", "Formats, ranked by orders"],
    ["/numbers", "By niche version"],
    ["/settings", "Download backup"],
  ]) {
    await page.goto(path);
    await expect(page.getByText(text).first()).toBeVisible();
  }
  const r = await page.request.get("/api/ai");
  expect(await r.json()).toEqual({ enabled: false, model: null });
  expect(errors).toEqual([]);
});
