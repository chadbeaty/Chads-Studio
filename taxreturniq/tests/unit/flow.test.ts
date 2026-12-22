import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { formsIn } from "@/forms/fill";
import { buildGuide } from "@/guide/taxslayer";
import { assemble, missingDocs, seed, todos } from "@/questions/assemble";
import { nextGroup, visible, type Ctx } from "@/questions/groups";
import { checklistReport, guideReport, returnJson, savingsReport } from "@/reports";
import { optimize } from "@/tax/optimize";
import { usd } from "@/tax/money";
import { doc, single, w2 } from "../helpers/answers";

const ctx = (a = {}, docs = [doc("w2", w2)]): Ctx => ({ a: { ...single, ...a }, docs, year: 2025 });
const run = (c: Ctx) => { const { input, statuses } = assemble(c); return optimize(input, statuses); };

describe("from papers and answers to a return", () => {
  it("one W-2, single", () => {
    const c = ctx(), o = run(c);
    expect(nextGroup(c)).toBeUndefined();
    expect(todos(c)).toEqual([]);
    // 48,210 − 15,750 = 32,460 taxable. Tax table row 32,450–32,500: 3,659.
    expect(o.best.taxable).toBe(usd(32460));
    expect(o.best.totalTax).toBe(usd(3659));
    expect(o.best.net).toBe(usd(461));
    expect(formsIn(o.best).map((f) => f.id)).toEqual(["f1040"]);
  });
  it("never uses a paper nobody has confirmed", () => {
    const c = ctx({}, [doc("w2", w2), doc("w2", { ...w2, wages: "90000" }, { status: "check" })]);
    expect(assemble(c).input.w2).toHaveLength(1);
    expect(todos(c)[0].id).toMatch(/^doc-/);
  });
  it("leaves out papers from another year", () => expect(assemble(ctx({}, [doc("w2", w2, { year: 2024 })])).input.w2).toHaveLength(0));
  it("turns overtime pay into the part that counts", () => {
    const d = doc("w2", w2);
    const ot = (how: string, v: string) => assemble(ctx({ ot: "yes", [`w2.${d.id}.ot`]: v, [`w2.${d.id}.otHow`]: how }, [d])).input.w2[0].overtime;
    expect(ot("half", "1000")).toBe(usd(1000));
    expect(ot("one5", "15000")).toBe(usd(5000));
    // The IRS example: $20,000 of double-time pay gives $5,000.
    expect(ot("two", "20000")).toBe(usd(5000));
  });
  it("ignores answers to questions that are hidden again", () => {
    const a = { paid: "medical", medical: "20000" };
    expect(assemble(ctx(a)).input.itemized.medical).toBe(usd(20000));
    expect(assemble(ctx({ ...a, paid: "none" })).input.itemized.medical).toBe(0);
  });
  it("a parent with a child gets head of household and the child credits", () => {
    const c = ctx({ deps: "k", "dep.k.first": "Riley", "dep.k.last": "Sample", "dep.k.relation": "child", "dep.k.born": "2018-06-01", "dep.k.months": "12", "dep.k.ssnValid": "yes", "dep.k.facts": "none", paidHome: "yes", saverWithdrawals: "0" });
    expect(nextGroup(c)).toBeUndefined();
    const o = run(c);
    expect(o.best.input.status).toBe("hoh");
    expect(formsIn(o.best).map((f) => f.id)).toContain("s8812");
    expect(o.findings.map((f) => f.id)).toEqual(expect.arrayContaining(["children", "hoh"]));
  });
  it("asks for more only when it matters", () => {
    expect(visible(ctx()).map((g) => g.id)).not.toContain("college");
    expect(visible(ctx({ paid: "college" })).map((g) => g.id)).toContain("college");
    expect(missingDocs(ctx({ paid: "college" })).map((m) => m.kind)).toContain("1098-T");
  });
  it("sends what it can't do to a professional", () => {
    const o = run(ctx({ other: "self,rental" }));
    expect(o.best.ledger.flags.filter((f) => f.level === "block").length).toBeGreaterThan(0);
  });
  it("copies a 1098-T into the college questions once", () => {
    const d = doc("1098-t", { payer: "Anytown State", tuition: "8000", scholarships: "1500" }), a = seed(d, single);
    expect(a.students).toBe(d.id);
    expect(seed(d, { ...single, ...a })).toEqual({});
  });
});

describe("guide and downloads", () => {
  const c = ctx(), o = run(c), g = buildGuide(c, o.best);
  it("copies every W-2 box exactly, with cents", () => {
    const w = g.find((s) => s.title.startsWith("W-2"))!;
    expect(w.entries.map((e) => [e.field, e.value])).toContainEqual(["Box 1: Wages", "48210.33"]);
    expect(w.entries.every((e) => e.status === "confirmed")).toBe(true);
  });
  it("masks the Social Security number on screen and ends with matching totals", () => {
    const e = g.find((s) => s.id === "you")!.entries.find((x) => x.id === "you.ssn")!;
    expect(e.shown).toBe("•••-••-0001");
    expect(g.at(-1)!.entries.at(-1)).toMatchObject({ field: "Line 34: your refund", value: "461" });
  });
  it("makes real PDFs", async () => {
    for (const b of [await savingsReport(c, o, "ready"), await guideReport(c, g), await checklistReport(c, o)]) expect((await PDFDocument.load(b)).getPageCount()).toBeGreaterThan(0);
  });
  it("exports data without the full Social Security number", () => {
    const j = returnJson(c, o, "ready");
    expect(j).not.toContain("900110001");
    expect(JSON.parse(j).result.net).toBe(461);
  });
});
