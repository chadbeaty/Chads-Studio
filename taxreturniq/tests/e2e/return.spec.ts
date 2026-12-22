import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

const PASS = "lantern orbit maple river", docs = "tests/fixtures/docs/";
/** Every page load: nothing may talk to another site, break the security policy or crash. */
test.beforeEach(async ({ page, baseURL }) => {
  const bad: string[] = [];
  page.on("request", (r) => { if (!r.url().startsWith(baseURL!) && !/^(blob|data):/.test(r.url())) bad.push("outside: " + r.url()); });
  page.on("console", (m) => { if (m.type() === "error") bad.push(m.text()); });
  page.on("pageerror", (e) => bad.push(String(e)));
  (page as Page & { bad?: string[] }).bad = bad;
});
test.afterEach(({ page }) => { expect((page as Page & { bad?: string[] }).bad).toEqual([]); });

async function start(page: Page) {
  await page.goto("/app");
  await page.getByLabel("Pick a passphrase").fill(PASS);
  await page.getByLabel("Type it again").fill(PASS);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByTestId("recovery")).toHaveText(/^([A-Z2-9]{5}-){4}[A-Z2-9]{5}$/);
  await page.getByLabel("I saved it somewhere safe").check();
  await page.getByRole("button", { name: "Start my return" }).click();
  await expect(page.getByRole("heading", { name: "Your 2025 return" })).toBeVisible();
}
const next = (page: Page) => page.getByRole("button", { name: "Save and continue" }).click();
const pick = (page: Page, q: string | RegExp, a: string) => page.getByRole("group", { name: q }).getByLabel(a, { exact: true }).check();
const heading = (page: Page, name: string | RegExp) => expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

