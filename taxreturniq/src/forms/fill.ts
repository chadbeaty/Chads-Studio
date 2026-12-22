import { PDFCheckBox, PDFDocument, PDFTextField, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { Result } from "@/tax/engine/compute";
import type { Dependent, Owner, Sale } from "@/tax/input";
import type { Cents } from "@/tax/money";
import { ageAtYearEnd, classify } from "@/tax/people";
import { rulesFor } from "@/tax/rules";
import map2025 from "./map2025.json";

export type Loader = (file: string) => Promise<Uint8Array | ArrayBuffer>;
export interface FormInfo { id: string; name: string; title: string; order: number; pdf: string; prefix: string }

/** In IRS attachment-sequence order. */
export const FORMS: FormInfo[] = [
  { id: "f1040", name: "Form 1040", title: "Your main tax return", order: 0, pdf: "f1040", prefix: "1040." },
  { id: "s1", name: "Schedule 1", title: "Other income and adjustments", order: 1, pdf: "f1040s1", prefix: "s1." },
  { id: "s1a", name: "Schedule 1-A", title: "Tips, overtime, car loan and senior deductions", order: 1.5, pdf: "f1040s1a", prefix: "s1a." },
  { id: "s2", name: "Schedule 2", title: "Extra taxes", order: 2, pdf: "f1040s2", prefix: "s2." },
  { id: "s3", name: "Schedule 3", title: "More credits and payments", order: 3, pdf: "f1040s3", prefix: "s3." },
  { id: "sa", name: "Schedule A", title: "Itemized deductions", order: 7, pdf: "f1040sa", prefix: "sa." },
  { id: "sb", name: "Schedule B", title: "Interest and dividends", order: 8, pdf: "f1040sb", prefix: "sb." },
  { id: "sd", name: "Schedule D", title: "Investment gains and losses", order: 12, pdf: "f1040sd", prefix: "sd." },
  { id: "f8949", name: "Form 8949", title: "Investment sales", order: 12.5, pdf: "f8949", prefix: "" },
  { id: "f2441", name: "Form 2441", title: "Child and dependent care", order: 21, pdf: "f2441", prefix: "f2441." },
  { id: "sei", name: "Schedule EIC", title: "Children for the earned income credit", order: 43, pdf: "f1040sei", prefix: "" },
  { id: "s8812", name: "Schedule 8812", title: "Child tax credit", order: 47, pdf: "f1040s8", prefix: "s8812." },
  { id: "f8863", name: "Form 8863", title: "College credits", order: 50, pdf: "f8863", prefix: "f8863." },
  { id: "f8889", name: "Form 8889", title: "Health savings account", order: 52, pdf: "f8889", prefix: "f8889.you." },
  { id: "f8889-spouse", name: "Form 8889 (spouse)", title: "Spouse’s health savings account", order: 52.1, pdf: "f8889", prefix: "f8889.spouse." },
  { id: "f8880", name: "Form 8880", title: "Saver’s credit", order: 54, pdf: "f8880", prefix: "f8880." },
  { id: "f8995", name: "Form 8995", title: "Section 199A dividends", order: 55, pdf: "f8995", prefix: "f8995." },
  { id: "f8959", name: "Form 8959", title: "Additional Medicare tax", order: 71, pdf: "f8959", prefix: "f8959." },
  { id: "f8960", name: "Form 8960", title: "Net investment income tax", order: 72, pdf: "f8960", prefix: "f8960." },
];
export const formInfo = (id: string) => FORMS.find((f) => f.id === id);
export const formsIn = (r: Result) => FORMS.filter((f) => r.forms.includes(f.id));

const MAP = map2025 as Record<string, Record<string, string>>;
/** The PDF field for a ledger line, or null when the line lives only on a worksheet. */
export function fieldFor(line: string): { form: FormInfo; field: string } | null {
  for (const f of FORMS) if (f.prefix && line.startsWith(f.prefix)) {
    const field = MAP[f.pdf]?.[line.slice(f.prefix.length)];
    if (field) return { form: f, field };
  }
  return null;
}

/** Lines that print a zero, because a blank would look like a missed step. */
const SHOW_ZERO = new Set(["1040.1z", "1040.9", "1040.11a", "1040.11b", "1040.12e", "1040.15", "1040.16", "1040.18", "1040.22", "1040.24", "1040.33", "s8812.13", "s8812.14", "f2441.22", "f2441.26", "f8863.10", "f8863.18"]);

const dollars = (c: Cents) => (c < 0 ? `(${Math.round(-c / 100).toLocaleString("en-US")})` : Math.round(c / 100).toLocaleString("en-US"));
/** Standard PDF fonts only know Western European letters. */
export const latin = (s: string) => [...s.normalize("NFC").replace(/[ŁłĐđ]/g, (c) => ({ Ł: "L", ł: "l", Đ: "D", đ: "d" })[c]!)].map((ch) => (/[\x20-\x7e\xa0-\xff’‘“”–—•…]/.test(ch) ? ch : ch === "−" ? "-" : ch.normalize("NFD").replace(/[^\x20-\x7e]/g, "") || "?")).join("");

class Sheet {
  private text = new Map<string, PDFTextField>();
  private boxes: Array<[string, PDFCheckBox]> = [];
  private crosses: PDFCheckBox[] = [];
  constructor(readonly doc: PDFDocument, private font: PDFFont) {
    const form = doc.getForm();
    form.deleteXFA();
    for (const f of form.getFields()) {
      const name = f.getName();
      if (f instanceof PDFTextField) this.text.set(name.split(".").pop()!, f);
      else if (f instanceof PDFCheckBox) this.boxes.push([name, f]);
    }
  }
  has(field: string) { return this.text.has(field) || this.text.has(field + "[0]"); }
  put(field: string, value: string | number | undefined, size?: number) {
    if (value === undefined || value === "") return;
    const f = this.text.get(field.endsWith("]") ? field : field + "[0]");
    if (!f) throw new Error("No PDF field " + field);
    let v = latin(String(value));
    const max = f.getMaxLength();
    if (max !== undefined) v = v.slice(0, max);
    f.setText(v);
    const box = f.acroField.getWidgets()[0].getRectangle();
    // Shrink long names to fit instead of cutting them off.
    let s = size ?? Math.min(9, box.height - 2);
    while (!f.isCombed() && s > 4 && this.font.widthOfTextAtSize(v, s) > box.width - 4) s -= 0.5;
    f.setFontSize(s);
  }
  tick(suffix: string, on = true) {
    if (!on) return;
    const hit = this.boxes.filter(([n]) => n.endsWith("." + suffix));
    if (hit.length !== 1) throw new Error(`Checkbox ${suffix} matched ${hit.length}`);
    this.crosses.push(hit[0][1]);
  }
  finish(note: string) {
    const form = this.doc.getForm();
    form.updateFieldAppearances(this.font);
    // Draw each cross as plain lines, so it looks the same in every PDF viewer.
    const pages = this.doc.getPages();
    const marks = this.crosses.map((b) => {
      const w = b.acroField.getWidgets()[0], ref = this.doc.context.getObjectRef(w.dict);
      const page = pages.find((p) => p.ref === w.P()) ?? pages.find((p) => p.node.Annots()?.asArray().some((a) => a === ref))!;
      return { page, r: w.getRectangle() };
    });
    form.flatten({ updateFieldAppearances: false });
    for (const { page, r } of marks) {
      const a = { x: r.x + 1.6, y: r.y + 1.6 }, b = { x: r.x + r.width - 1.6, y: r.y + r.height - 1.6 };
      page.drawLine({ start: a, end: b, thickness: 1.3 });
      page.drawLine({ start: { x: a.x, y: b.y }, end: { x: b.x, y: a.y }, thickness: 1.3 });
    }
    for (const p of pages) p.drawText(latin(note), { x: 36, y: 9, size: 6.5, font: this.font, color: rgb(0.65, 0.14, 0.1) });
  }
}

const dash = (ssn?: string) => (ssn && /^\d{9}$/.test(ssn) ? `${ssn.slice(0, 3)}-${ssn.slice(3, 5)}-${ssn.slice(5)}` : "");
const REL: Record<Dependent["relation"], string> = { child: "Child", stepchild: "Stepchild", foster: "Foster child", grandchild: "Grandchild", sibling: "Sibling", "niece-nephew": "Niece/nephew", parent: "Parent", grandparent: "Grandparent", "aunt-uncle": "Aunt/uncle", "in-law": "In-law", other: "None" };

export interface Filled { id: string; name: string; title: string; bytes: Uint8Array; pages: number }

export async function fillForms(r: Result, load: Loader, note: string): Promise<Filled[]> {
  const out: Filled[] = [];
  for (const f of formsIn(r)) {
    const bytes = await load(f.pdf + ".pdf");
    const open = async () => {
      const doc = await PDFDocument.load(bytes);
      return new Sheet(doc, await doc.embedFont(StandardFonts.Helvetica));
    };
    const doc = f.id === "f8949" ? await fill8949(r, open, note) : f.id === "f8863" ? await fill8863(r, open, note, f) : await fillOne(r, await open(), note, f);
    out.push({ id: f.id, name: f.name, title: f.title, bytes: await doc.save(), pages: doc.getPageCount() });
  }
  return out;
}

export async function merge(list: Array<{ bytes: Uint8Array }>, title: string): Promise<Uint8Array> {
  const all = await PDFDocument.create();
  all.setTitle(title);
  for (const f of list) {
    const d = await PDFDocument.load(f.bytes);
    (await all.copyPages(d, d.getPageIndices())).forEach((p) => all.addPage(p));
  }
  return all.save();
}

function header(s: Sheet, r: Result, form: FormInfo) {
  const { you, spouse, status } = r.input;
  const owner = form.id === "f8889-spouse" ? spouse! : you;
  const joint = status === "mfj" && spouse && !form.id.startsWith("f8889");
  const name = `${owner.first} ${owner.last}${joint ? ` & ${spouse.first} ${spouse.last}` : ""}`.trim();
  const n = s.has("f1_01") ? ["f1_01", "f1_02"] : ["f1_1", "f1_2"];
  s.put(n[0], name);
  // Form 8863 splits the number into three boxes.
  if (form.id === "f8863") [[0, 3], [3, 5], [5, 9]].forEach(([a, b], k) => s.put(`f1_${2 + k}`, owner.ssn?.slice(a, b)));
  else s.put(n[1], dash(owner.ssn));
}

function lines(s: Sheet, r: Result, form: FormInfo) {
  for (const [id, l] of r.ledger.lines) {
    if (!form.prefix || !id.startsWith(form.prefix) || (l.value === 0 && !SHOW_ZERO.has(id))) continue;
    const field = MAP[form.pdf]?.[id.slice(form.prefix.length)];
    if (field) s.put(field, dollars(l.value));
  }
}

async function fillOne(r: Result, s: Sheet, note: string, form: FormInfo): Promise<PDFDocument> {
  const L = r.ledger, t = (id: string) => L.texts.get(id);
  if (form.id === "f1040") main(s, r); else header(s, r, form);
  if (form.id === "sei") eicChildren(s, r); else lines(s, r, form);
  if (form.id === "s1") s.put("f1_35", t("s1.8z.type"));
  if (form.id === "s1a") {
    for (const n of ["11", "19", "28"]) if (t("s1a." + n) !== undefined && L.get("s1a." + (Number(n) - 1))) s.put(MAP.f1040s1a[n], t("s1a." + n));
    s.put("f2_01", t("s1a.22a.vin"));
    s.put("f2_04", t("s1a.22b.vin"));
  }
  if (form.id === "s2") s.tick("c1_6[0]", t("s2.8box") === "1");
  if (form.id === "sa") {
    s.tick("c1_1[0]", t("sa.5abox") === "1");
    s.tick("c1_3[0]", t("sa.18") === "1");
    if (L.get("sa.16")) s.put("f1_28", "Gambling losses");
  }
  if (form.id === "sb") scheduleB(s, r);
  if (form.id === "sd") {
    s.tick("c1_1[1]");
    const both = L.get("sd.15") > 0 && L.get("sd.16") > 0;
    if (L.get("sd.16") > 0) s.tick(both ? "c2_1[0]" : "c2_1[1]");
    if (both) s.tick("c2_2[0]");
    else s.tick(L.get("1040.3a") > 0 ? "c2_3[0]" : "c2_3[1]");
  }
  if (form.id === "s8812") {
    s.put(MAP.f1040s8["4"], t("s8812.4")); s.put(MAP.f1040s8["6"], t("s8812.6"));
    s.tick(L.get("s8812.12") > 0 ? "c1_1[1]" : "c1_1[0]");
    if (L.get("s8812.16b")) {
      s.put("f2_3", t("s8812.4"));
      s.tick(L.get("s8812.18a") > 250000 ? "c2_1[1]" : "c2_1[0]");
      s.tick(L.get("s8812.16b") >= 510000 ? "c2_2[1]" : "c2_2[0]");
    }
  }
  if (form.id.startsWith("f8889")) {
    const p = form.prefix;
    s.tick(t(p + "1") === "family" ? "c1_1[1]" : "c1_1[0]");
    s.tick("c1_2[0]", t(p + "17a") === "1");
  }
  if (form.id === "f8880") s.put(MAP.f8880["9"], t("f8880.9")?.replace("0.", ""));
  if (form.id === "f2441") care(s, r);
  s.finish(note);
  return s.doc;
}

function main(s: Sheet, r: Result) {
  const i = r.input, L = r.ledger, rules = rulesFor(i.year), t = (id: string) => L.texts.get(id);
  s.put("f1_14", i.you.first); s.put("f1_15", i.you.last); s.put("f1_16", i.you.ssn);
  if (i.spouse && i.status === "mfj") { s.put("f1_17", i.spouse.first); s.put("f1_18", i.spouse.last); }
  if (i.spouse && (i.status === "mfj" || i.status === "mfs")) s.put("f1_19", i.spouse.ssn);
  if (i.status === "mfs" && i.spouse) s.put("f1_28", `${i.spouse.first} ${i.spouse.last}`);
  const died = (p: typeof i.you | undefined, f: number) => { if (p?.died) { const [y, m, d] = p.died.split("-"); s.tick("Page1[0].c1_3[0]"); s.put(`f1_${String(f).padStart(2, "0")}`, m); s.put(`f1_${String(f + 1).padStart(2, "0")}`, d); s.put(`f1_${String(f + 2).padStart(2, "0")}`, y); } };
  died(i.spouse, 8);
  s.put("f1_20", i.address.street); s.put("f1_21", i.address.apt); s.put("f1_22", i.address.city); s.put("f1_23", i.address.state); s.put("f1_24", i.address.zip);
  s.tick("c1_5[0]", i.usHomeOverHalf);
  s.tick({ single: "Checkbox_ReadOrder[0].c1_8[0]", mfj: "Checkbox_ReadOrder[0].c1_8[1]", mfs: "Checkbox_ReadOrder[0].c1_8[2]", hoh: "Page1[0].c1_8[0]", qss: "Page1[0].c1_8[1]" }[i.status]);
  if (i.hohChild && (i.status === "hoh" || i.status === "qss")) s.put("f1_29", i.hohChild);
  s.tick(i.digitalAssets ? "c1_10[0]" : "c1_10[1]");
  const deps = i.dependents.map((d) => ({ d, c: classify(d, rules, i.you.born) })).filter((x) => x.c.kind !== "no");
  if (deps.length > 4) { s.tick("c1_11[0]"); L.flag("review", "more-dependents", "More than four dependents", "The form has room for four. The rest go on an attached list. Your tax software does this for you."); }
  deps.slice(0, 4).forEach(({ d, c }, n) => {
    const D = `Dependent${n + 1}[0].`;
    s.put(`f1_${31 + n}`, d.first); s.put(`f1_${35 + n}`, d.last); s.put(`f1_${39 + n}`, d.ssn); s.put(`f1_${43 + n}`, REL[d.relation]);
    if (d.months > 6) { s.tick(`${D}c1_${12 + 2 * n}[0]`); s.tick(`${D}c1_${13 + 2 * n}[0]`, d.livedInUs); }
    s.tick(`${D}c1_${20 + 2 * n}[0]`, d.student); s.tick(`${D}c1_${21 + 2 * n}[0]`, d.disabled);
    if (c.childCredit) s.tick(`${D}c1_${28 + n}[0]`); else if (c.otherCredit) s.tick(`${D}c1_${28 + n}[1]`);
  });
  s.tick("c1_32[0]", (i.status === "mfs" || i.status === "hoh") && i.livedApartSixMonths);
  s.tick("c1_35[0]", t("1040.4c1") === "1"); s.tick("c1_36[0]", t("1040.4c2") === "1"); s.tick("c1_38[0]", t("1040.5c1") === "1");
  s.tick("c1_42[0]", i.status === "mfs" && i.livedApartAllYear && L.get("1040.6a") > 0);
  s.tick("c1_43[0]", t("1040.7b") === "1");
  s.tick("c2_1[0]", i.claimable.you); s.tick("c2_2[0]", i.status === "mfj" && i.claimable.spouse);
  s.tick("c2_3[0]", i.status === "mfs" && i.spouseItemizes);
  s.tick("c2_5[0]", i.you.born < rules.bornBefore65); s.tick("c2_6[0]", !!i.you.blind);
  if (i.status === "mfj" && i.spouse) { s.tick("c2_7[0]", i.spouse.born < rules.bornBefore65); s.tick("c2_8[0]", !!i.spouse.blind); }
  s.put("f2_40", i.you.occupation);
  if (i.status === "mfj") s.put("f2_42", i.spouse?.occupation);
}

function scheduleB(s: Sheet, r: Result) {
  const i = r.input, L = r.ledger;
  const two = (n: number) => String(n).padStart(2, "0");
  const rows = (list: Array<{ payer: string; v: Cents }>, first: number, what: string) => {
    const shown = list.length > 14 ? [...list.slice(0, 13), { payer: `Others (${list.length - 13}), see attached list`, v: list.slice(13).reduce((a, x) => a + x.v, 0) }] : list;
    if (list.length > 14) L.flag("review", "sb-rows-" + what, "More payers than Schedule B has room for", "Attach a list of the rest. Your tax software does this for you.");
    shown.forEach((x, n) => { s.put(`f1_${two(first + 2 * n)}`, x.payer); s.put(`f1_${two(first + 2 * n + 1)}`, dollars(x.v)); });
  };
  rows(i.int.map((d) => ({ payer: d.payer, v: d.interest + d.bondInterest })).filter((x) => x.v), 3, "int");
  rows(i.div.map((d) => ({ payer: d.payer, v: d.ordinary })).filter((x) => x.v), 34, "div");
  if (L.get("1040.2b")) { s.put(MAP.f1040sb["2"], dollars(L.get("1040.2b"))); s.put(MAP.f1040sb["4"], dollars(L.get("1040.2b"))); }
  if (L.get("1040.3b")) s.put(MAP.f1040sb["6"], dollars(L.get("1040.3b")));
  if (i.foreignAccount) { s.tick("TagcorrectingSubform[0].c1_1[0]"); L.flag("review", "fbar", "Foreign account", "You may also have to file FinCEN Form 114 (FBAR) and Form 8938. Those are separate from this return."); }
  else { s.tick("TagcorrectingSubform[0].c1_1[1]"); }
  s.tick("Page1[0].c1_3[1]");
}

function eicChildren(s: Sheet, r: Result) {
  const i = r.input, rules = rulesFor(i.year);
  i.dependents.filter((d) => classify(d, rules, i.you.born).eic).slice(0, 3).forEach((d, n) => {
    s.put(`f1_0${3 + n}`, `${d.first} ${d.last}`); s.put(`f1_0${6 + n}`, dash(d.ssn));
    [...d.born.slice(0, 4)].forEach((c, k) => s.put(`f1_${String(9 + n * 4 + k).padStart(2, "0")}`, c));
    if (ageAtYearEnd(d.born, i.year) >= 19) {
      const yn = (q: number, yes: boolean) => s.tick(n === 2 ? (yes ? `Yes_ReadOrder[0].c1_${q}[0]` : `Page1[0].c1_${q}[0]`) : yes ? `Yes_ReadOrder[0].c1_${q}[0]` : `Line4${q > 3 ? "b" : "a"}_Child${n + 1}_ReadOrder[0].c1_${q}[0]`);
      yn(1 + n, d.student);
      if (!d.student) yn(4 + n, d.disabled);
    }
    s.put(`f1_${21 + n}`, REL[d.relation]); s.put(`f1_${24 + n}`, Math.min(d.months, 12));
  });
}

function care(s: Sheet, r: Result) {
  const i = r.input, L = r.ledger, rules = rulesFor(i.year);
  s.tick("c1_2[0]", L.texts.get("f2441.B") === "1");
  if (i.careProviders.length > 3) { s.tick("c1_3[0]"); L.flag("review", "care-providers", "More than three care providers", "Attach a list of the others."); }
  i.careProviders.slice(0, 3).forEach((p, n) => {
    s.put(`f1_${3 + 4 * n}`, p.name); s.put(`f1_${4 + 4 * n}`, p.address); s.put(`f1_${5 + 4 * n}`, p.tin); s.tick(`c1_${4 + n}[1]`); s.put(`f1_${6 + 4 * n}`, dollars(p.paid));
  });
  // Part III costs already covered by tax-free benefits don't go in column (d).
  let covered = L.get("f2441.25");
  i.dependents.filter((d) => classify(d, rules, i.you.born).care && d.careCost).slice(0, 3).forEach((d, n) => {
    const use = Math.min(covered, d.careCost!); covered -= use;
    const b = 15 + 4 * n;
    s.put(`f1_${b}`, d.first); s.put(`f1_${b + 1}`, d.last); s.put(`f1_${b + 2}`, dash(d.ssn)); s.tick(`c1_${8 + n}[0]`, d.disabled && ageAtYearEnd(d.born, i.year) > 12);
    s.put(`f1_${b + 3}`, dollars(d.careCost! - use));
  });
  s.put("f1_32", L.texts.get("f2441.8"));
  if (L.get("f2441.12")) s.tick("c2_1[0]");
}

async function fill8863(r: Result, open: () => Promise<Sheet>, note: string, form: FormInfo): Promise<PDFDocument> {
  const L = r.ledger, i = r.input;
  const list = i.students.filter((s) => L.lines.has(`f8863.${s.id}.27`) || L.lines.has(`f8863.${s.id}.31`));
  let first: PDFDocument | null = null;
  for (const [n, st] of list.entries()) {
    const s = await open();
    if (n === 0) {
      header(s, r, form);
      lines(s, r, form);
      for (const [k, a] of [["6", "f1_10"], ["17", "f1_22"]]) {
        const v = L.texts.get("f8863." + k);
        if (v === undefined) continue;
        s.put(a, Number(v) >= 1000 ? "1" : "0"); s.put(k === "6" ? "f1_11" : "f1_23", String(Number(v) % 1000).padStart(3, "0"));
      }
      s.tick("c1_1[0]", L.texts.get("f8863.7box") === "1");
      L.flag("review", "school-details", "Two school details to add to Form 8863", "Page 2 also asks for the school’s address and whether last year’s 1098-T had box 7 checked. Add those when you file.");
    }
    const who = st.who === "you" ? i.you : st.who === "spouse" ? i.spouse! : i.dependents.find((d) => d.id === st.who)!;
    const joint = i.status === "mfj" && i.spouse;
    s.put("f2_1", `${i.you.first} ${i.you.last}${joint ? ` & ${i.spouse!.first} ${i.spouse!.last}` : ""}`);
    const split = (ssn: string | undefined, a: number) => { if (ssn) { s.put(`f2_${a}`, ssn.slice(0, 3)); s.put(`f2_${a + 1}`, ssn.slice(3, 5)); s.put(`f2_${a + 2}`, ssn.slice(5)); } };
    split(i.you.ssn, 2); split(who.ssn, 6);
    s.put("f2-5", `${who.first} ${who.last}`);
    s.put("f2_9", st.school);
    s.tick(`Line22a[0].c2_1[${st.got1098T ? 0 : 1}]`);
    [...(st.schoolEin ?? "").replace(/\D/g, "")].slice(0, 9).forEach((c, k) => s.put(`f2_${11 + k}`, c));
    const aotc = L.lines.has(`f8863.${st.id}.27`);
    s.tick(`c2_5[${st.usedFour ? 0 : 1}]`);
    if (!st.usedFour) { const half = st.halfTime && st.degree; s.tick(`c2_6[${half ? 0 : 1}]`); if (half) { s.tick(`c2_7[${st.finishedFour ? 0 : 1}]`); if (!st.finishedFour) s.tick(`c2_8[${st.felony ? 0 : 1}]`); } }
    for (const l of aotc ? ["27", "28", "29", "30"] : ["31"]) s.put(MAP.f8863[l], dollars(L.get(`f8863.${st.id}.${l}`)));
    s.finish(note);
    if (!first) first = s.doc;
    else first.addPage((await first.copyPages(await PDFDocument.load(await s.doc.save()), [1]))[0]);
  }
  return first!;
}

/** Which box a sale goes under on Form 8949. */
export const saleBox = (s: Sale) => (s.long ? (s.digital ? "JKL" : "DEF") : s.digital ? "GHI" : "ABC")[!s.onForm ? 2 : s.basisReported ? 0 : 1];

async function fill8949(r: Result, open: () => Promise<Sheet>, note: string): Promise<PDFDocument> {
  const out = await PDFDocument.create();
  const list = r.input.sales.filter((s) => !(s.onForm && s.basisReported && !s.adjust));
  for (const [page, letters] of [[1, "ABCGHI"], [2, "DEFJKL"]] as const)
    for (const [bi, letter] of [...letters].entries()) {
      const rows = list.filter((s) => saleBox(s) === letter);
      for (let at = 0; at < rows.length; at += 11) {
        const s = await open(), chunk = rows.slice(at, at + 11), f = (n: number) => `f${page}_${String(n).padStart(2, "0")}`;
        const i = r.input;
        s.put(f(1), `${i.you.first} ${i.you.last}${i.status === "mfj" && i.spouse ? ` & ${i.spouse.first} ${i.spouse.last}` : ""}`); s.put(f(2), dash(i.you.ssn));
        s.tick(`c${page}_1[${bi}]`);
        const total = [0, 0, 0, 0];
        chunk.forEach((x, n) => {
          const b = 3 + n * 8, gain = x.proceeds - x.cost + x.adjust;
          [x.what, x.acquired || "Various", x.sold || "Various"].forEach((v, k) => s.put(f(b + k), v, 7));
          s.put(f(b + 3), dollars(x.proceeds), 7); s.put(f(b + 4), dollars(x.cost), 7); if (x.adjust) { s.put(f(b + 5), x.code, 7); s.put(f(b + 6), dollars(x.adjust), 7); } s.put(f(b + 7), dollars(gain), 7);
          [x.proceeds, x.cost, x.adjust, gain].forEach((v, k) => (total[k] += v));
        });
        s.put(f(91), dollars(total[0]), 7); s.put(f(92), dollars(total[1]), 7); if (total[2]) s.put(f(94), dollars(total[2]), 7); s.put(f(95), dollars(total[3]), 7);
        s.finish(note);
        out.addPage((await out.copyPages(await PDFDocument.load(await s.doc.save()), [page - 1]))[0]);
      }
    }
  return out;
}
export type { Owner };
