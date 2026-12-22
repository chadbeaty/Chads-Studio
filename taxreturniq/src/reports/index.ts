import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { KINDS } from "@/docs/types";
import { formsIn, latin } from "@/forms/fill";
import { GUIDE_BASIS, type Section } from "@/guide/taxslayer";
import { missingDocs, STAGE, type Stage } from "@/questions/assemble";
import type { Ctx } from "@/questions/groups";
import { fmt } from "@/tax/money";
import type { Optimized } from "@/tax/optimize";
import { STATUS_NAME, rule, rulesFor } from "@/tax/rules";

export const DRAFT = "Draft for your review. Not filed with the IRS, and not checked by a tax professional.";

/** A plain paper layout: headings, text and two-column rows that never run off the page. */
class Paper {
  private page!: PDFPage;
  private y = 0;
  private constructor(readonly doc: PDFDocument, private f: PDFFont, private b: PDFFont) { this.next(); }
  static async open(title: string) {
    const doc = await PDFDocument.create();
    doc.setTitle(title); doc.setProducer("TaxReturn IQ"); doc.setCreator("TaxReturn IQ");
    return new Paper(doc, await doc.embedFont(StandardFonts.Helvetica), await doc.embedFont(StandardFonts.HelveticaBold));
  }
  private next() {
    this.page = this.doc.addPage([612, 792]); this.y = 736;
    this.page.drawText(latin(DRAFT), { x: 54, y: 30, size: 7.5, font: this.f, color: rgb(0.76, 0.23, 0.13) });
    this.page.drawText(String(this.doc.getPageCount()), { x: 550, y: 30, size: 7.5, font: this.f });
  }
  private wrap(s: string, w: number, size: number, font: PDFFont): string[] {
    const out: string[] = [];
    let row = "";
    for (let word of latin(s).split(/\s+/)) {
      while (font.widthOfTextAtSize(word, size) > w) { let n = word.length; while (font.widthOfTextAtSize(word.slice(0, n), size) > w) n--; if (row) { out.push(row); row = ""; } out.push(word.slice(0, n)); word = word.slice(n); }
      const t = row ? row + " " + word : word;
      if (font.widthOfTextAtSize(t, size) > w) { out.push(row); row = word; } else row = t;
    }
    return [...out, row].filter(Boolean);
  }
  room(h: number) { if (this.y - h < 52) this.next(); }
  text(s: string, o: { size?: number; bold?: boolean; gap?: number; x?: number; grey?: boolean } = {}) {
    const { size = 10, bold = false, gap = 6, x = 54, grey = false } = o, font = bold ? this.b : this.f;
    for (const l of this.wrap(s, 558 - x, size, font)) { this.room(size * 1.4); this.page.drawText(l, { x, y: this.y - size, size, font, color: grey ? rgb(0.36, 0.42, 0.44) : rgb(0.06, 0.16, 0.19) }); this.y -= size * 1.4; }
    this.y -= gap;
  }
  title(s: string, sub: string) { this.text(s, { size: 21, bold: true, gap: 2 }); this.text(sub, { grey: true, gap: 14 }); }
  head(s: string) { this.room(60); this.y -= 8; this.text(s, { size: 13, bold: true, gap: 4 }); }
  row(left: string, right: string, note = "") {
    const l = this.wrap(left, 300, 10, this.b), r = this.wrap(right, 180, 10, this.f), n = note ? this.wrap(note, 480, 8.5, this.f) : [];
    const h = Math.max(l.length, r.length) * 13 + n.length * 11 + 8;
    this.room(h);
    l.forEach((t, i) => this.page.drawText(t, { x: 54, y: this.y - 10 - i * 13, size: 10, font: this.b, color: rgb(0.06, 0.16, 0.19) }));
    r.forEach((t, i) => this.page.drawText(t, { x: 558 - this.f.widthOfTextAtSize(t, 10), y: this.y - 10 - i * 13, size: 10, font: this.f, color: rgb(0.06, 0.16, 0.19) }));
    const y = this.y - Math.max(l.length, r.length) * 13;
    n.forEach((t, i) => this.page.drawText(t, { x: 54, y: y - 8.5 - i * 11, size: 8.5, font: this.f, color: rgb(0.36, 0.42, 0.44) }));
    this.y -= h;
    this.page.drawLine({ start: { x: 54, y: this.y + 2 }, end: { x: 558, y: this.y + 2 }, thickness: 0.4, color: rgb(0.8, 0.85, 0.83) });
  }
  done() { return this.doc.save(); }
}

const outcome = (net: number) => (net >= 0 ? `Estimated refund: ${fmt(net)}` : `Estimated amount you owe: ${fmt(-net)}`);