test("a W-2 PDF becomes a finished return", async ({ page }) => {
  test.setTimeout(120_000);
  await start(page);
  await page.getByTestId("next").click();
  await page.getByTestId("files").setInputFiles(docs + "w2-irs-fillable.pdf");
  await heading(page, "Check your W-2");
  await expect(page.getByLabel("Box 1 Wages")).toHaveValue("48210.33");
  await expect(page.locator(".sheet canvas")).toBeVisible();
  await page.getByRole("button", { name: "These numbers are right" }).click();
  await expect(page.getByTestId("amount")).toContainText("$");

  await page.getByTestId("next").click();
  await heading(page, "First, about you");
  await next(page);
  await expect(page.getByText("Needs an answer").first()).toBeVisible();
  await page.getByLabel("First name").fill("Dana Q"); await page.getByLabel("Last name").fill("Sample"); await page.getByLabel("Date of birth").fill("1990-04-02");
  await pick(page, /Social Security number that lets you work/, "Yes");
  await page.getByLabel("Social Security number (optional)").fill("900-11-0001");
  await next(page);
  await heading(page, /married on December 31/); await page.getByLabel("Single").check(); await next(page);
  await heading(page, "Who counted on you?"); await page.getByRole("button", { name: "Nobody depended on me" }).click();
  await heading(page, "Overtime and tips");
  await pick(page, /over 40 hours/, "Yes");
  await expect(page.getByLabel(/Overtime at Acme/)).toHaveValue("1240.50");
  await pick(page, /Did you get tips/, "No"); await next(page);
  await heading(page, /spend money on/); await next(page);
  await heading(page, "Payments to the IRS"); await pick(page, /send the IRS money/, "No"); await next(page);
  await heading(page, "Anything else going on?"); await next(page);
  await heading(page, "Where you live");
  await page.getByLabel("Street address").fill("12 Placeholder Lane"); await page.getByLabel("City").fill("Anytown"); await page.getByLabel("State", { exact: true }).selectOption("OH"); await page.getByLabel("ZIP code").fill("45000");
  await pick(page, /live in the U.S./, "Yes"); await next(page);
  await heading(page, /filed for 2025/); await pick(page, /already send in/, "No"); await next(page);
  await expect(page.getByRole("heading", { name: "Read it over" })).toBeVisible();
  // 48,210 − 15,750 − 1,241 of overtime = 31,219. Tax Table row 31,200–31,250: 3,509. 4,120 − 3,509 = 611.
  await expect(page.getByTestId("amount")).toHaveText("$611.00");

  await page.getByRole("link", { name: "Forms", exact: true }).click();
  const got = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the whole return" }).click();
  const pdf = await PDFDocument.load(await readFile((await (await got).path())!));
  expect(pdf.getPageCount()).toBe(4);
  await page.getByText("Total income tax withheld").or(page.getByText("Total tax", { exact: true })).first().click();

  await page.getByRole("link", { name: "Guide", exact: true }).click();
  await expect(page.getByText("•••-••-0001")).toBeHidden();
  await page.getByRole("checkbox").first().check();
  await expect(page.getByText(/^1 of \d+ entered/)).toBeVisible();
  await page.getByRole("link", { name: "Savings", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Overtime deduction" })).toBeVisible();

  // Nothing readable is on the disk, and a reload locks it.
  const raw = await page.evaluate(async () => { const d = await new Promise<IDBDatabase>((ok) => { const r = indexedDB.open("taxreturniq"); r.onsuccess = () => ok(r.result); }); const all = await new Promise<Array<{ data: Uint8Array }>>((ok) => { const r = d.transaction("sealed").objectStore("sealed").getAll(); r.onsuccess = () => ok(r.result); }); d.close(); return all.map((x) => new TextDecoder("latin1").decode(x.data)).join("") + JSON.stringify(localStorage) + JSON.stringify(sessionStorage); });
  expect(raw.length).toBeGreaterThan(1000);
  for (const secret of ["900110001", "48210", "Sample", "%PDF"]) expect(raw).not.toContain(secret);
  await page.reload();
  await page.getByLabel("Passphrase").fill("wrong wrong wrong"); await page.getByRole("button", { name: "Unlock" }).click();
  await expect(page.getByText("doesn’t open it")).toBeVisible();
  await heading(page, "Unlock your return");
  await page.getByLabel("Passphrase", { exact: true }).fill(PASS); await page.getByRole("button", { name: "Unlock" }).click();
  await page.goto("/app"); await page.getByLabel("Passphrase").fill(PASS); await page.getByRole("button", { name: "Unlock" }).click();
  await expect(page.getByTestId("amount")).toHaveText("$611.00");
});

test("a phone photo of a W-2 is read, and shaky numbers wait for a person", async ({ page }) => {
  test.setTimeout(180_000);
  await start(page);
  await page.goto("/app"); await page.getByLabel("Passphrase").fill(PASS); await page.getByRole("button", { name: "Unlock" }).click();
  await page.getByTestId("next").click();
  await page.getByTestId("files").setInputFiles(docs + "w2-photo.jpg");
  await expect(page.getByRole("heading", { level: 1, name: "Check your W-2" })).toBeVisible({ timeout: 120_000 });
  for (const [l, v] of [["Box 1 Wages", "48210.33"], ["Box 2 Federal tax withheld", "4120.00"], ["Box 4 Social Security tax", "3175.04"], ["Box 6 Medicare tax", "742.55"]]) await expect(page.getByLabel(l, { exact: true })).toHaveValue(v);
  const look = page.getByRole("button", { name: "It’s right" }), n = await look.count();
  if (n) { await page.getByRole("button", { name: "These numbers are right" }).click(); await expect(page.getByText(/still need/)).toBeVisible(); }
  for (let i = 0; i < n; i++) await look.first().click();
  await page.getByRole("button", { name: "These numbers are right" }).click();
  await expect(page.getByTestId("amount")).toContainText("$");
});

test("the made-up person works end to end and saves nothing", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Try it with a made-up W-2" }).click();
  await expect(page.getByRole("heading", { name: "Check your W-2" })).toBeVisible();
  await page.getByTestId("next").click();
  await page.getByRole("button", { name: "These numbers are right" }).click();
  await page.getByTestId("next").click();
  await heading(page, "Overtime and tips");
  await pick(page, /over 40 hours/, "Yes");
  await expect(page.getByLabel(/^Overtime at/)).toHaveValue("1860.00");
  await page.getByLabel("Only the extra half").check();
  await pick(page, /Did you get tips/, "No"); await next(page);
  await expect(page.getByRole("heading", { name: "Read it over" })).toBeVisible();
  for (const [tab, h] of [["Papers", "Your papers"], ["Savings", "Your savings"], ["Forms", "Your forms"], ["Guide", "Move it to TaxSlayer"]]) {
    await page.getByRole("link", { name: tab, exact: true }).click(); await heading(page, h);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await page.reload();
  await heading(page, "Start your 2025 return");
});

test("a backup opens after everything is erased", async ({ page }) => {
  await start(page);
  await page.getByRole("link", { name: "Settings" }).click();
  const got = page.waitForEvent("download"); await page.getByRole("button", { name: "Download a backup" }).click();
  const path = await (await got).path();
  await page.getByLabel("Type ERASE to confirm").fill("ERASE"); await page.getByRole("button", { name: "Erase my return" }).click();
  await heading(page, "Start your 2025 return");
  await page.getByLabel("Open a backup").setInputFiles(path!);
  await heading(page, "Unlock your return");
  await page.getByLabel("Passphrase", { exact: true }).fill(PASS); await page.getByRole("button", { name: "Unlock" }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
});

test("every question screen opens and fits a phone", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Try it with a made-up W-2" }).click();
  await expect(page.getByRole("heading", { name: "Check your W-2" })).toBeVisible();
  await page.getByTestId("next").click(); await page.getByRole("button", { name: "These numbers are right" }).click();
  // Type in a few papers so their questions show up.
  for (const [name, box, code] of [["1099-R", "Box 1 Gross distribution", "1"], ["1099-G", "Box 2 State or local tax refund", ""], ["1099-B", "Box 1d Short-term, cost reported to IRS: proceeds", ""]]) {
    await page.getByRole("link", { name: "Papers", exact: true }).click();
    await page.getByText("Type one in instead").click();
    await page.getByLabel("Kind of form").selectOption({ label: await page.locator("option", { hasText: name + ":" }).first().innerText() });
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.getByLabel(box, { exact: true }).fill("1000");
    if (code) { await page.getByLabel("Box 2a Taxable amount", { exact: true }).fill("1000"); await page.getByLabel(/Distribution code/).fill(code); await page.getByLabel(/IRA\/SEP/).check(); }
    if (name === "1099-G") await page.getByLabel("Box 1 Unemployment", { exact: true }).fill("0");
    await page.getByRole("button", { name: "These numbers are right" }).click();
  }
  await page.getByRole("link", { name: /spend money on/ }).click();
  for (const b of await page.getByRole("checkbox").all()) await b.check();
  await next(page);
  await page.getByRole("link", { name: "Anything else going on?" }).click();
  await page.getByLabel(/Gambling wins, jury pay/).check(); await page.getByLabel(/freelance/).check(); await next(page);
  const seen = new Set<string>();
  for (let i = 0; i < 30; i++) {
    await page.getByRole("link", { name: "Return", exact: true }).click();
    await heading(page, /2025 return$/);
    const links = page.locator('a[href*="/app/questions?g="]'), hrefs = await links.evaluateAll((a) => a.map((x) => x.getAttribute("href")!)), href = hrefs.find((h) => !seen.has(h));
    if (!href) break;
    seen.add(href);
    await page.locator(`a[href="${href}"]`).click();
    await expect(page.locator("main h1")).toBeVisible();
    const add = page.getByRole("button", { name: /^Add a/ });
    if (await add.count()) await add.click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), href).toBeLessThanOrEqual(0);
  }
  expect(seen.size).toBeGreaterThan(14);
  await page.getByRole("link", { name: "Return", exact: true }).click();
  await expect(page.getByRole("heading", { name: "This one needs a professional" })).toBeVisible();
});
