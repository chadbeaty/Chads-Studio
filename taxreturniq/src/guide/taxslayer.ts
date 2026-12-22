import { KINDS, type FieldSpec, type TaxDoc } from "@/docs/types";
import { ids, used, type Ctx } from "@/questions/groups";
import type { Result } from "@/tax/engine/compute";
import type { Owner } from "@/tax/input";
import { parseMoney, plain, type Cents } from "@/tax/money";
import { STATUS_NAME } from "@/tax/rules";

/** What to type into TaxSlayer and where. TaxSlayer has no public way in, so a person does the typing. */
export interface Entry {
  id: string;
  field: string;
  /** What gets copied. */
  value: string;
  /** What's shown, when it should be masked. */
  shown?: string;
  why: string;
  source: string;
  status: "confirmed" | "from your answer" | "worked out" | "check";
}
export interface Section { id: string; title: string; path: string; keyword?: string; note?: string; entries: Entry[] }

export const GUIDE_BASIS = "Menu names come from the IRS’s own guide to TaxSlayer (Publication 4012, revised October 2026). The version you use at home may word some of them differently.";

const mask = (ssn: string) => "•••-••-" + ssn.slice(-4);
const dash = (ssn: string) => `${ssn.slice(0, 3)}-${ssn.slice(3, 5)}-${ssn.slice(5)}`;
const us = (d: string) => d.replace(/^(\d{4})-(\d\d)-(\d\d)$/, "$2/$3/$1");

