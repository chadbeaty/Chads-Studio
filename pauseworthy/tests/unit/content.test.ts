import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FAQ } from "@/content/faq";
import { INDUSTRIES } from "@/content/industries";
import { PLANS, adsIn, priceText } from "@/content/pricing";
import { SERVICES, STEPS } from "@/content/services";
import { CTA } from "@/content/site";
import { MADE_UP, STUDIES } from "@/content/studies";
import { ADS, MIX, adBySlug } from "@/content/work";
import { brandsOn, shortBoard, tally } from "@/lib/board";

const root = path.resolve(import.meta.dirname, "../..");
const files = (dir: string): string[] => readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : /\.(tsx?|css)$/.test(f.name) ? [`${dir}/${f.name}`] : []));
const everything = files("src").map((f) => ({ f, text: readFileSync(path.join(root, f), "utf8") }));
const NUMBER = ["zero", "one", "two", "three", "four", "five", "six"];

describe("the ads", () => {
  it("have every image, in every size, and no leftovers", () => {
    const images = new Set([...ADS.map((a) => a.image), ...[...MIX.openings, ...MIX.middles, ...MIX.closes].map((m) => m.image)]);
    for (const i of images) for (const w of [320, 480, 720]) for (const ext of ["avif", "webp"]) expect(existsSync(path.join(root, `public/work/${i}-${w}.${ext}`)), `${i}-${w}.${ext}`).toBe(true);
    for (const f of readdirSync(path.join(root, "public/work"))) expect(images.has(f.replace(/-\d+\.\w+$/, "")), f).toBe(true);
  });
  it("describe the picture, fit on screen and point at a real industry", () => {
    expect(new Set(ADS.map((a) => a.slug)).size).toBe(ADS.length);
    for (const a of ADS) {
      expect(a.alt.length, a.slug).toBeGreaterThan(30);
      for (const b of a.beats) expect(b.length, b).toBeLessThanOrEqual(56);
      expect(INDUSTRIES.map((i) => i.slug), a.slug).toContain(a.industrySlug);
    }
  });
});

describe("the worked examples", () => {
  it("cover the six markets in the brief", () => {
    expect(STUDIES.map((s) => s.category)).toEqual(["Skincare and beauty", "Health and wellness", "Food and beverage", "Fitness", "Home and lifestyle", "Consumer technology"]);
    for (const s of STUDIES) expect(adBySlug(s.slug), s.slug).toBeTruthy();
  });
  it("never name a real-looking competitor", () => {
    for (const s of STUDIES) for (const r of s.board) expect(r.brand).toMatch(/^Brand [A-F]$/);
    expect(MADE_UP).toMatch(/made-up/i);
  });
  it("sort by how long an ad has been up", () => {
    for (const s of STUDIES) expect(s.board.map((r) => r.days), s.slug).toEqual(s.board.map((r) => r.days).sort((a, b) => b - a));
  });
  it("only say what their own numbers show", () => {
    for (const s of STUDIES) {
      const [top] = tally(s.board);
      expect(brandsOn(s.board), s.slug).toBe(5);
      const claim = s.seen.join(" ").match(/\b(two|three|four|five) of (?:the )?five brands/i);
      if (claim) expect(claim[1].toLowerCase(), s.slug).toBe(NUMBER[top.brands]);
      else expect(top.brands, `${s.slug} shows a pattern nobody mentions`).toBeGreaterThan(1);
    }
  });
  it("boil down to brands that really share the idea, since the home page says three of them do", () => {
    const short = shortBoard(STUDIES[0].board);
    expect(short.map((r) => r.brand)).toEqual(["Brand A", "Brand B", "Brand E"]);
    expect(new Set(short.map((r) => r.idea))).toEqual(new Set(["Before and after"]));
    for (const s of STUDIES) expect(new Set(shortBoard(s.board).map((r) => r.brand)).size, s.slug).toBe(shortBoard(s.board).length);
  });
  it("open the ad with the first of the openings", () => {
    for (const s of STUDIES) expect(s.openings[0], s.slug).toBe(adBySlug(s.slug)!.beats[0]);
  });
});

describe("the industries", () => {
  it("point at real ads and real pages", () => {
    const slugs = INDUSTRIES.map((i) => i.slug);
    for (const i of INDUSTRIES) {
      expect(i.ads.length).toBeGreaterThan(0);
      for (const a of i.ads) expect(adBySlug(a), a).toBeTruthy();
      for (const r of i.related) expect(slugs).toContain(r);
    }
    for (const s of STUDIES) expect(slugs).toContain(adBySlug(s.slug)!.industrySlug);
  });
  it("are not copies of each other", () => {
    for (const pick of ["headline", "intro", "metaTitle", "hook", "careful"] as const) expect(new Set(INDUSTRIES.map((i) => i[pick])).size).toBe(INDUSTRIES.length);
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

describe("the packages", () => {
  it("are the four in the brief", () => {
    expect(PLANS.map((p) => p.name)).toEqual(["Competitor Intelligence Audit", "Pilot", "Monthly Creative", "Enterprise Partnership"]);
    expect(SERVICES).toHaveLength(4);
    expect(STEPS.flatMap((g) => g.steps)).toHaveLength(8);
  });
  it("show more ads as they go up, and say a missing price out loud", () => {
    expect(PLANS.map(adsIn)).toEqual([0, 12, 18, 36]);
    expect(priceText({ ...PLANS[3], price: null })).toBe("Priced with you");
    expect(priceText(PLANS[2])).toMatch(/^From \$[\d,]+ a month$/);
  });
  it("don't contradict the words around them", () => {
    const [, pilot, monthly] = PLANS;
    expect(pilot.includes.join(" ").toLowerCase()).toContain(`${NUMBER[pilot.concepts]} original ideas`);
    expect(monthly.includes.join(" ").toLowerCase()).toContain(`${NUMBER[monthly.concepts]} new ideas`);
  });
});

describe("the words", () => {
  const banned = /\b(elevate|unlock|seamless(ly)?|supercharge|game.?chang(er|ing)|cutting.edge|look no further|we've got you covered|your partner in|high.performing|guaranteed?|trusted by|award.winning|limited time|only \d+ (spots|left)|best.in.class|data.driven|world.class|leverage)\b/i;
  it("skip the stock phrases and the claims we can't back up", () => {
    for (const { f, text } of everything) expect(text.match(banned)?.[0], f).toBeUndefined();
  });
  it("never call a competitor's ad a proven winner", () => {
    for (const { f, text } of everything) expect(text.match(/\b(proven|winning|top.performing|profitable) ads?\b/i)?.[0], f).toBeUndefined();
  });
  it("use the two buttons from the brief", () => {
    expect([CTA.primary.label, CTA.secondary.label]).toEqual(["Get Your Free Competitor Ad Analysis", "See How It Works"]);
  });
  it("never show a concept as client work", () => {
    for (const a of ADS) if (a.kind === "client") expect(a.video, `${a.slug} is marked client work but has no video`).toBeTruthy();
  });
  it("answer the hard questions", () => {
    const asked = FAQ.flatMap((g) => g.items).map((i) => i.q).join(" ");
    for (const q of ["making money", "copy", "made with AI", "promise results", "really free", "owns"]) expect(asked, q).toContain(q);
  });
});
