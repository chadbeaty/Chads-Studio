// Phone flow: add people, say ideas, auto-file, Got it, delete + undo, reload, remove a person, offline.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { serve } from "./serve.mjs";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const SHOTS = process.env.SHOTS_DIR;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const shot = async (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });

const server = await serve();
const url = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const context = await browser.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && !/net::ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(m.text())) errors.push(m.text());
});

const step = (name) => console.log(`- ${name}`);
const ideas = () => page.getByRole("list", { name: "Ideas" }).getByRole("listitem");

async function addPerson(name, kind) {
  await page.getByRole("button", { name: "Add a person" }).click();
  await page.getByLabel("Name").fill(name);
  await page.getByRole("radio", { name: kind, exact: true }).check();
  await page.getByRole("button", { name: "Save person" }).click();
}

async function say(words) {
  await page.getByRole("button", { name: "Tell me an idea" }).click();
  await page.getByRole("textbox", { name: "The idea" }).fill(words);
}

try {
  step("first visit asks who you buy for");
  await page.goto(url);
  await page.getByText("Who do you buy for?").waitFor();
  await shot(page, "1-empty");

  step("add Emma (kid) and Sara (wife)");
  await addPerson("Emma", "Kid");
  await addPerson("Sara", "Wife");
  await page.getByRole("button", { name: /^Emma/ }).waitFor();
  assert.doesNotMatch(await page.locator("#shelf").innerText(), /null|undefined/);

  step("on iPhone the talk sheet opens the keyboard and points to its mic");
  await page.getByRole("button", { name: "Tell me an idea" }).click();
  await page.getByText("Tap the mic on your keyboard").waitFor();
  await page.waitForTimeout(400); // let the sheet finish rising before the picture
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")), "The idea");
  await shot(page, "2-talk");

  step("an idea that names Emma is filed to her, with a price and a date stamp");
  await page.getByRole("textbox", { name: "The idea" }).fill("Emma wants the Lego treehouse, about 60 bucks");
  assert.equal(await page.getByRole("radio", { name: "Emma" }).isChecked(), true);
  await page.getByRole("button", { name: "Save idea" }).click();
  const lego = ideas().filter({ hasText: "Lego treehouse" });
  await lego.waitFor();
  const legoText = await lego.innerText();
  assert.match(legoText, /\$60/);
  assert.match(legoText, /Emma/);
  assert.match(legoText, /\w{3}, \w{3} \d{1,2} · \d{1,2}:\d{2}\s?[AP]M/);

  step("'my wife' files to Sara");
  await say("my wife wants a fuzzy robe");
  assert.equal(await page.getByRole("radio", { name: "Sara" }).isChecked(), true);
  await page.getByRole("button", { name: "Save idea" }).click();
  await ideas().filter({ hasText: "fuzzy robe" }).waitFor();
  assert.equal(await ideas().count(), 2);

  step("a blank idea can't be saved");
  await say("    ");
  assert.equal(await page.getByRole("button", { name: "Save idea" }).isDisabled(), true);
  await page.getByRole("button", { name: "Cancel" }).click();

  step("no name heard: idea goes to Not sure yet unless you pick someone");
  await say("a nice pocket knife");
  assert.equal(await page.getByRole("radio", { name: "Not sure yet" }).isChecked(), true);
  await page.getByRole("button", { name: "Save idea" }).click();
  await ideas().filter({ hasText: "pocket knife" }).waitFor();

  step("tap Sara to see just her ideas");
  await page.getByRole("button", { name: /^Sara/ }).click();
  assert.equal(await ideas().count(), 1);
  await shot(page, "3-sara");
  await page.getByRole("button", { name: /^Everyone/ }).click();
  assert.equal(await ideas().count(), 3);

  step("Got it drops the robe to the bottom, crossed off");
  await ideas().filter({ hasText: "fuzzy robe" }).getByRole("button", { name: "Got it" }).click();
  const last = ideas().last();
  assert.match(await last.innerText(), /fuzzy robe/);
  assert.match(await last.innerText(), /Got it \w{3} \d{1,2}/);
  await shot(page, "4-list");

  step("delete the Lego idea, then Undo brings it back");
  await ideas().filter({ hasText: "Lego treehouse" }).getByRole("button", { name: /Lego treehouse/ }).click();
  await page.getByRole("button", { name: "Delete idea" }).click();
  assert.equal(await ideas().filter({ hasText: "Lego treehouse" }).count(), 0);
  await page.getByRole("button", { name: "Undo" }).click();
  await ideas().filter({ hasText: "Lego treehouse" }).waitFor();

  step("edit an idea: change the words and who it's for");
  await ideas().filter({ hasText: "pocket knife" }).getByRole("button", { name: /pocket knife/ }).click();
  await page.getByRole("textbox", { name: "The idea" }).fill("A nice pocket knife, engraved");
  await page.getByRole("radio", { name: "Emma" }).check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: /^Emma/ }).click();
  assert.equal(await ideas().filter({ hasText: "engraved" }).count(), 1);
  await page.getByRole("button", { name: /^Everyone/ }).click();

  step("everything is still there after a reload");
  await page.reload();
  assert.equal(await ideas().count(), 3);
  await page.getByRole("button", { name: /^Sara/ }).waitFor();

  step("removing Sara keeps her ideas under Not sure yet");
  await page.getByRole("button", { name: /^Sara/ }).click();
  await page.getByRole("button", { name: "Edit Sara" }).click();
  await page.getByRole("button", { name: "Remove Sara" }).click();
  await page.getByRole("button", { name: "Yes, remove" }).click();
  assert.equal(await page.getByRole("button", { name: /^Sara/ }).count(), 0);
  await page.getByRole("button", { name: /^Not sure yet/ }).click();
  assert.equal(await ideas().filter({ hasText: "fuzzy robe" }).count(), 1);
  await page.getByRole("button", { name: /^Everyone/ }).click();

  step("Send me a copy has the whole list as text");
  await page.getByRole("button", { name: "More" }).click();
  await page.evaluate(() => {
    window.__shared = null;
    navigator.share = (data) => { window.__shared = data; return Promise.resolve(); };
  });
  await page.getByRole("button", { name: "Send me a copy" }).click();
  const shared = await page.evaluate(() => window.__shared?.text ?? "");
  assert.match(shared, /Lego treehouse/);
  assert.match(shared, /Not sure yet\n- My wife wants a fuzzy robe/);

  step("nothing scrolls sideways on a phone");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 0, `page is ${overflow}px too wide`);

  step("opens with no connection once it has loaded");
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker?.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  assert.equal(await ideas().count(), 3);
  await context.setOffline(false);

  step("tapping outside the sheet doesn't throw away what you said");
  await say("Emma wants roller skates");
  await page.mouse.click(195, 30); // the dimmed area above the sheet
  assert.equal(await page.getByRole("textbox", { name: "The idea" }).inputValue(), "Emma wants roller skates");
  await page.getByRole("button", { name: "Save idea" }).click();
  await ideas().filter({ hasText: "roller skates" }).waitFor();
  await page.getByRole("button", { name: "Tell me an idea" }).click();
  await page.mouse.click(195, 30);
  await page.getByRole("dialog").waitFor({ state: "hidden" });

  step("Got it far down the list doesn't jump back to the top");
  for (const n of [1, 2, 3, 4, 5, 6]) {
    await say(`Emma idea number ${n}`);
    await page.getByRole("button", { name: "Save idea" }).click();
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const before = await page.evaluate(() => window.scrollY);
  assert.ok(before > 200, "the list should be long enough to scroll");
  await ideas().filter({ hasText: "Lego treehouse" }).getByRole("button", { name: "Got it" }).click();
  const after = await page.evaluate(() => window.scrollY);
  assert.ok(after > before - 150, `page jumped from ${before} to ${after}`);

  assert.deepEqual(errors, [], "no script errors");
  console.log("All phone flow checks passed.");
} catch (err) {
  await shot(page, "failure");
  console.error(err);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
