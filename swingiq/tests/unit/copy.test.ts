import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE } from "@/brand/site";
import { METRICS } from "@/engine/catalog";
import { GAP_REFERENCE_S, GAP_WINDOW_S } from "@/engine/gap";
import { FOOT_DOWN_WINDOW } from "@/lib/insights";

const site = (f: string) => readFileSync(join(__dirname, "../../public/site", f), "utf8");
// The static pages write apostrophes as entities; compare on plain text.
const plain = (html: string) => html.replace(/&rsquo;|&apos;/g, "'").replace(/\s+/g, " ");

/** One accuracy and privacy story everywhere (Dec 2026 audit). */
describe("one canonical story", () => {
  it("the landing page and the sample report say the privacy sentence word for word", () => {
    expect(plain(site("index.html"))).toContain(SITE.privacy);
    expect(plain(site("sample.html"))).toContain(SITE.privacy);
  });

  it("the front-heel target and window match the engine", () => {
    expect(GAP_REFERENCE_S).toBe(0.2);
    expect(SITE.heelTarget).toContain("0.2 seconds");
    expect(SITE.heelWindow).toBe(`${GAP_WINDOW_S.lo} to ${GAP_WINDOW_S.hi} seconds`);
    expect(FOOT_DOWN_WINDOW).toEqual({ lo: GAP_WINDOW_S.lo * 1000, hi: GAP_WINDOW_S.hi * 1000 });
    expect(plain(site("index.html"))).toContain("0.14 to 0.38 seconds");
  });

  it("hip turn is never described as measured or estimated", () => {
    expect(METRICS.hipTurn.method).toMatch(/^Not measured/);
    expect(plain(site("index.html"))).toMatch(/Hip and shoulder turn, in degrees.*Not measured/);
  });

  it("bat speed is tracked from the bat, with exit velo only as the fallback", () => {
    expect(METRICS.batSpeed.method).toMatch(/bat itself is tracked/);
    expect(METRICS.batSpeed.method).toMatch(/falls back/);
  });

  it("attack angle comes from Gapper's 240 fps camera, not 'needs a bat sensor'", () => {
    expect(METRICS.attackAngle.method).toMatch(/240 fps camera/);
    expect(METRICS.attackAngle.method).not.toMatch(/^Needs a bat sensor/);
  });

  it("the hero never abbreviates frames", () => {
    expect(site("index.html")).not.toMatch(/\d\s*fr\b/);
    expect(site("site.js")).not.toMatch(/' fr'/);
  });
});
