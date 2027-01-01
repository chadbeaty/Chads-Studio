import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ownAddress, signIn } from "./help";

test.beforeEach(({ context }) => ownAddress(context));

// Not a playable film, just the first bytes of one and enough after them to need two pieces.
const VIDEO = Buffer.concat([Buffer.from("\0\0\0\x20ftypisom"), Buffer.alloc(3_600_000, 7)]);

test("find a company, build the report, share it, and hear back", async ({ page, browser }, info) => {
  test.slow();
  const company = `Example Skin ${info.project.name} ${Date.now()}`;
  await signIn(page);
  await page.getByRole("link", { name: "Add a company" }).click();
  await page.getByLabel("Company", { exact: true }).fill(company);
  await page.getByLabel("Who to write to").fill("Dana Ortiz");
  await page.getByLabel("Their work email").fill("not an email");
  await page.getByRole("button", { name: "Add them" }).click();
  await expect(page.locator("#email-bad")).toBeVisible();
  await expect(page.getByLabel("Company", { exact: true })).toHaveValue(company);
  await page.getByLabel("Their work email").fill("dana@example.com");
  await page.getByRole("button", { name: "Add them" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(company);
  await page.getByLabel("Notes, only for us").fill("They seem keen");
  await page.locator("aside").getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.locator("aside").getByRole("button", { name: "Save", exact: true })).toBeEnabled();

  // Half done can be saved, but not shared.
  await page.getByRole("button", { name: "Make the private link" }).click();
  await expect(page.getByText("Saved, but it isn't ready to share yet.")).toBeVisible();
  await expect(page.getByLabel("The private link")).toHaveCount(0);

  const ads = [["Brand One", "Day 1 to day 28", "Before and after", "2026-06-01"], ["Brand Two", "My skin before this", "Before and after", "2026-08-10"], ["Brand Three", "A dermatologist reacts", "White coat", "2026-10-02"]];
  for (const [i, [brand, line, idea, started]] of ads.entries()) {
    const ad = page.getByRole("group", { name: `Ad ${i + 1}` });
    await ad.getByLabel("Brand").fill(brand);
    await ad.getByLabel("What it opens with").fill(line);
    await ad.getByLabel("The idea behind it").fill(idea);
    await ad.getByLabel("Started running").fill(started);
    await ad.getByLabel("Link to the ad").fill(`https://www.facebook.com/ads/library/?id=${i}`);
  }
  await page.getByLabel(/What you noticed/).fill("Two of the three lead with a face.\nNobody shows the label.");
  await page.getByLabel(/The gap/).fill("Nobody shows what's in the bottle.");
  for (const name of ["First idea", "Second idea", "Third idea"]) {
    const idea = page.getByRole("group", { name });
    await idea.getByLabel("Opening line").fill(`${name}: read the back.`);
    await idea.getByLabel("The shot").fill("The label, close up.");
    await idea.getByLabel("The ask").fill("See what's in ours.");
    await idea.getByLabel("Why it could work").fill("Anyone can check it at home.");
  }
  await page.getByLabel("Video file").setInputFiles({ name: "notes.mp4", mimeType: "video/mp4", buffer: Buffer.from("<script>") });
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  await expect(page.getByText("That file isn't an MP4 or WebM video.")).toBeVisible();
  await page.getByLabel("Video file").setInputFiles({ name: "sample.mp4", mimeType: "video/mp4", buffer: VIDEO });
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  await expect(page.getByText("There's a video on this report.")).toBeVisible();
  await page.getByRole("button", { name: "Make the private link" }).click();
  const link = await page.getByLabel("The private link").inputValue();
  await expect(page.getByLabel("Email subject")).toHaveValue("What Brand One and Brand Two keep running");
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(new RegExp(link));
  await expect(page.getByText("Nobody's opened it yet.")).toBeVisible();
  const axe = async (p: typeof page) => expect((await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  // Next.js swaps the title a few hundredths of a second after the page when a save reloads it, so wait for the right one.
  await expect(page).toHaveTitle("Company");
  await axe(page);

  // A prospect, on their own device, with no sign-in.
  const theirs = await browser.newContext(info.project.use);
  await ownAddress(theirs);
  const them = await theirs.newPage();
  const res = await them.goto(link);
  expect([res!.headers()["x-robots-tag"], res!.headers()["referrer-policy"]]).toEqual([expect.stringContaining("noindex"), "no-referrer"]);
  await expect(them.getByRole("heading", { level: 1 })).toHaveText(`What ${company}’s competitors keep running`);
  await expect(them.getByRole("link", { name: "Day 1 to day 28" })).toHaveAttribute("href", "https://www.facebook.com/ads/library/?id=0");
  for (const secret of ["They seem keen", "dana@example.com"]) expect(await them.content()).not.toContain(secret);
  expect(await them.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(them).toHaveTitle(`Competitor ads, for ${company} | Pauseworthy`);
  await axe(them);
  const clip = await them.request.get(`${link}/video`, { headers: { range: "bytes=3500000-" } });
  expect([clip.status(), clip.headers()["content-type"], (await clip.body()).length]).toEqual([206, "video/mp4", VIDEO.length - 3_500_000]);
  await them.getByRole("button", { name: "Yes, let's talk" }).click();
  await expect(them.getByText("Got it.")).toBeVisible();

  await expect(async () => {
    await page.reload();
    await expect(page.getByText("They read the report and asked to talk.")).toBeVisible({ timeout: 1000 });
    await expect(page.getByText("Opened once.")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByLabel("Where it stands")).toHaveValue("Talking");

  // Our own look doesn't count. A change shows up at the same address. Turning it off kills it.
  await page.goto(`${link}?me`, { waitUntil: "networkidle" });
  await page.goBack();
  await page.getByLabel(/The gap/).fill("A better line.");
  await page.getByRole("button", { name: "Save and update the private page" }).click();
  await expect(page.getByText("Saved. The private page is updated.")).toBeVisible();
  await them.reload();
  await expect(them.getByText("A better line.")).toBeVisible();
  await expect(page.getByText("Opened once.")).toBeVisible();
  await page.getByRole("button", { name: "Turn the link off" }).click();
  await expect(page.getByLabel("The private link")).toHaveCount(0);
  expect([(await them.goto(link))!.status(), (await them.request.get(`${link}/video`)).status()]).toEqual([404, 404]);
  await theirs.close();

  await page.getByText("Delete this company").click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page.getByRole("link", { name: company })).toHaveCount(0);
});

test("a made-up report address is a plain 404", async ({ request }) => {
  for (const t of ["nope", "AAAAAAAAAAAAAAAAAAAAAA"]) expect((await request.get(`/for/${t}`)).status(), t).toBe(404);
});
