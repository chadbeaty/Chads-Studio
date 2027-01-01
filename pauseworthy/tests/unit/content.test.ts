import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ } from "@/content/faq";
import { INDUSTRIES } from "@/content/industries";
import { PLANS, perAd } from "@/content/pricing";
import { ADS, CATEGORIES, HERO_ADS, MIX, adBySlug } from "@/content/work";

const root = path.resolve(import.meta.dirname, "../..");
const files = (dir: string): string[] => readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : /\.(tsx?|css)$/.test(f.name) ? [`${dir}/${f.name}`] : []));
const everything = files("src").map((f) => ({ f, text: readFileSync(path.join(root, f), "utf8") }));

describe("the ads", () => {
  it("have every image, in every size", () => {
    const images = new Set([...ADS.map((a) => a.image), ...[...MIX.openings, ...MIX.middles, ...MIX.closes].map((m) => m.image)]);
    for (const i of images) for (const w of [320, 480, 720]) for (const ext of ["avif", "webp"]) expect(existsSync(path.join(root, `public/work/${i}-${w}.${ext}`)), `${i}-${w}.${ext}`).toBe(true);
  });
  it("cover every category, with unique names", () => {
    for (const c of CATEGORIES) expect(ADS.some((a) => a.category === c), c).toBe(true);
    expect(new Set(ADS.map((a) => a.slug)).size).toBe(ADS.length);
    for (const s of HERO_ADS) expect(adBySlug(s), s).toBeTruthy();
  });
  it("describe the picture and fit on screen", () => {
    for (const a of ADS) {
      expect(a.alt.length, a.slug).toBeGreaterThan(30);
      for (const b of a.beats) expect(b.length, b).toBeLessThanOrEqual(56);
    }
  });
});

describe("the industries", () => {
  it("point at real ads and real pages", () => {
    const slugs = INDUSTRIES.map((i) => i.slug);
    for (const i of INDUSTRIES) {
      expect(i.ads.length).toBeGreaterThan(0);
      for (const a of i.ads) expect(adBySlug(a), a).toBeTruthy();
      for (const r of i.related) expect(slugs, r).toContain(r);
      expect(i.related).not.toContain(i.slug);
    }
    for (const a of ADS) expect(slugs).toContain(a.industrySlug);
  });
  it("are not copies of each other", () => {
    for (const pick of [(i: (typeof INDUSTRIES)[0]) => i.headline, (i: (typeof INDUSTRIES)[0]) => i.intro, (i: (typeof INDUSTRIES)[0]) => i.metaTitle, (i: (typeof INDUSTRIES)[0]) => i.hook, (i: (typeof INDUSTRIES)[0]) => i.careful]) expect(new Set(INDUSTRIES.map(pick)).size).toBe(INDUSTRIES.length);
    const openings = INDUSTRIES.flatMap((i) => i.ideas.map((x) => x.opening));
    expect(new Set(openings).size).toBe(openings.length);
  });
  it("have search descriptions that fit", () => {
    for (const i of INDUSTRIES) {
      expect(i.metaTitle.length + " | Pauseworthy".length, i.slug).toBeLessThanOrEqual(62);
      expect(i.metaDescription.length, i.slug).toBeGreaterThan(90);
      expect(i.metaDescription.length, i.slug).toBeLessThanOrEqual(165);
    }
  });
});

describe("the prices", () => {
  it("match the brief", () => {
    expect(PLANS.map((p) => [p.name, p.price, p.ads, p.monthly])).toEqual([["Test Drive", 299, 3, false], ["Growth", 699, 8, true], ["Performance", 1499, 20, true]]);
  });
  it("get cheaper per ad as you buy more", () => {
    const each = PLANS.map(perAd);
    expect([...each].sort((a, b) => b - a)).toEqual(each);
  });
});

describe("the words", () => {
  const banned = /\b(elevate|unlock|seamless(ly)?|supercharge|game.?chang(er|ing)|cutting.edge|look no further|we've got you covered|your partner in|high.performing|guaranteed?|trusted by|award.winning|limited time|only \d+ (spots|left))\b/i;
  it("skip the stock phrases and the claims we can't back up", () => {
    for (const { f, text } of everything) expect(text.match(banned)?.[0], f).toBeUndefined();
  });
  it("never show a concept as client work", () => {
    for (const a of ADS) if (a.kind === "client") expect(a.video, `${a.slug} is marked client work but has no video`).toBeTruthy();
  });
  it("answer every question in the brief", () => {
    expect(FAQ.flatMap((g) => g.items)).toHaveLength(11);
  });
});
