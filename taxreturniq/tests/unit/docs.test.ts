import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { checks, classify, duplicateOf, readAll, toLines } from "@/docs/extract";
import { pdfTokens } from "@/docs/pdf";
import type { Field, TaxDoc, Token } from "@/docs/types";

const read = async (f: string) => {
  const doc = await getDocument({ data: new Uint8Array(await readFile("tests/fixtures/docs/" + f)), verbosity: 0, standardFontDataUrl: "node_modules/pdfjs-dist/standard_fonts/" }).promise;
  return readAll((await pdfTokens(doc)).tokens);
};
const vals = (f: Record<string, Field>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.value]));

describe("reading W-2s", () => {
  it("reads the official fillable W-2", async () => {
    const [d, ...rest] = await read("w2-irs-fillable.pdf");
    expect(rest).toHaveLength(0);
    expect(d.kind).toBe("w2");
    expect(d.year).toBe(2025);
    expect(vals(d.fields)).toEqual({ employer: "Acme Tool and Die", ein: "00-1234567", wages: "48210.33", fedTax: "4120.00", ssWages: "51210.33", ssTax: "3175.04", medWages: "51210.33", medTax: "742.55", "12a.code": "D", "12a.amount": "3000.00", "12b.code": "DD", "12b.amount": "7421.18", "12c.code": "TT", "12c.amount": "1240.50", retirementPlan: "yes", stateTax: "1402.77" });
    expect(d.problems).toEqual([]);
    expect(d.fields.wages.confidence).toBeGreaterThan(0.85);
  });
  it("reads a payroll-company page with four copies", async () => {
    const [d, ...rest] = await read("w2-payroll-4up.pdf");
    expect(rest).toHaveLength(0);
    expect(vals(d.fields)).toEqual({ employer: "ACME PAYROLL WIDGETS LLC", ein: "00-1111111", wages: "63118.92", fedTax: "6204.11", ssWages: "66118.92", ssTax: "4099.37", medWages: "66118.92", medTax: "958.72", careBenefits: "2000.00", "12a.code": "W", "12a.amount": "1500.00", stateTax: "1911.05", localTax: "210.00", "box14.overtime": "2210.40" });
  });
  it("keeps two jobs in one file apart", async () => {
    const all = await read("w2-two-jobs.pdf");
    expect(all.map((d) => [d.fields.employer.value, d.fields.wages.value, d.pages])).toEqual([["ACME PAYROLL WIDGETS LLC", "63118.92", [1]], ["SECOND SHIFT BAKERY INC", "12400.00", [2]]]);
  });
});

describe("reading a phone photo", () => {
  it("gets the main boxes from OCR words", async () => {
    // Words as Tesseract returned them for w2-photo.jpg. The browser test runs the real OCR.
    const [d] = readAll(JSON.parse(await readFile("tests/fixtures/docs/w2-photo.words.json", "utf8")) as Token[]);
    expect(vals(d.fields)).toMatchObject({ employer: "Acme Tool and Die", ein: "00-1234567", wages: "48210.33", fedTax: "4120.00", ssWages: "51210.33", ssTax: "3175.04", medWages: "51210.33", medTax: "742.55", stateTax: "1402.77" });
    expect(d.fields.careBenefits).toBeUndefined();
    expect(d.fields.nonqualified).toBeUndefined();
  });
});

describe("reading other forms", () => {
  it("1099-INT, 1099-DIV, 1099-R and 1098-T", async () => {
    const [i] = await read("1099-int.pdf"), [d] = await read("1099-div.pdf"), [r] = await read("1099-r.pdf"), [t] = await read("1098-t.pdf");
    expect(vals(i.fields)).toEqual({ payer: "First Example Bank", interest: "312.45", penalty: "18.00", fedTax: "0.00" });
    expect(vals(d.fields)).toMatchObject({ payer: "Example Index Fund", ordinary: "2210.18", qualified: "1900.02", gains: "420.00", reit: "150.10", foreignTax: "31.44" });
    expect(vals(r.fields)).toMatchObject({ payer: "Example Retirement Trust", gross: "18000.00", taxable: "18000.00", fedTax: "1800.00", codes: "7", ira: "yes" });
    expect(vals(t.fields)).toMatchObject({ payer: "Anytown State University", tuition: "8000.00", scholarships: "1500.00" });
  });
  it("splits a brokerage statement into its forms", async () => {
    const all = await read("brokerage.pdf"), by = Object.fromEntries(all.map((d) => [d.kind, vals(d.fields)]));
    expect(Object.keys(by).sort()).toEqual(["1099-b", "1099-div", "1099-int"]);
    expect(by["1099-div"]).toMatchObject({ ordinary: "1204.55", qualified: "1010.20", gains: "88.10", reit: "42.00", foreignTax: "12.31" });
    expect(by["1099-int"]).toMatchObject({ interest: "301.77", bondInterest: "55.00" });
    expect(by["1099-b"]).toMatchObject({ "sc.proceeds": "5000.00" });
  });
});

describe("doubt", () => {
  const f = (value: string): Field => ({ value, confidence: 0.95, by: "read" });
  it("lowers trust when the boxes don't add up", () => {
    const w = { wages: f("50000"), fedTax: f("4000"), ssWages: f("50000"), ssTax: f("310.00"), medWages: f("50000"), medTax: f("725") };
    expect(checks("w2", w)).toHaveLength(1);
    expect(w.ssTax.confidence).toBeLessThan(0.85);
    expect(w.medTax.confidence).toBe(0.95);
  });
  it("doesn't touch values the person typed", () => {
    const w = { ssWages: { ...f("50000"), by: "typed" as const }, ssTax: f("10") };
    checks("w2", w);
    expect(w.ssWages.confidence).toBe(0.95);
  });
  it("spots the same form loaded twice", () => {
    const d = (id: string, wages: string): TaxDoc => ({ id, fileId: id, fileName: "", kind: "w2", owner: "you", pages: [1], fields: { wages: f(wages) }, status: "check", problems: [], how: "pdf-text", addedAt: "" });
    expect(duplicateOf(d("b", "100.00"), [d("a", "100")])?.id).toBe("a");
    expect(duplicateOf(d("b", "101.00"), [d("a", "100")])).toBeUndefined();
    expect(duplicateOf(d("b", ""), [d("a", "")])).toBeUndefined();
  });
  it("leaves a page it doesn't know alone, and rejoins split numbers", () => {
    const t = (text: string, x: number): Token => ({ text, x, y: 10, w: text.length * 5, h: 10, page: 1, conf: 0.9 });
    expect(classify([t("Grocery", 0), t("list", 50)]).size).toBe(0);
    expect(toLines([t("48,", 0), t("210.33", 16)])[0].text).toBe("48,210.33");
  });
});
