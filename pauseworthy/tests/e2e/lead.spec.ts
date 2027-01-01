import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "only-for-these-tests";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

// Each test comes from its own address, so the brake on repeat senders is tested on purpose and never by accident.
test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250)).join(".")}` });
});

async function fill(page: Page, company: string) {
  await page.getByLabel("Your name").fill("Dana Ortiz");
  await page.getByLabel("Work email").fill("dana@example.com");
  await page.getByLabel("Business name").fill(company);
  await page.getByLabel("What do you sell?").fill("Roof repair and gutters");
}
async function signIn(page: Page) {
  await page.goto("/desk");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
}

test("from an ad, to the form, to the private page, and gone again", async ({ page }, info) => {
  const company = `Ortiz Roofing ${info.project.name} ${Date.now()}`;
  await page.goto("/?from=chicago-group");
  await page.waitForFunction(() => sessionStorage.getItem("pw:came"));
  await page.goto("/work");
  await page.locator("#roof-leak").getByRole("link", { name: "Get ideas like this one" }).click();
  await expect(page.getByText("You liked the roof repair ad.")).toBeVisible();
  await expect(page.getByLabel("Closest industry")).toHaveValue("home-services");
  await fill(page, company);
  await page.getByLabel(/Website/).fill("ortizroofing.com");
  await page.getByLabel(/Product photos/).setInputFiles({ name: "roof.png", mimeType: "image/png", buffer: PNG });
  await page.getByRole("button", { name: "Send me my ad ideas" }).click();
  await expect(page).toHaveURL(/\/free-ad-concepts\/sent$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Got it. Thank you.");

  await signIn(page);
  const lead = page.locator(".leads > li", { hasText: company });
  await expect(lead.getByRole("link", { name: "dana@example.com" })).toBeVisible();
  await expect(lead.getByText("chicago-group (landed on /)")).toBeVisible();
  await expect(lead.locator("dd", { hasText: "Roof repair" }).last()).toBeVisible();
  const photo = await page.request.get((await lead.getByRole("link", { name: "roof.png" }).getAttribute("href"))!);
  expect([photo.status(), photo.headers()["content-type"]]).toEqual([200, "image/png"]);

  await lead.getByLabel("Status").selectOption("Talking");
  await lead.getByLabel("Notes").fill("Call Friday");
  await lead.getByRole("button", { name: "Save" }).click();
  await expect(lead).not.toHaveAttribute("data-new");
  await page.reload();
  await expect(lead.getByLabel("Notes")).toHaveValue("Call Friday");
  await expect(lead.getByLabel("Status")).toHaveValue("Talking");
  expect(await (await page.request.get("/desk/export")).text()).toContain(company);

  await lead.getByText("Delete this lead").click();
  await lead.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(lead).toHaveCount(0);
});

test("a mistake is explained next to the box, and nothing typed is lost", async ({ page }) => {
  await page.goto("/free-ad-concepts?plan=growth");
  await expect(page.getByText("You're looking at Growth.")).toBeVisible();
  await fill(page, "Typo Co");
  await page.getByLabel("Closest industry").selectOption("other");
  await page.getByLabel(/Website/).fill("not a website");
  await page.getByRole("button", { name: "Send me my ad ideas" }).click();
  await expect(page.getByText("That doesn't look like a web address.")).toBeVisible();
  await expect(page.getByLabel(/Website/)).toBeFocused();
  await expect(page.getByLabel("Business name")).toHaveValue("Typo Co");
});

test("if saving fails, it says so and keeps what was typed", async ({ page }) => {
  await page.route("**/api/leads", (r) => r.abort());
  await page.goto("/free-ad-concepts");
  await fill(page, "Offline Co");
  await page.getByLabel("Closest industry").selectOption("other");
  await page.getByRole("button", { name: "Send me my ad ideas" }).click();
  await expect(page.getByText("That didn't send.")).toBeVisible();
  await expect(page.getByLabel("Business name")).toHaveValue("Offline Co");
  await expect(page.getByRole("button", { name: "Send me my ad ideas" })).toBeEnabled();
});

test("the form still works with scripts switched off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, extraHTTPHeaders: { "x-forwarded-for": `10.9.9.${Math.floor(Math.random() * 250)}` } });
  const page = await context.newPage();
  await page.goto("/free-ad-concepts");
  await fill(page, "No Script Co");
  await page.getByLabel("Closest industry").selectOption("other");
  await page.getByRole("button", { name: "Send me my ad ideas" }).click();
  await expect(page).toHaveURL(/\/free-ad-concepts\/sent$/);
  await context.close();
});

test("the private page stays private", async ({ page, request }) => {
  for (const path of ["/desk/export", "/desk/file?key=files/x/1.png", "/desk/file?key=leads/x.json"]) expect((await request.get(path)).status(), path).toBe(404);
  await page.goto("/desk");
  await expect(page.locator(".leads")).toHaveCount(0);
  await page.getByLabel("Password").fill("a guess");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That's not the password.")).toBeVisible();
});

test("bad files and floods are turned away", async ({ request }) => {
  const from = { "x-forwarded-for": `10.8.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`, accept: "application/json" };
  const lead = { name: "A", email: "a@example.com", company: "Flood Co", sells: "x", industry: "other" };
  const bad = await request.post("/api/leads", { headers: from, multipart: { ...lead, files: { name: "photo.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<script>alert(1)</script>") } } });
  expect([bad.status(), (await bad.json()).errors.files]).toEqual([422, expect.stringContaining("JPG, PNG")]);
  const codes = [];
  for (let i = 0; i < 7; i++) codes.push((await request.post("/api/leads", { headers: from, multipart: { ...lead, email: "nope" } })).status());
  expect(codes.at(0)).toBe(422);
  expect(codes.at(-1)).toBe(429);
});

test("taps are counted by name only, never with what was typed", async ({ page }) => {
  await page.goto("/free-ad-concepts");
  await page.waitForFunction(() => "pwEvents" in window);
  await page.getByLabel("Work email").fill("private@example.com");
  const events = await page.evaluate(() => (window as unknown as { pwEvents: string[] }).pwEvents);
  expect(events).toEqual(["form-start"]);
});
