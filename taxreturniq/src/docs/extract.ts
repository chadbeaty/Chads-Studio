import { fmt, parseMoney, type Cents } from "@/tax/money";
import { KINDS, type DocKind, type Field, type FieldSpec, type TaxDoc, type Token } from "./types";

/** Turns the words on a page into form boxes. Nothing here is trusted until the person confirms it. */
interface Line { words: Token[]; text: string; starts: number[]; y: number; page: number }
interface Hit { spec: FieldSpec; page: number; x0: number; x1: number; top: number; bottom: number; line: Line; end: number }

/** Joins pieces of one number that were split apart, such as "48," "210.33" or "$" "500". */
function joinNumbers(words: Token[]): Token[] {
  const out: Token[] = [];
  for (const w of words) {
    const p = out[out.length - 1];
    if (p && w.x - (p.x + p.w) < 0.45 * w.h && /^\$?[\d,]+[,.]?$/.test(p.text) && /^[,.]?\d+([,.]\d+)*$/.test(w.text) && (/[,.]$/.test(p.text) || /^[,.]/.test(w.text))) {
      out[out.length - 1] = { ...p, text: p.text + w.text, w: w.x + w.w - p.x, conf: Math.min(p.conf, w.conf) };
    } else out.push(w);
  }
  return out;
}

export function toLines(tokens: Token[]): Line[] {
  const lines: Token[][] = [];
  for (const t of [...tokens].filter((t) => t.text.trim()).sort((a, b) => a.page - b.page || a.y + a.h / 2 - (b.y + b.h / 2))) {
    const mid = t.y + t.h / 2;
    const at = lines.slice(-6).reverse().find((l) => l[0].page === t.page && Math.abs(l.reduce((s, w) => s + w.y + w.h / 2, 0) / l.length - mid) < 0.42 * Math.max(t.h, 6));
    if (at) at.push(t); else lines.push([t]);
  }
  return lines.map((l) => {
    const words = joinNumbers(l.sort((a, b) => a.x - b.x));
    let text = "";
    const starts = words.map((w) => { const s = text ? text.length + 1 : 0; text += (text ? " " : "") + w.text; return s; });
    return { words, text, starts, y: words[0].y, page: words[0].page };
  });
}

export function classify(tokens: Token[]): Map<number, DocKind[]> {
  const pages = new Map<number, string>();
  for (const l of toLines(tokens)) pages.set(l.page, (pages.get(l.page) ?? "") + "\n" + l.text);
  const out = new Map<number, DocKind[]>();
  for (const [p, text] of pages) {
    const found = (Object.keys(KINDS) as DocKind[]).filter((k) => KINDS[k].match.some((g) => g.every((r) => r.test(text))));
    const forms = found.filter((k) => !["childcare", "charity", "property-tax", "estimated"].includes(k));
    // Government forms win over loose word matches, and a blank-instructions page names many forms without showing any.
    let kinds = forms.length ? forms : found.slice(0, 1);
    if (kinds.includes("prior-1040")) kinds = ["prior-1040"];
    if (kinds.includes("w2")) kinds = ["w2"];
    if (/instructions for (recipient|employee|borrower|student|participant)/i.test(text) && kinds.every((k) => !/\d[\d,]*\.\d\d/.test(text) || k === "unknown")) kinds = [];
    if (kinds.length) out.set(p, kinds);
  }
  return out;
}

