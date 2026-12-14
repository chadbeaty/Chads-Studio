import { expect, test } from "@playwright/test";

for (const path of ["/welcome", "/explore", "/research", "/privacy", "/review", "/activity/ef-freeze-dance", "/does-not-exist"]) {
  test(`${path} renders without errors or sideways scroll`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test("security headers are set", async ({ request }) => {
  const res = await request.get("/research");
  expect(res.headers()["content-security-policy"]).toContain("default-src 'self'");
  expect(res.headers()["permissions-policy"]).toContain("camera=()");
  expect(res.headers()["referrer-policy"]).toBe("no-referrer");
});
