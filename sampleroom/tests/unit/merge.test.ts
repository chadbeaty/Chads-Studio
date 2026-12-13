import { readdirSync, readFileSync } from "node:fs";
import { guardText } from "@/lib/guard";
import { describe, expect, it } from "vitest";
import { describeAdded, mergeWorkspace, packPath } from "@/lib/merge";
import { sampleWorkspace } from "@/lib/sample";
import { DEFAULT_SETTINGS, emptyWorkspace, type Workspace } from "@/lib/types";

const pack = JSON.parse(readFileSync("public/packs/2026-12-13-top3.json", "utf8"));

describe("adding a file to the workspace", () => {
  it("adds the research pack without replacing anything", () => {
    const start: Workspace = { ...emptyWorkspace(), baselines: [{ id: "mine", name: "Mine", category: "", whyItSells: "", evidence: [], typicalPrice: null, estUnitCost: null, status: "scouting", createdAt: "" }] };
    start.settings = { ...DEFAULT_SETTINGS, conceptsPerDay: 9 };
    const r = mergeWorkspace(start, pack);
    expect(r.next.baselines.map((b) => b.id)).toEqual(["mine", "rp1213-b-radio", "rp1213-b-speaker", "rp1213-b-deskpad"]);
    expect(r.next.niches).toHaveLength(3);
    expect(r.next.settings.conceptsPerDay).toBe(9);
    expect(describeAdded(r.added)).toBe("3 products, 3 niche versions");
    // every version points at a product in the pack
    const ids = new Set(r.next.baselines.map((b) => b.id));
    expect(r.next.niches.every((n) => ids.has(n.baselineId))).toBe(true);
  });

  it("skips what's already there, so adding twice changes nothing", () => {
    const once = mergeWorkspace(emptyWorkspace(), pack).next;
    const twice = mergeWorkspace(once, pack);
    expect(twice.next.baselines).toHaveLength(3);
    expect(describeAdded(twice.added)).toMatch(/nothing new/);
  });

  it("clears the example data first", () => {
    const r = mergeWorkspace(sampleWorkspace("2026-12-13"), pack);
    expect(r.clearedExample).toBe(true);
    expect(r.next.sample).toBe(false);
    expect(r.next.baselines).toHaveLength(3);
    expect(r.next.orders).toHaveLength(0);
  });

  it("refuses files that aren't a Sample Room workspace", () => {
    expect(() => mergeWorkspace(emptyWorkspace(), { version: 2 })).toThrow();
  });

  it("only fetches packs from this site's /packs folder", () => {
    expect(packPath("/packs/2026-12-13-top3.json")).toBe("/packs/2026-12-13-top3.json");
    expect(packPath("https://evil.example/x.json")).toBeNull();
    expect(packPath("/packs/../secret.json")).toBeNull();
    expect(packPath(null)).toBeNull();
  });
});

describe("every research pack in public/packs", () => {
  const dir = "public/packs";
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  it.each(files)("%s loads cleanly", (file) => {
    expect(packPath(`/packs/${file}`)).toBe(`/packs/${file}`);
    const p = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
    expect(typeof p.title).toBe("string");
    const r = mergeWorkspace(emptyWorkspace(), p);
    expect(r.next.baselines.length).toBeGreaterThan(0);
    const ids = new Set(r.next.baselines.map((b) => b.id));
    expect(r.next.niches.every((n) => ids.has(n.baselineId))).toBe(true);
    for (const n of r.next.niches) expect(guardText(`${n.name} ${n.customization}`)).toEqual([]);
  });
  it("never reuses an id across packs", () => {
    const all = files.flatMap((f) => {
      const p = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
      return [...(p.baselines ?? []), ...(p.niches ?? [])].map((x: { id: string }) => x.id);
    });
    expect(new Set(all).size).toBe(all.length);
  });
});