export async function savingsReport(c: Ctx, o: Optimized, stage: Stage) {
  const p = await Paper.open("Savings report"), L = o.best.ledger;
  p.title("Savings report", `Tax year ${c.year}. ${STATUS_NAME[o.best.input.status]}. ${STAGE[stage]}.`);
  p.text(outcome(o.best.net), { size: 15, bold: true });
  p.text(`We worked your whole return ${o.runs} different ways and kept the best one your answers allow. Each amount below is what the full return loses if you take that one thing away. They overlap, so don’t add them up.`);
  const groups = [["verified", "Counted in your return"], ["needs-info", "Needs an answer from you"], ["needs-review", "Needs a closer look"]] as const;
  for (const [k, t] of groups) {
    const list = o.findings.filter((f) => f.status === k);
    if (!list.length) continue;
    p.head(t);
    for (const f of list) p.row(f.title, f.worth ? fmt(f.worth) : "Not counted", [f.what, f.next, f.forms.join(", ")].filter(Boolean).join(" "));
  }
  p.head("What we compared");
  for (const s of o.scenarios) p.row(s.title + (s.chosen ? " (used)" : ""), s.allowed ? (s.net >= 0 ? `${fmt(s.net)} refund` : `${fmt(-s.net)} owed`) : "Not compared", s.why);
  if (L.flags.length) { p.head("Things to know"); for (const f of L.flags) { p.text(f.title, { bold: true, gap: 1 }); p.text(f.detail); } }
  p.head("The rules behind it");
  const used = new Set(o.findings.map((f) => f.rule).filter((x): x is string => !!x));
  for (const id of used) { const r = rule(c.year, id); p.text(`${r.title}: ${r.source.name}`, { gap: 0 }); p.text(r.source.url, { size: 8, grey: true }); }
  return p.done();
}

export async function guideReport(c: Ctx, sections: Section[]) {
  const p = await Paper.open("TaxSlayer guide");
  p.title("TaxSlayer guide", `Tax year ${c.year}. TaxReturn IQ isn’t connected to or endorsed by TaxSlayer.`);
  p.text(GUIDE_BASIS);
  for (const s of sections) {
    p.head(s.title); p.text(s.path + (s.keyword ? `   (or type ${s.keyword} in the search box)` : ""), { size: 9, grey: true, gap: 3 });
    if (s.note) p.text(s.note, { size: 9 });
    for (const e of s.entries) p.row(e.field, e.shown ?? e.value, [e.why, `Source: ${e.source} (${e.status}).`].filter(Boolean).join(" "));
  }
  return p.done();
}

export async function checklistReport(c: Ctx, o: Optimized) {
  const p = await Paper.open("Document checklist"), here = c.docs.filter((d) => d.status !== "set-aside");
  p.title("Document checklist", `Tax year ${c.year}. Keep these with your copy of the return for at least three years.`);
  p.head("What you’ve added");
  if (!here.length) p.text("Nothing yet.");
  for (const d of here) p.row(`[${d.status === "confirmed" ? "x" : " "}] ${KINDS[d.kind].name}: ${d.fields.employer?.value || d.fields.payer?.value || d.fileName}`, d.status === "confirmed" ? "Confirmed" : "Not checked yet");
  const miss = missingDocs(c);
  if (miss.length) { p.head("Still to find"); for (const m of miss) p.row(`[ ] ${m.kind}`, "", m.why); }
  p.head("What goes with your return");
  for (const f of formsIn(o.best)) p.row(`[ ] ${f.name}`, "", f.title);
  if (o.best.input.w2.length) p.text("If you mail it, attach the federal copy of each W-2 to the front.");
  return p.done();
}

/** Everything as data, for a professional or another program. Social Security numbers are masked. */
export function returnJson(c: Ctx, o: Optimized, stage: Stage) {
  const r = o.best, pack = rulesFor(c.year);
  const hide = <T extends { ssn?: string }>(p: T) => ({ ...p, ssn: p.ssn ? "***-**-" + p.ssn.slice(-4) : undefined });
  return JSON.stringify({
    format: "taxreturniq/1", note: DRAFT, status: STAGE[stage], taxYear: c.year, rules: { version: pack.version, verified: pack.verified },
    filingStatus: r.input.status, forms: formsIn(r).map((f) => f.name), result: { net: r.net / 100, totalTax: r.totalTax / 100, agi: r.agi / 100, taxableIncome: r.taxable / 100 },
    people: { you: hide(r.input.you), spouse: r.input.spouse && r.input.status === "mfj" ? hide(r.input.spouse) : undefined, dependents: r.input.dependents.map(hide) },
    lines: [...r.ledger.lines.values()].map((l) => ({ line: l.id, amount: l.value / 100, label: l.label, from: l.from, rule: l.rule })),
    flags: r.ledger.flags, scenarios: o.scenarios.map((s) => ({ ...s, net: Number.isFinite(s.net) ? s.net / 100 : null })), findings: o.findings.map((f) => ({ ...f, worth: f.worth === null ? null : f.worth / 100 })),
  }, null, 2);
}
