import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { INDUSTRIES } from "../../src/content/industries";
import { STUDIES } from "../../src/content/studies";

const PAGES = ["/", "/services", "/how-it-works", "/work", ...STUDIES.map((s) => `/work/${s.slug}`), "/pricing", "/industries", ...INDUSTRIES.map((i) => `/industries/${i.slug}`), "/free-competitor-ad-analysis", "/free-competitor-ad-analysis/sent", "/standards", "/privacy", "/desk"];

for (const path of PAGES)
  test(`${path} is sound`, async ({ page }) => {
    const noise: string[] = [];
    page.on("console", (m) => ["error", "warning"].includes(m.type()) && noise.push(m.text()));
    page.on("pageerror", (e) => noise.push(e.message));
    page.on("response", (r) => r.status() >= 400 && noise.push(`${r.status()} ${r.url()}`));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "sideways scroll").toBeLessThanOrEqual(0);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(noise).toEqual([]);
  });

test("every page has its own title, description and address", async ({ request }) => {
  const seen = new Map<string, string>();
  for (const path of PAGES.filter((p) => !/desk|sent/.test(p))) {
    const html = await (await request.get(path)).text();
    const title = html.match(/<title>(.*?)<\/title>/)![1];
    const about = html.match(/<meta name="description" content="(.*?)"/)![1];
    const canonical = html.match(/<link rel="canonical" href="(.*?)"/)![1];
    expect(new URL(canonical).pathname).toBe(path);
    expect(html).toContain('property="og:image"');
    // Hidden from search until a real domain is attached.
    expect(html).toContain('<meta name="robots" content="noindex');
    for (const t of [title, about]) {
      expect(seen.get(t), `${path} repeats ${seen.get(t)}`).toBeUndefined();
      seen.set(t, path);
    }
    for (const json of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) expect(JSON.parse(json[1])["@context"]).toBe("https://schema.org");
  }
  expect((await request.get("/og.png")).headers()["content-type"]).toBe("image/png");
});

test("no link on the site goes nowhere", async ({ request }) => {
  const queue = ["/"];
  const done = new Set<string>();
  while (queue.length) {
    const path = queue.pop()!;
    if (done.has(path)) continue;
    done.add(path);
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    if (!res.headers()["content-type"].includes("html")) continue;
    const html = await res.text();
    for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"]*|#[^"]*)"/g)) {
      const [to, hash] = href.split("#");
      if (hash) expect(await (to ? (await request.get(to)).text() : html), href).toContain(`id="${hash}"`);
      if (to) queue.push(to.replace(/&amp;/g, "&"));
    }
  }
  expect(done.size).toBeGreaterThan(20);
});

test("the sitemap lists the public pages and robots keeps crawlers off the private one", async ({ request }) => {
  const map = await (await request.get("/sitemap.xml")).text();
  for (const p of PAGES.filter((p) => !/desk|sent/.test(p))) expect(map).toContain(`${p}</loc>`);
  expect(map).not.toMatch(/desk|sent/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /desk");
});

test("an unknown address gets a helpful 404", async ({ page }) => {
  const res = await page.goto("/nothing-here");
  expect(res!.status()).toBe(404);
  await expect(page.getByRole("main").getByRole("link").first()).toBeVisible();
});

test("links from the first version of the site still land somewhere useful", async ({ request }) => {
  for (const [from, to] of [["/free-ad-concepts", "/free-competitor-ad-analysis"], ["/how-we-use-ai", "/standards"], ["/industries/home-services", "/industries"], ["/industries/beauty-and-skincare", "/industries/skincare-and-beauty"]]) {
    const res = await request.get(from);
    expect([res.status(), new URL(res.url()).pathname], from).toEqual([200, to]);
  }
});
