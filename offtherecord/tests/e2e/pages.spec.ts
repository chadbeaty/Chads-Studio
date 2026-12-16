import { expect, test } from "@playwright/test";

for (const path of ["/", "/play", "/play?mode=chaos", "/play/leader-swap", "/play/who-runs-the-world", "/daily", "/community", "/create", "/profile", "/about", "/signin", "/admin", "/r/iran-endgame/accord?s=900&c=trump", "/does-not-exist"]) {
  test(`${path} renders without errors or sideways scroll`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test("a shared link can't put words on the front page", async ({ page }) => {
  const res = await page.goto("/r/iran-endgame/<script>alert(1)</script>?s=9");
  expect(res?.status()).toBe(404);
  await page.goto("/r/iran-endgame/accord?s=99999999");
  await expect(page.getByText("99999", { exact: true })).toBeVisible();
});

test("security headers are set and the API refuses when offline", async ({ request }) => {
  const res = await request.get("/about");
  expect(res.headers()["content-security-policy"]).toContain("default-src 'self'");
  expect(res.headers()["x-frame-options"]).toBe("DENY");
  const run = await request.post("/api/runs", { data: { run: {}, anon: "x" } });
  expect(run.status()).toBe(503);
  const admin = await request.get("/api/admin/overview");
  expect(admin.status()).toBe(503);
});

test("link-preview images render", async ({ request }) => {
  for (const path of ["/r/iran-endgame/accord/opengraph-image", "/icon", "/apple-icon"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"], path).toContain("image/png");
  }
});
