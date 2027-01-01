import { expect, type BrowserContext, type Page } from "@playwright/test";

// Each test comes from its own address, so the brake on repeat senders is tested on purpose and never by accident.
export const ownAddress = (context: BrowserContext) => context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250)).join(".")}` });

export async function signIn(page: Page) {
  await page.goto("/desk");
  await page.getByLabel("Password").fill("only-for-these-tests");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
}
