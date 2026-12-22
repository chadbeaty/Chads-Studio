import { expect, test } from "@playwright/test";
for (const [path, h] of [["/", /Load your W-2/], ["/rules", "The rules we use"], ["/privacy", /stay with you/], ["/app", /Start your 2025 return/]] as const)
  test(`${path} opens, fits and is locked down`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    const r = await page.goto(path);
    expect(r!.headers()["content-security-policy"]).toContain("connect-src 'self'");
    expect(r!.headers()["x-frame-options"]).toBe("DENY");
    await expect(page.getByRole("heading", { level: 1, name: h })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
