import { expect, test, type Page } from "@playwright/test";
import { ownAddress, signIn } from "./help";

test.beforeEach(({ context }) => ownAddress(context));
const FORM = "/free-competitor-ad-analysis";
const SEND = { name: "Request my free analysis" };

async function fill(page: Page, company: string) {
  await page.getByLabel("Your name").fill("Dana Ortiz");
  await page.getByLabel("Work email").fill("dana@example.com");
  await page.getByLabel("Company", { exact: true }).fill(company);
  await page.getByLabel("Company website").fill("ortizskin.com");
  await page.getByLabel("What product or service").fill("Face oil");
}

test("from a link, to the form, to the desk, and gone again", async ({ page }, info) => {
  const company = `Ortiz Skin ${info.project.name} ${Date.now()}`;
  await page.goto("/?from=chicago-group");
  await page.waitForFunction(() => sessionStorage.getItem("pw:came"));
  await page.goto(`${FORM}?plan=pilot`);
  await expect(page.getByText("Pilot", { exact: false }).first()).toBeVisible();
  await fill(page, company);
  await page.getByLabel(/Competitors you watch/).fill("Brand One, Brand Two");
  await page.getByRole("checkbox", { name: "Replace ads that are wearing out" }).check();
  await page.getByRole("checkbox", { name: "Launch a product" }).check();
  await page.getByLabel(/Anything else/).fill("New bottle in March");
  await page.getByRole("button", SEND).click();
  await expect(page).toHaveURL(/\/free-competitor-ad-analysis\/sent$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Got it. Thank you.");

  await signIn(page);
  const row = page.locator(".companies > li", { hasText: company });
  await expect(row).toHaveAttribute("data-new", "true");
  await row.getByRole("link", { name: company }).click();
  await expect(page.getByRole("link", { name: "dana@example.com" })).toBeVisible();
  for (const said of ["chicago-group (landed on /)", "Replace ads that are wearing out. Launch a product. New bottle in March", "Pilot"]) await expect(page.locator(".lead-what").getByText(said, { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Brand Two in the Ad Library" })).toHaveAttribute("href", /facebook\.com\/ads\/library.*Brand%20Two/);

  await page.getByLabel("Where it stands").selectOption("Talking");
  await page.getByLabel("Notes, only for us").fill("Call Friday");
  await page.locator("aside").getByRole("button", { name: "Save", exact: true }).click();
  await expect(async () => {
    await page.reload();
    await expect(page.getByLabel("Notes, only for us")).toHaveValue("Call Friday", { timeout: 1000 });
  }).toPass();
  await expect(page.getByLabel("Where it stands")).toHaveValue("Talking");
  expect(await (await page.request.get("/desk/export")).text()).toContain(company);

  await page.getByText("Delete this company").click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page).toHaveURL(/\/desk$/);
  await expect(page.getByRole("link", { name: company })).toHaveCount(0);
});

test("a mistake is explained next to the box, and nothing typed is lost", async ({ page }) => {
  await page.goto(FORM);
  await fill(page, "Typo Co");
  await page.getByLabel("Company website").fill("not a website");
  await page.getByRole("button", SEND).click();
  await expect(page.getByText("That doesn't look like a web address.")).toBeVisible();
  await expect(page.getByLabel("Company website")).toBeFocused();
  await expect(page.getByLabel("Company", { exact: true })).toHaveValue("Typo Co");
});

test("if saving fails, it says so and keeps what was typed", async ({ page }) => {
  await page.route("**/api/leads", (r) => r.abort());
  await page.goto(FORM);
  await fill(page, "Offline Co");
  await page.getByRole("button", SEND).click();
  await expect(page.getByText("That didn't send.")).toBeVisible();
  await expect(page.getByLabel("Company", { exact: true })).toHaveValue("Offline Co");
  await expect(page.getByRole("button", SEND)).toBeEnabled();
});

test("the form still works with scripts switched off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await ownAddress(context);
  const page = await context.newPage();
  await page.goto(FORM);
  await fill(page, "No Script Co");
  await page.getByRole("checkbox", { name: "Launch a product" }).check();
  await page.getByRole("button", SEND).click();
  await expect(page).toHaveURL(/\/free-competitor-ad-analysis\/sent$/);
  await context.close();
});

test("the desk stays private", async ({ page, request }) => {
  for (const path of ["/desk/export", "/desk/file?key=files/x/1.png", "/desk/file?key=leads/x.json", "/desk/video?id=x"]) expect((await request.get(path)).status(), path).toBe(404);
  expect((await request.put("/desk/video?id=x&n=0", { data: "x" })).status()).toBe(404);
  for (const path of ["/desk/new", "/desk/2027-01-01T000000-00000000", "/desk/2027-01-01T000000-00000000/preview"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/desk$/);
  }
  await expect(page.locator(".companies")).toHaveCount(0);
  await page.getByLabel("Password").fill("a guess");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That's not the password.")).toBeVisible();
});

test("floods are turned away", async ({ playwright, baseURL }) => {
  const from = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { "x-forwarded-for": `10.8.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`, accept: "application/json" } });
  const codes: number[] = [];
  for (let i = 0; i < 8; i++) codes.push((await from.post("/api/leads", { multipart: { name: "A", email: "nope", company: "Flood Co", website: "x.com", sells: "x" } })).status());
  expect(codes.at(0)).toBe(422);
  expect(codes.at(-1)).toBe(429);
});

test("taps are counted by name only, never with what was typed", async ({ page }) => {
  await page.goto(FORM);
  await page.waitForFunction(() => "pwEvents" in window);
  await page.getByLabel("Work email").fill("private@example.com");
  expect(await page.evaluate(() => (window as unknown as { pwEvents: string[] }).pwEvents)).toEqual(["form-start"]);
});