export function buildGuide(c: Ctx, r: Result): Section[] {
  const { input: i, ledger: L } = r, out: Section[] = [];
  const section = (id: string, title: string, path: string, entries: Array<Entry | null>, o: { keyword?: string; note?: string } = {}) => {
    const list = entries.filter((e): e is Entry => !!e);
    if (list.length) out.push({ id, title, path, entries: list, ...o });
  };
  const said = (id: string, field: string, value: string | undefined, why = "", o: Partial<Entry> = {}): Entry | null => (value ? { id, field, value, why, source: "Your answers", status: "from your answer", ...o } : null);
  const cash = (id: string, field: string, v: Cents, why = "", o: Partial<Entry> = {}) => (v ? said(id, field, plain(v), why, o) : null);
  const line = (id: string, field: string, l: string, why: string): Entry => ({ id, field, value: plain(L.get(l)), why, source: "Worked out by the app", status: "worked out" });
  const box = (d: TaxDoc, f: FieldSpec, why = ""): Entry | null => {
    const v = d.fields[f.key]?.value;
    if (!v || (f.type === "money" && !parseMoney(v))) return null;
    return { id: `${d.id}.${f.key}`, field: `${f.box ? `Box ${f.box}: ` : ""}${f.label}`, value: f.type === "money" ? plain(parseMoney(v)!) : f.type === "yes" ? "Check the box" : v, why, source: `${KINDS[d.kind].name}${d.fields[f.key].page ? `, page ${d.fields[f.key].page}` : ""}`, status: d.status === "confirmed" ? "confirmed" : "check" };
  };
  const boxes = (d: TaxDoc, why: Record<string, string> = {}) => KINDS[d.kind].fields.map((f) => box(d, f, why[f.key]));
  const whose = (o: Owner) => (i.spouse && i.status === "mfj" ? `${i[o]?.first || (o === "you" ? "You" : "Spouse")}: ` : "");
  const from = (d: TaxDoc) => d.fields.employer?.value || d.fields.payer?.value || KINDS[d.kind].name;

  section("status", "Filing status", "Basic Information › Filing Status", [{ id: "status", field: "Status", value: STATUS_NAME[i.status], why: "The best result of the ones your answers allow.", source: "Worked out by the app", status: "worked out" }]);
  const who = (o: Owner) => {
    const p = i[o]; if (!p) return [];
    return [said(o + ".first", "First name and initial", p.first), said(o + ".last", "Last name", p.last), said(o + ".ssn", "Social Security number", p.ssn && dash(p.ssn), "", { shown: p.ssn && mask(p.ssn) }), said(o + ".born", "Date of birth", us(p.born)), said(o + ".occupation", "Occupation", p.occupation),
      i.claimable[o] ? said(o + ".claimable", "Can be claimed by someone else", "Yes", "This lowers the standard deduction.") : null, p.blind ? said(o + ".blind", "Blind", "Yes", "Adds to the standard deduction.") : null];
  };
  const a = i.address;
  section("you", "About you", "Basic Information › Personal Information", [...who("you"), said("street", "Address", [a.street, a.apt].filter(Boolean).join(" ")), said("city", "City", a.city), said("state", "State", a.state), said("zip", "ZIP code", a.zip)], { keyword: "PER" });
  if (i.status === "mfj") section("spouse", "About your spouse", "Basic Information › Personal Information", who("spouse"), { keyword: "PER" });
  for (const d of i.dependents) section("dep-" + d.id, d.first || "Dependent", "Basic Information › Dependents/Qualifying Person", [
    said(d.id + ".name", "Name", `${d.first} ${d.last}`), said(d.id + ".ssn", "Social Security number", d.ssn && dash(d.ssn), "", { shown: d.ssn && mask(d.ssn) }), said(d.id + ".born", "Date of birth", us(d.born)), said(d.id + ".rel", "Relationship", ({ child: "Son or daughter", stepchild: "Stepchild", foster: "Foster child", grandchild: "Grandchild", sibling: "Brother or sister", "niece-nephew": "Niece or nephew", parent: "Parent", grandparent: "Grandparent", "aunt-uncle": "Aunt or uncle", "in-law": "In-law", other: "None" })[d.relation]), said(d.id + ".months", "Months in your home", String(d.months), "More than half the year matters for most credits."), d.student ? said(d.id + ".student", "Full-time student", "Yes") : null, d.disabled ? said(d.id + ".disabled", "Disabled", "Yes") : null, cash(d.id + ".care", "Care costs", d.careCost ?? 0, "Used for the child and dependent care credit."),
  ]);

  for (const d of used(c, "w2")) section(d.id, `${whose(d.owner)}W-2 from ${from(d)}`, "Income › Form W-2 › Add a W-2 Wage Statement", boxes(d, { ssWages: "TaxSlayer may fill boxes 3 to 6 and 16 from box 1. Correct them if they don’t match." }), { keyword: "W", note: i.status === "mfj" ? "Pick whose W-2 it is first." : d.fields.careBenefits ? "Box 10 also needs Form 2441. See child care below." : undefined });
  for (const d of used(c, "1099-int")) section(d.id, `${whose(d.owner)}Interest from ${from(d)}`, "Income › Schedule B – Forms 1099-INT, DIV, OID › Interest or Dividend Income", boxes(d), { keyword: "INT" });
  for (const d of used(c, "1099-div")) section(d.id, `${whose(d.owner)}Dividends from ${from(d)}`, "Income › Schedule B – Forms 1099-INT, DIV, OID › Interest or Dividend Income", boxes(d), { keyword: "DIV" });
  for (const d of used(c, "1099-r")) {
    const x = i.r.find((r) => r.id === d.id);
    section(d.id, `${whose(d.owner)}1099-R from ${from(d)}`, "Income › Form 1099-R, RRB, SSA › Add or Edit a 1099-R", [...boxes(d), cash(d.id + ".rollover", "Rolled over", x?.rollover ?? 0, "Moved to another retirement account within 60 days, so it isn’t taxed."), cash(d.id + ".charity", "Sent to charity", x?.charity ?? 0, "A qualified charitable distribution. Look for Nontaxable Distributions on the same screen."), cash(d.id + ".exception", "Exempt from the 10% tax", x?.exception ?? 0)], { keyword: "-R" });
  }
  for (const d of used(c, "ssa-1099")) section(d.id, `${whose(d.owner)}Social Security`, "Income › Form 1099-R, RRB, SSA › Social Security Benefits/RRB-1099", boxes(d), { keyword: "SSA" });
  for (const d of used(c, "1099-b")) section(d.id, `${whose(d.owner)}Investment sales at ${from(d)}`, "Income › Schedule D/Form 8949", boxes(d), { keyword: "CAP", note: "These are totals. Attach or mail your broker’s statement if TaxSlayer asks for details of each sale." });
  for (const d of used(c, "1099-g")) section(d.id, `${whose(d.owner)}1099-G from ${from(d)}`, d.fields.unemployment && parseMoney(d.fields.unemployment.value) ? "Income › Form 1099-G Box 1" : "Income › Form 1099-G Box 2", [...boxes(d), L.get("s1.1") ? line(d.id + ".taxed", "Taxable part of your state refund", "s1.1", "Only taxed if deducting it helped you last year.") : null]);
  for (const d of used(c, "w-2g")) section(d.id, `${whose(d.owner)}Gambling winnings`, "Income › Other Income › Gambling Winnings W-2G", boxes(d), { keyword: "W2G" });
  for (const d of used(c, "1099-misc")) section(d.id, `${whose(d.owner)}1099-MISC from ${from(d)}`, "Income › 1099-MISC", boxes(d), { keyword: "MIS" });
  const loose = i.other.filter((o) => ids(c.a, "others").includes(o.id));
  section("other", "Other income", "Income › Other Income › Other Income Not Reported Elsewhere", loose.map((o) => cash("oth" + o.id, o.what, o.amount)));

  // Schedule 1-A is new. The IRS guide doesn't say where TaxSlayer keeps it.
  const NEW = "Search TaxSlayer for “Schedule 1-A”";
  const newNote = "This part is new for 2025. We couldn’t confirm the exact menu, so use TaxSlayer’s search box.";
  section("overtime", "Overtime", NEW, i.w2.map((w) => cash(`ot${w.id}`, `${w.employer}: qualified overtime`, w.overtime, "Only the extra half of time-and-a-half counts. Don’t enter your full overtime pay.", { status: "worked out" })), { note: newNote });
  section("tips", "Tips", NEW, i.w2.map((w) => cash(`tip${w.id}`, `${w.employer}: qualified tips`, w.tips)), { note: newNote });
  section("cars", "Car loan interest", NEW, i.carLoans.flatMap((x, n) => [said(`vin${n}`, "VIN", x.vin.toUpperCase()), cash(`car${n}`, "Interest paid", x.interest)]), { note: newNote });

  const each = (id: string, title: string, path: string, keyword: string, get: (o: Owner) => Cents, field: string) => section(id, title, path, (["you", "spouse"] as const).map((o) => cash(id + o, whose(o) + field, get(o))), { keyword });
  each("educator", "Classroom costs", "Deductions › Adjustments › Educator Expenses", "EDUCA", (o) => i.educator[o], "Supplies");
  for (const o of ["you", "spouse"] as const) { const h = i.hsa[o]; if (h) section("hsa" + o, `${whose(o)}Health savings account`, "Deductions › Adjustments › Health Savings Accounts (HSAs)", [said(o + "cov", "Coverage", h.coverage === "family" ? "Family" : "Self-only"), said(o + "mon", "Months covered", String(h.months)), cash(o + "own", "Money you put in yourself", h.own, "Leave out money that went in through payroll. That’s in box 12, code W."), cash(o + "out", "Total taken out", h.withdrawn), cash(o + "med", "Spent on medical costs", h.medical)], { keyword: "HSA" }); }
  each("ira", "Traditional IRA", "Deductions › Adjustments › Traditional IRA Contributions", "IRA D", (o) => i.ira[o].traditional, "Contribution");
  section("loan", "Student loan interest", "Deductions › Adjustments › Student Loan Interest Deduction", [cash("loan", "Interest paid", i.studentLoan)], { keyword: "STU" });
  if (r.forms.includes("sa")) {
    const t = i.itemized, P = "Deductions › Itemized Deductions › ";
    section("medical", "Medical costs", P + "Medical, Dental, and Vision Expenses", [cash("med", "Medical and dental", t.medical)], { keyword: "MED" });
    section("taxes", "Taxes you paid", P + "Taxes You Paid", [cash("re", "Real estate tax", t.realEstate), cash("veh", "Vehicle tax based on value", t.vehicleTax), cash("sales", "Sales tax", t.salesTax, "Use this or state income tax, not both."), cash("st", "State tax you sent in yourself", t.otherStateIncomeTax)], { keyword: "TAX", note: "State tax from your W-2s carries over by itself." });
    section("mortgage", "Mortgage", P + "Mortgage Interest and Expenses", t.mortgages.flatMap((m) => [cash(m.id + "i", `${m.lender}: interest on Form 1098`, m.interest), cash(m.id + "p", `${m.lender}: points`, m.points)]), { keyword: "MORT" });
    section("gifts", "Gifts to charity", P + "Gifts to Charity", [cash("cash", "Cash gifts", t.cash), cash("goods", "Goods", t.goods, "Over $500 needs Form 8283.")], { keyword: "CHARI" });
  } else section("standard", "Your deduction", "Deductions › Itemized Deductions", [{ id: "std", field: "Standard deduction", value: "Skip this section", why: "The standard deduction wins for you. TaxSlayer applies it by itself.", source: "Worked out by the app", status: "worked out" }]);

  const E = "Deductions › Credits Menu › ";
  if (r.forms.includes("f2441")) section("care", "Child and dependent care", E + "Child and Dependent Care Credit", i.careProviders.flatMap((p, n) => [said(`p${n}n`, "Provider", p.name), said(`p${n}a`, "Address", p.address), said(`p${n}t`, "Tax number", p.tin), cash(`p${n}p`, "Paid", p.paid)]), { keyword: "2441" });
  for (const s of i.students) { const pick = i.choose.education[s.id]; if (pick && pick !== "none") section("st" + s.id, `College: ${s.who === "you" ? i.you.first : s.who === "spouse" ? i.spouse?.first : i.dependents.find((d) => d.id === s.who)?.first}`, E + "Education Credits (Form 1098-T)", [
    { id: s.id + "k", field: "Which credit", value: pick === "aotc" ? "American opportunity credit" : "Lifetime learning credit", why: "This one gives you the best total.", source: "Worked out by the app", status: "worked out" }, said(s.id + "s", "School", s.school), said(s.id + "e", "School’s EIN", s.schoolEin), cash(s.id + "t", "Tuition and fees", s.tuition), cash(s.id + "b", "Books and supplies", pick === "aotc" ? s.books : 0), cash(s.id + "g", "Scholarships", s.scholarships)], { keyword: "8863" }); }
  if (r.forms.includes("f8880")) section("saver", "Saver’s credit", E + "Credit for Qualified Retirement Savings Contributions", [{ id: "sv", field: "Open this screen and confirm", value: "Yes", why: "Your 401(k) from the W-2 carries over, but the credit only shows up after you visit this screen.", source: "Worked out by the app", status: "worked out" }, cash("svw", "Recent withdrawals", i.saverWithdrawals), cash("svr", "Roth IRA contributions", i.ira.you.roth + i.ira.spouse.roth)], { keyword: "SAVE" });
  section("payments", "Payments you made", "Federal Section › Payments & Estimates", [cash("est", "Estimated payments for 2025", i.estimated), cash("ext", "Paid with an extension", i.extensionPaid)]);

  section("match", "Check that it matches", "Look at the finished 1040 in TaxSlayer", [
    line("m11", "Line 11a: adjusted gross income", "1040.11a", "If this is off, an income form or adjustment is different."), line("m15", "Line 15: taxable income", "1040.15", "If this is off, check your deductions."), line("m24", "Line 24: total tax", "1040.24", "If this is off, check your credits."), line("m33", "Line 33: total payments", "1040.33", "If this is off, check withholding in box 2."),
    r.net >= 0 ? line("m34", "Line 34: your refund", "1040.34", "This should match to the dollar.") : line("m37", "Line 37: what you owe", "1040.37", "This should match to the dollar."),
  ], { note: "If any number is different, stop and find out why before you file. Don’t file two versions." });
  return out;
}
export const entryKey = (s: Section, e: Entry) => `${s.id}/${e.id}/${e.value}`;
