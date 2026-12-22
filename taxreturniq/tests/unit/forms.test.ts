import { readFile, writeFile, mkdir } from "node:fs/promises";
import { PDFDocument, PDFTextField } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { fillForms, fieldFor, formsIn, latin, merge } from "@/forms/fill";
import map from "@/forms/map2025.json";
import { optimize } from "@/tax/optimize";
import { highPay, kitchenSink, lowPay } from "../helpers/households";

const load = async (f: string) => new Uint8Array(await readFile("public/irs/2025/" + f));
const words = async (bytes: Uint8Array) => {
  const doc = await getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) pages.push((await (await doc.getPage(p)).getTextContent()).items.flatMap((t) => ("str" in t && t.str.trim() ? [{ s: t.str.trim(), x: t.transform[4], y: t.transform[5], w: t.width }] : [])));
  return pages;
};

describe("the official IRS PDFs", () => {
  it("every mapped field sits beside its printed line number", async () => {
    let checked = 0;
    for (const [form, lines] of Object.entries(map as Record<string, Record<string, string>>)) {
      const bytes = await load(form + ".pdf"), pages = await words(bytes), doc = await PDFDocument.load(bytes);
      const at = new Map<string, { page: number; x: number; y: number; h: number }>();
      const refs = doc.getPages().map((p) => p.ref);
      for (const f of doc.getForm().getFields()) if (f instanceof PDFTextField) {
        const w = f.acroField.getWidgets()[0], r = w.getRectangle();
        const page = Math.max(0, refs.findIndex((q) => q === w.P()));
        at.set(f.getName().split(".").pop()!, { page, x: r.x, y: r.y, h: r.height });
      }
      for (const [line, field] of Object.entries(lines)) {
        const b = at.get(field);
        expect(b, `${form} ${line}`).toBeDefined();
        if (/^(you|spouse)\.|\.[degh]$/.test(line) || (form === "f1040s1a" && line.startsWith("22")) || (form === "f8880" && line === "9")) continue;
        const near = pages[b!.page].filter((t) => t.y >= b!.y - 2 && t.y <= b!.y + b!.h + 1 && t.x + t.w <= b!.x + 4 && t.x > b!.x - 40);
        expect(near.some((t) => t.s.split(/[\s.]+/).filter(Boolean).pop() === line || t.s.replace(/[\s.]/g, "") === line), `${form} line ${line} → ${field}: saw ${near.map((t) => t.s)}`).toBe(true);
        checked++;
      }
      expect(new Set(Object.values(lines)).size, form + " has no field used twice").toBe(Object.keys(lines).length);
    }
    expect(checked).toBeGreaterThan(400);
  });

  for (const [name, input] of Object.entries({ kitchenSink, lowPay, highPay }))
    it(`fills ${name}, and every number on the page matches the calculation`, async () => {
      const r = optimize(input, [input.status]).best;
      expect(r.ledger.flags.filter((f) => f.level === "block")).toEqual([]);
      const out = await fillForms(r, load, "Preview prepared by TaxReturn IQ. Not filed.");
      expect(out.map((f) => f.id)).toEqual(formsIn(r).map((f) => f.id));
      for (const f of out) {
        const text = new Set((await words(f.bytes)).flat().map((t) => t.s));
        for (const [id, l] of r.ledger.lines) {
          const where = fieldFor(id);
          if (!l.value || where?.form.id !== f.id) continue;
          const shown = l.value < 0 ? `(${(-l.value / 100).toLocaleString("en-US")})` : (l.value / 100).toLocaleString("en-US");
          expect(text.has(shown), `${id} should print ${shown}`).toBe(true);
        }
      }
      const all = await merge(out, "test");
      if (process.env.KEEP) { await mkdir(process.env.KEEP, { recursive: true }); await writeFile(`${process.env.KEEP}/${name}.pdf`, all); }
      expect((await PDFDocument.load(all)).getPageCount()).toBe(out.reduce((a, f) => a + f.pages, 0));
      // Flattened: nothing left that a viewer could render differently.
      expect((await PDFDocument.load(all)).getForm().getFields()).toHaveLength(0);
    });

  it("keeps names printable", () => {
    expect(latin("José Nuñez")).toBe("José Nuñez");
    expect(latin("Łukasz Dvořák")).toBe("Lukasz Dvorák");
  });
});