const MONEY = /^\(?-?\$?\(?(\d{1,3}(,\d{3})+|\d+)(\.\d{2})?\)?-?$/;
const isMoney = (s: string) => MONEY.test(s) && parseMoney(s.replace(/^(\(?)\$/, "$1").replace(/-$/, "")) !== null;
const cents = (s: string): Cents => parseMoney(s.replace(/-$/, "")) ?? 0;

function hits(lines: Line[], spec: FieldSpec): Hit[] {
  const out: Hit[] = [];
  for (const re of spec.find ?? []) {
    for (const line of lines) {
      for (const m of line.text.matchAll(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))) {
        const a = line.starts.findLastIndex((s) => s <= m.index!), b = line.starts.findLastIndex((s) => s < m.index! + m[0].length);
        const ws = line.words.slice(a, b + 1);
        // The box starts at its printed number, which can sit a few words before the part we matched.
        let k = a;
        while (k > 0 && a - k < 4 && !/^\d{1,2}[a-g]?$/.test(line.words[k].text) && line.words[k].x - (line.words[k - 1].x + line.words[k - 1].w) < 1.6 * line.words[k].h) k--;
        if (!/^\d{1,2}[a-g]?$/.test(line.words[k].text)) k = a;
        out.push({ spec, page: line.page, x0: line.words[k].x, x1: Math.max(...ws.map((w) => w.x + w.w)), top: Math.min(...ws.map((w) => w.y)), bottom: Math.max(...ws.map((w) => w.y + w.h)), line, end: b });
      }
    }
    if (out.length) break;
  }
  return out;
}

interface Found { token: Token; score: number; near?: number }

/** Printed labels we don't read. They mark where the box above or beside them ends. */
const STOPS = [/see instructions/i, /\b12[a-d]\b/, /\b14 ?other/i, /state wages/i, /local wages/i, /locality name/i, /\b15 ?state\b/i, /employee.?s (first )?name/i, /employee.?s (social|ssa|soc)/i, /control number/i, /investment expenses/i, /market discount/i, /account number/i, /897/i, /cash liquidation/i, /state distribution/i, /local distribution/i, /recipient.?s name/i];

/** The value belonging to a printed label: on the same line to the right, or in the same box underneath. */
function valueFor(h: Hit, lines: Line[], all: Hit[], ok: (t: Token) => boolean): Found | null {
  const height = Math.max(6, h.bottom - h.top);
  for (let i = h.end + 1; i < h.line.words.length; i++) {
    const w = h.line.words[i];
    if (ok(w) && (h.spec.type !== "money" || /[.,$]/.test(w.text))) return { token: w, score: 0.95 };
    const p = h.line.words[i - 1];
    // Words that follow straight on are the rest of the label. A gap means the next box has started.
    if ((/[a-z]{3,}/i.test(w.text) && w.x - (p.x + p.w) > 1.2 * w.h) || w.x - h.x1 > 330) break;
  }
  const right = Math.min(h.x0 + 230, ...all.filter((o) => o.page === h.page && o !== h && o.x0 > h.x1 - 4 && Math.abs(o.top - h.top) < 1.4 * height).map((o) => o.x0 - 3));
  const floor = Math.min(h.bottom + Math.max(34, 4.2 * height), ...all.filter((o) => o.page === h.page && o.top > h.bottom + 2 && o.x0 < right && o.x1 > h.x0 - 6).map((o) => o.top + 1));
  let best: Found | null = null;
  for (const line of lines) {
    if (line.page !== h.page || line.y < h.top - 2 || line.y > floor) continue;
    for (const w of line.words) {
      const mid = w.y + w.h / 2;
      if (mid <= h.bottom - 1 || mid >= floor + 1 || w.x < h.x0 - 16 || w.x + 2 > right || !ok(w)) continue;
      // An amount with cents beats a bare number, which is often part of a label.
      const d = mid - h.bottom + (h.spec.type === "money" && !/[.,]/.test(w.text) ? 100 : 0);
      if (!best || d < best.score) best = { token: w, score: d };
    }
  }
  return best && { token: best.token, score: 0.95, near: best.score };
}

const at = (t: Token) => ({ x: t.x, y: t.y, w: t.w, h: t.h });

/** Several copies of the same form are common. The value most copies agree on wins. */
function vote(found: Found[], norm: (s: string) => string): Field | null {
  if (!found.length) return null;
  const by = new Map<string, Found[]>();
  for (const f of found) by.set(norm(f.token.text), [...(by.get(norm(f.token.text)) ?? []), f]);
  const [value, group] = [...by].sort((a, b) => b[1].length - a[1].length || b[1][0].score - a[1][0].score)[0];
  const best = group.reduce((a, b) => (b.token.conf > a.token.conf ? b : a));
  const agree = group.length / found.length;
  return { value, confidence: Math.min(best.score, best.token.conf) * (agree === 1 ? 1 : agree > 0.5 ? 0.9 : 0.6), page: best.token.page, at: at(best.token), by: "read", ...(agree < 1 ? { note: "The copies on this form don’t all match." } : {}) };
}

export interface Read { kind: DocKind; year?: number; pages: number[]; fields: Record<string, Field>; problems: string[]; names: string }

export function readForm(kind: DocKind, tokens: Token[]): Read {
  const lines = toLines(tokens), specs = KINDS[kind].fields, stop: FieldSpec = { key: "", label: "", type: "text", find: [] };
  const all = [...specs.flatMap((s) => hits(lines, s)), ...STOPS.flatMap((r) => hits(lines, { ...stop, find: [r] }))];
  const text = lines.map((l) => l.text).join("\n");
  const fields: Record<string, Field> = {};
  const put = (k: string, f: Field | null) => { if (f) fields[k] = f; };
  // One printed amount belongs to one box: the closest label keeps it.
  const claims = new Map<Hit, Found>(), owner = new Map<Token, number>();
  for (const h of all) if (h.spec.type === "money") {
    const v = valueFor(h, lines, all, (t) => isMoney(t.text) && !/^\d{1,2}$/.test(t.text));
    if (v) { claims.set(h, v); owner.set(v.token, Math.min(owner.get(v.token) ?? Infinity, v.near ?? 0)); }
  }
  for (const spec of specs) {
    const mine = all.filter((h) => h.spec === spec);
    if (spec.type === "money") {
      const f = vote(mine.map((h) => claims.get(h)).filter((v): v is Found => !!v && (v.near ?? 0) <= owner.get(v.token)!), (s) => (cents(s) / 100).toFixed(2));
      // A bare number with no cents might be a box number, a ZIP or an account number.
      if (f && !/[.,]/.test(mine.length ? tokenAt(tokens, f) : "")) f.confidence *= 0.8;
      put(spec.key, f);
    } else if (spec.type === "ein") {
      const eins = tokens.filter((t) => /^\d{2}-\d{7}$/.test(t.text)).map((token) => ({ token, score: 0.95 }));
      put(spec.key, vote(eins, (s) => s));
    } else if (spec.type === "yes") {
      const ticked = mine.map((h) => valueFor(h, lines, all, (t) => /^([xX✓✔☒☑]|yes|on)$/.test(t.text))).filter((x) => !!x);
      if (ticked.length) put(spec.key, { ...vote(ticked, () => "yes")!, confidence: ticked[0].token.conf === 1 ? 0.9 : 0.7 });
    } else if (spec.type === "text") put(spec.key, nameBelow(mine, lines));
    else if (spec.key === "codes") put(spec.key, vote(mine.map((h) => valueFor(h, lines, all, (t) => /^([1-9A-Z]|[1-9][A-Z]|[A-Z][1-9])$/.test(t.text))).filter((x) => !!x), (s) => s));
  }
  const problems: string[] = [];
  if (kind === "w2") w2Extras(lines, tokens, fields, problems);
  const year = yearOn(text, kind);
  const names = lines.filter((l) => /[A-Za-z]{2,} [A-Za-z]/.test(l.text)).map((l) => l.text).join(" ").toLowerCase();
  return { kind, year, pages: [...new Set(tokens.map((t) => t.page))], fields, problems: [...problems, ...checks(kind, fields)], names };
}
const tokenAt = (tokens: Token[], f: Field) => tokens.find((t) => t.page === f.page && t.x === f.at!.x && t.y === f.at!.y)?.text ?? f.value;

function yearOn(text: string, kind: DocKind): number | undefined {
  // "Rev. January 2024" is when the form was designed, not the year it covers.
  text = text.replace(/rev\.? *[a-z]* *20\d\d/gi, "").replace(/©? *20\d\d +(adp|intuit|paychex)/gi, "");
  const said = text.match(/(?:calendar|tax) year *(20[12]\d)/i);
  if (said) return Number(said[1]);
  const years = [...text.matchAll(/\b(20[12]\d)\b/g)].map((m) => Number(m[1]));
  if (!years.length) return undefined;
  if (kind === "childcare" || kind === "charity" || kind === "property-tax" || kind === "estimated") return undefined;
  const n = new Map<number, number>();
  years.forEach((y) => n.set(y, (n.get(y) ?? 0) + 1));
  return [...n].sort((a, b) => b[1] - a[1])[0][0];
}

function nameBelow(hs: Hit[], lines: Line[]): Field | null {
  for (const h of hs) {
    const below = lines.filter((l) => l.page === h.page && l.y > h.bottom - 2 && l.y < h.bottom + 62);
    for (const l of below) {
      const ws = l.words.filter((w) => w.x >= h.x0 - 14 && w.x < h.x0 + 210);
      // Stop at a wide gap: the next box starts there.
      const cut = ws.findIndex((w, i) => i > 0 && w.x - (ws[i - 1].x + ws[i - 1].w) > 2.2 * w.h);
      const run = cut < 0 ? ws : ws.slice(0, cut);
      const s = run.map((w) => w.text).join(" ").trim();
      if (/[A-Za-z]{2,}/.test(s) && !/(omb no|void|corrected|control number|street address|zip code|telephone|province|foreign postal|\btin\b|calendar year|form 1|employer identification)/i.test(s))
        return { value: s.slice(0, 60), confidence: Math.min(...run.map((w) => w.conf)) * 0.9, page: h.page, at: { x: run[0].x, y: run[0].y, w: run.at(-1)!.x + run.at(-1)!.w - run[0].x, h: run[0].h }, by: "read" };
    }
  }
  return null;
}

const CODES = /^(A|B|C|D|E|F|G|H|J|K|L|M|N|P|Q|R|S|T|V|W|Y|Z|AA|BB|DD|EE|FF|GG|HH|II|TA|TP|TT)$/;

function w2Extras(lines: Line[], tokens: Token[], f: Record<string, Field>, problems: string[]) {
  // Box 12: a letter code followed by an amount on the same line.
  const pairs = new Map<string, { code: Token; amount: Token; n: number }>();
  for (const l of lines)
    l.words.forEach((w, i) => {
      if (!CODES.test(w.text)) return;
      const next = l.words.slice(i + 1, i + 4).find((x) => isMoney(x.text) && /[.,]/.test(x.text));
      if (!next || next.x - (w.x + w.w) > 115 || l.words.slice(i + 1, l.words.indexOf(next)).some((x) => /[A-Za-z]{2,}/.test(x.text))) return;
      const key = w.text + cents(next.text), p = pairs.get(key);
      if (p) p.n++; else pairs.set(key, { code: w, amount: next, n: 1 });
    });
  const most = Math.max(0, ...[...pairs.values()].map((p) => p.n));
  [...pairs.values()].filter((p) => p.n * 2 > most).sort((a, b) => a.code.page - b.code.page || a.code.y - b.code.y).slice(0, 4).forEach((p, i) => {
    const l = "abcd"[i], c = Math.min(0.92, p.code.conf, p.amount.conf);
    f[`12${l}.code`] = { value: p.code.text, confidence: c, page: p.code.page, at: at(p.code), by: "read" };
    f[`12${l}.amount`] = { value: (cents(p.amount.text) / 100).toFixed(2), confidence: c, page: p.amount.page, at: at(p.amount), by: "read" };
  });
  if (pairs.size > 4) problems.push("There may be more than four box 12 codes. Check the paper.");
  rescue(tokens, f);
}

/** Social Security tax is 6.2% of box 3 and Medicare is 1.45% of box 5. That lets us find or prove the boxes by arithmetic. */
function rescue(tokens: Token[], f: Record<string, Field>) {
  const money = tokens.filter((t) => isMoney(t.text) && /\./.test(t.text));
  const pair = (base: string, tax: string, rate: number) => {
    const b = f[base] && cents(f[base].value), x = f[tax] && cents(f[tax].value);
    if (b !== undefined && x !== undefined && Math.abs(b * rate - x) <= 5) return;
    if (b && !f[tax]) { const t = money.find((m) => Math.abs(cents(m.text) - b * rate) <= 3); if (t) f[tax] = { value: (cents(t.text) / 100).toFixed(2), confidence: 0.86, page: t.page, at: at(t), by: "read" }; return; }
    if (!f[base] && x) { const t = money.find((m) => Math.abs(cents(m.text) * rate - x) <= 3); if (t) f[base] = { value: (cents(t.text) / 100).toFixed(2), confidence: 0.86, page: t.page, at: at(t), by: "read" }; return; }
    if (b === undefined && x === undefined)
      for (const m of money) { const t = money.find((q) => cents(m.text) > 10000 && Math.abs(cents(q.text) - cents(m.text) * rate) <= 1); if (t) { f[base] = { value: (cents(m.text) / 100).toFixed(2), confidence: 0.8, page: m.page, at: at(m), by: "read" }; f[tax] = { value: (cents(t.text) / 100).toFixed(2), confidence: 0.8, page: t.page, at: at(t), by: "read" }; return; } }
  };
  pair("ssWages", "ssTax", 0.062);
  pair("medWages", "medTax", 0.0145);
}

/** Things that should add up. Runs after reading and again after every correction. */
export function checks(kind: DocKind, f: Record<string, Field>): string[] {
  const out: string[] = [], v = (k: string) => (f[k]?.value ? parseMoney(f[k].value) ?? 0 : 0);
  const doubt = (keys: string[], why: string) => { out.push(why); for (const k of keys) if (f[k]?.by === "read") f[k].confidence = Math.min(f[k].confidence, 0.6); };
  if (kind === "w2") {
    if (v("ssWages") || v("ssTax")) {
      const want = Math.round((v("ssWages") + v("ssTips")) * 0.062);
      if (Math.abs(want - v("ssTax")) > 100) doubt(["ssWages", "ssTax"], `Box 4 is usually 6.2% of boxes 3 and 7. That would be ${fmt(want)}. Check both against your W-2.`);
    }
    if (v("medWages") || v("medTax")) {
      const base = Math.round(v("medWages") * 0.0145), want = base + Math.max(0, Math.round((v("medWages") - 20000000) * 0.009));
      if (Math.abs(want - v("medTax")) > 100 && Math.abs(base - v("medTax")) > 100) doubt(["medWages", "medTax"], `Box 6 is usually 1.45% of box 5. That would be ${fmt(want)}. Check both against your W-2.`);
    }
    if (v("ssWages") + v("ssTips") > 17610000) doubt(["ssWages"], "Box 3 can’t be more than $176,100 for 2025.");
    if (v("fedTax") > v("wages") * 0.45 && v("fedTax") > 0) doubt(["wages", "fedTax"], "Box 2 looks too high next to box 1.");
    if (v("medWages") && v("wages") > v("medWages") * 1.15 + 100) doubt(["wages", "medWages"], "Box 1 is usually not more than box 5. Check both.");
  }
  if (kind === "1099-div" && v("qualified") > v("ordinary")) doubt(["ordinary", "qualified"], "Box 1b can’t be more than box 1a.");
  if (kind === "1099-r" && v("taxable") > v("gross")) doubt(["gross", "taxable"], "Box 2a can’t be more than box 1.");
  return out;
}

/** Splits one file into the separate tax forms inside it. */
export function readAll(tokens: Token[]): Read[] {
  const kinds = classify(tokens), out: Read[] = [];
  const names = new Set([...kinds.values()].flat());
  for (const kind of names) {
    const pages = [...kinds].filter(([, k]) => k.includes(kind)).map(([p]) => p);
    const on = (ps: number[]) => tokens.filter((t) => ps.includes(t.page));
    if (kind === "w2" || kind === "1099-r" || kind === "1099-g") {
      // Two different jobs can sit in one PDF. Different money on different pages means different forms.
      const groups = new Map<string, number[]>();
      for (const p of pages) {
        const r = readForm(kind, on([p])), id = [r.fields.ein?.value, r.fields.wages?.value ?? r.fields.gross?.value ?? r.fields.unemployment?.value].join("|");
        if (id === "|") continue;
        groups.set(id, [...(groups.get(id) ?? []), p]);
      }
      if (groups.size > 1) { for (const ps of groups.values()) out.push(readForm(kind, on(ps))); continue; }
    }
    out.push(readForm(kind, on(pages)));
  }
  return out;
}

/** Same form loaded twice: same kind and the same main numbers. */
export function duplicateOf(d: Pick<TaxDoc, "kind" | "fields" | "id">, others: TaxDoc[]): TaxDoc | undefined {
  const main = KINDS[d.kind].fields.filter((s) => s.type === "money" && s.key1).map((s) => s.key);
  const sig = (x: Pick<TaxDoc, "fields">) => main.map((k) => parseMoney(x.fields[k]?.value ?? "") ?? 0);
  const mine = sig(d);
  if (!mine.some(Boolean)) return undefined;
  return others.find((o) => o.id !== d.id && o.kind === d.kind && o.status !== "set-aside" && sig(o).every((x, i) => x === mine[i]) && (!o.fields.ein || !d.fields.ein || o.fields.ein.value === d.fields.ein.value));
}
