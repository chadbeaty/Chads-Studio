import { describe, expect, it } from "vitest";
import { BAT_BRANDS, BAT_CERTS, BAT_MODEL_COUNT, catalogBrand, catalogModel, searchCatalog } from "@/lib/batcatalog";

describe("bat catalog", () => {
  it("covers the slowpitch brands and hundreds of models", () => {
    const names = BAT_BRANDS.map((b) => b.brand);
    for (const b of ["Anarchy", "Axe", "Combat", "DeMarini", "Easton", "Louisville Slugger", "Marucci", "Miken", "Monsta", "Short Porch", "Suncoast", "Victus", "Worth"]) {
      expect(names).toContain(b);
    }
    expect(BAT_MODEL_COUNT).toBeGreaterThan(900);
  });

  it("is sorted and has no duplicate models within a brand", () => {
    const names = BAT_BRANDS.map((b) => b.brand);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base", numeric: true })));
    for (const b of BAT_BRANDS) {
      const ms = b.models.map((m) => m.name.toLowerCase());
      expect(new Set(ms).size, b.brand).toBe(ms.length);
    }
  });

  it("only uses known loads and stamps", () => {
    for (const b of BAT_BRANDS)
      for (const m of b.models) {
        for (const l of m.loads ?? []) expect(["end-loaded", "half-end", "balanced"]).toContain(l);
        for (const c of m.certs ?? []) expect(BAT_CERTS as readonly string[]).toContain(c);
      }
  });

  it("reads each stamp letter on its own, most common first", () => {
    expect(catalogModel("Monsta", "Torch")?.certs).toEqual(["USA/ASA"]);
    expect(catalogModel("Combat", "XR1 Sandstorm")?.certs).toEqual(["SSUSA (senior)"]);
    expect(catalogModel("Easton", "Tantrum")?.certs).toEqual(["USSSA", "USA/ASA", "SSUSA (senior)"]);
    expect(catalogModel("DeMarini", "Flipper")).toMatchObject({ loads: ["half-end"], certs: ["USA/ASA"] });
    // Unknown stays unknown instead of a guess.
    expect(catalogModel("Worth", "454 Titan")).toEqual({ name: "454 Titan" });
  });

  it("holds slowpitch bats only: no mystery bats, bat packs, gloves or balls", () => {
    for (const b of BAT_BRANDS) for (const m of b.models) expect(m.name, b.brand).not.toMatch(/mystery|\bpack\b|glove|fastpitch|baseball|razzo|used-|warranty|slowpitch/i);
  });

  it("finds brands and models regardless of case and punctuation", () => {
    expect(catalogBrand("miken")?.brand).toBe("Miken");
    expect(catalogBrand("louisville  slugger")?.brand).toBe("Louisville Slugger");
    expect(catalogModel("Miken", "freak primo")?.name).toBe("Freak Primo");
    expect(catalogModel("Miken", "Not a bat")).toBeNull();
    expect(catalogBrand("Acme")).toBeNull();
  });

  it("searches brand and model together, base model first", () => {
    const r = searchCatalog("freak primo");
    expect(r[0]).toMatchObject({ brand: "Miken", model: { name: "Freak Primo" } });
    expect(searchCatalog("miken kp23").every((h) => h.brand === "Miken")).toBe(true);
    expect(searchCatalog("melee")[0].model.name).toBe("Melee");
    // People don't type punctuation or spaces on a phone.
    expect(searchCatalog("dont blink")[0].model.name).toBe("Don't Blink");
    expect(searchCatalog("don’t blink")[0].model.name).toBe("Don't Blink");
    expect(searchCatalog("hypefire")[0].model.name).toBe("Hype Fire");
    expect(searchCatalog("z1000").map((h) => h.model.name)).toEqual(expect.arrayContaining(["Z1000", "Super Z-1000"]));
    expect(searchCatalog("")).toEqual([]);
    expect(searchCatalog("zzzz not a bat")).toEqual([]);
  });
});
