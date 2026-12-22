import type { Owner, TaxInput } from "../input";
import { fmt, mul, nonNeg, sum, toDollar, usd, type Cents } from "../money";
import { ageAtYearEnd, bothSsn, classify } from "../people";
import { rulesFor, type RulePack } from "../rules";
import { Ledger } from "../trace";
import { eicTable, gainTax, incomeTax, taxableBenefits } from "./tax";

export interface Result {
  input: TaxInput;
  ledger: Ledger;
  forms: string[];
  /** Positive: refund. Negative: you owe. */
  net: Cents;
  totalTax: Cents;
  agi: Cents;
  taxable: Cents;
}

const doc = (d: { id: string }, box: string) => `doc:${d.id}.${box}`;
const DEFERRALS = ["D", "E", "F", "G", "S", "AA", "BB", "EE"];
const pct = (c: Cents, p: number) => toDollar(mul(c, p, 100));
const bps = (c: Cents, b: number) => toDollar(mul(c, b, 10000));

/** Works one complete return from confirmed facts. Same input, same answer, every time. */
export function compute(input: TaxInput): Result {
  const r = rulesFor(input.year);
  const L = new Ledger();
  const i = input;
  const joint = i.status === "mfj";
  const off = (what: string) => i.omit.includes(what);
  const owners: Owner[] = joint ? ["you", "spouse"] : ["you"];
  const pick = <T,>(v: { mfj: T; other: T }) => (joint ? v.mfj : v.other);

  for (const s of i.outside) L.flag("block", "outside-" + s.slice(0, 40), "Outside what this app can finish", s);
  if (joint && !i.spouse) L.flag("block", "no-spouse", "Spouse details are missing", "A joint return needs your spouse’s name and date of birth.");

  const wages = income(L, i);
  const people = i.dependents.map((d) => ({ d, c: classify(d, r, i.you.born) }));

  // ---- Form 2441 Part III feeds wages, so it comes before the income total ----
  const earnedRaw = (o: Owner) => sum(i.w2.filter((w) => w.owner === o && !w.statutory).map((w) => w.wages));
  const care = careBenefits(L, i, r, people, earnedRaw);
  L.set("1040.1z", L.add("1040.1a", "1040.1e", "1040.1h"), "Total wages", ["1040.1a", "1040.1e", "1040.1h"]);

  const gains = capitalGains(L, i, r);
  otherIncome(L, i, r);

  // ---- Adjustments that don't depend on Social Security ----
  for (const o of owners) {
    const v = Math.min(i.educator[o], r.educator);
    if (i.educator[o] > r.educator) L.flag("info", "educator-cap-" + o, "Classroom costs are over the limit", `Only ${fmt(r.educator)} per educator counts.`);
    if (v) L.set("s1.11." + o, v, "Educator expenses", ["answer:educator." + o], { rule: "educator" });
  }
  L.set("s1.11", L.add("s1.11.you", "s1.11.spouse"), "Educator expenses", ["answer:educator.you", "answer:educator.spouse"], { rule: "educator" });
  hsa(L, i, r, owners);
  L.set("s1.18", sum(i.int.map((d) => d.penalty)), "Early withdrawal penalty", i.int.filter((d) => d.penalty).map((d) => doc(d, "2")));
  L.set("s1.24a", i.juryPaidOver, "Jury pay you gave your employer", ["answer:juryPaidOver"]);
  L.set("s1.25", L.get("s1.24a"), "Other adjustments", ["s1.24a"]);

  // ---- Social Security, IRA and student loan depend on each other; Pub. 590-A order ----
  const benefits = L.set("1040.6a", sum(i.ssa.map((d) => d.benefits)), "Social Security benefits", i.ssa.map((d) => doc(d, "5")));
  const base = L.add("1040.1z", "1040.2b", "1040.3b", "1040.4b", "1040.5b", "1040.7a", "1040.8");
  const adj = L.add("s1.11", "s1.13", "s1.18", "s1.25");
  const benefitsTaxed = (ira: Cents) => taxableBenefits(benefits, base + L.get("1040.2a") - adj - ira, i.status, i.livedApartAllYear, r);
  const ira = iraDeduction(L, i, r, owners, base + benefitsTaxed(0) - adj + 0, earnedRaw);
  L.set("s1.20", ira, "IRA deduction", owners.map((o) => `answer:ira.${o}.traditional`), { rule: "ira" });
  L.set("1040.6b", benefitsTaxed(ira), "Taxable Social Security", ["1040.6a", "1040.2a"], { rule: "ss-benefits", how: "Social Security Benefits Worksheet" });

  L.set("1040.9", base + L.get("1040.6b"), "Total income", ["1040.1z", "1040.2b", "1040.3b", "1040.4b", "1040.5b", "1040.6b", "1040.7a", "1040.8"]);
  studentLoan(L, i, r, adj);
  L.set("s1.26", L.add("s1.11", "s1.13", "s1.18", "s1.20", "s1.21", "s1.25"), "Total adjustments", ["s1.11", "s1.13", "s1.18", "s1.20", "s1.21", "s1.25"]);
  L.set("1040.10", L.get("s1.26"), "Adjustments to income", ["s1.26"]);
  const agi = L.set("1040.11a", L.get("1040.9") - L.get("1040.10"), "Adjusted gross income", ["1040.9", "1040.10"]);
  L.set("1040.11b", agi, "Adjusted gross income", ["1040.11a"]);
  if (L.get("s1.26") || L.get("s1.10")) L.forms.add("s1");
  if (ira && i.saverWithdrawals === 0 && agi < 0) L.flag("review", "negative-agi", "Income is below zero", "Have a professional check for a net operating loss.");

  // ---- Deductions ----
  const standard = standardDeduction(L, i, r);
  const itemized = itemize(L, i, r, agi);
  const useItemized = i.choose.deduction === "itemized";
  if (useItemized) L.forms.add("sa");
  L.set("1040.12e", useItemized ? itemized : standard, useItemized ? "Itemized deductions" : "Standard deduction", useItemized ? ["sa.17"] : ["ws.standard"], { rule: useItemized ? undefined : "standard-deduction" });
  if (useItemized && itemized < standard) L.text("sa.18", "1");
  extraDeductions(L, i, r, agi);
  const before = nonNeg(agi - L.get("1040.12e") - L.get("1040.13b"));
  const reit = off("reit") ? 0 : sum(i.div.map((d) => d.reit));
  if (reit > 0) {
    L.forms.add("f8995");
    if (before > pick(r.qbi.limit)) L.flag("review", "qbi-8995a", "Form 8995-A needed", "Your income is over the limit for the short Form 8995. The amount for these dividends is the same, but the longer form must be filed. Your tax software will do that.");
    const l6 = L.set("f8995.6", reit, "Section 199A dividends", i.div.filter((d) => d.reit).map((d) => doc(d, "5")), { rule: "qbi-reit" });
    L.set("f8995.8", l6, "Total", ["f8995.6"]);
    L.set("f8995.9", pct(l6, 20), "20% of those dividends", ["f8995.8"], { rule: "qbi-reit" });
    L.set("f8995.10", L.get("f8995.9"), "Deduction before the limit", ["f8995.9"]);
    L.set("f8995.11", before, "Taxable income before this deduction", ["1040.11b", "1040.12e", "1040.13b"]);
    L.set("f8995.12", gains.net + L.get("1040.3a"), "Net capital gain and qualified dividends", ["1040.3a", "1040.7a"]);
    L.set("f8995.13", nonNeg(before - L.get("f8995.12")), "Income the limit is based on", ["f8995.11", "f8995.12"]);
    L.set("f8995.14", pct(L.get("f8995.13"), 20), "Income limit", ["f8995.13"]);
    L.set("f8995.15", Math.min(L.get("f8995.10"), L.get("f8995.14")), "Deduction", ["f8995.10", "f8995.14"], { rule: "qbi-reit" });
  }
  L.set("1040.13a", L.get("f8995.15"), "Qualified business income deduction", ["f8995.15"], { rule: "qbi-reit" });
  L.set("1040.14", L.add("1040.12e", "1040.13a", "1040.13b"), "Total deductions", ["1040.12e", "1040.13a", "1040.13b"]);
  const taxable = L.set("1040.15", nonNeg(agi - L.get("1040.14")), "Taxable income", ["1040.11b", "1040.14"]);

  // ---- Tax ----
  const qd = L.get("1040.3a");
  const gt = gainTax(taxable, qd, gains.net, i.status, r);
  const special = qd > 0 || gains.net > 0;
  L.set("1040.16", special ? gt.tax : incomeTax(taxable, i.status, r), "Tax", ["1040.15"], {
    rule: special ? "cap-gain-rates" : "tax-brackets",
    how: special ? "Qualified Dividends and Capital Gain Tax Worksheet" : taxable < usd(100000) ? "IRS Tax Table" : "Tax Computation Worksheet",
  });
  amt(L, i, r, useItemized, special ? qd + gains.net : 0, gt.ordinary);
  L.set("1040.17", L.get("s2.3"), "Extra taxes, Schedule 2 Part I", ["s2.3"]);
  const l18 = L.set("1040.18", L.add("1040.16", "1040.17"), "Tax before credits", ["1040.16", "1040.17"]);

  // ---- Credits, in the order the forms limit them ----
  if (!off("foreign-tax")) foreignTax(L, i, r);
  if (!off("care")) careCredit(L, i, r, people, earnedRaw, care, l18);
  education(L, i, r, people, l18);
  if (!off("saver")) saver(L, i, r, owners, l18);
  L.set("s3.8", L.add("s3.1", "s3.2", "s3.3", "s3.4"), "Credits from Schedule 3", ["s3.1", "s3.2", "s3.3", "s3.4"]);

  // ---- Other taxes ----
  otherTaxes(L, i, r);

  // ---- Child credits ----
  const excess = excessSocialSecurity(L, i, r, owners);
  const kids = people.filter((p) => p.c.childCredit);
  const others = people.filter((p) => p.c.otherCredit);
  if (!off("eic")) eic(L, i, r, people, agi);
  if (!off("children")) childCredits(L, i, r, kids.length, others.length, l18, excess);

  L.set("1040.20", L.get("s3.8"), "Credits from Schedule 3", ["s3.8"]);
  L.set("1040.21", L.add("1040.19", "1040.20"), "Total credits", ["1040.19", "1040.20"]);
  L.set("1040.22", nonNeg(l18 - L.get("1040.21")), "Tax after credits", ["1040.18", "1040.21"]);
  L.set("1040.23", L.get("s2.21"), "Other taxes", ["s2.21"]);
  const totalTax = L.set("1040.24", L.add("1040.22", "1040.23"), "Total tax", ["1040.22", "1040.23"]);

  payments(L, i);
  L.set("1040.32", L.add("1040.27a", "1040.28", "1040.29", "1040.31"), "Refundable credits and other payments", ["1040.27a", "1040.28", "1040.29", "1040.31"]);
  L.set("1040.33", L.add("1040.25d", "1040.26", "1040.32"), "Total payments", ["1040.25d", "1040.26", "1040.32"]);
  const net = L.get("1040.33") - totalTax;
  if (net > 0) {
    L.set("1040.34", net, "Amount you overpaid", ["1040.33", "1040.24"]);
    L.set("1040.35a", net, "Your refund", ["1040.34"]);
  } else {
    L.set("1040.37", -net, "Amount you owe", ["1040.24", "1040.33"]);
  }
  if (-net >= usd(1000) && L.get("1040.25d") + L.get("1040.26") < mul(totalTax, 90, 100))
    L.flag("info", "underpaid", "The IRS may add a penalty", "You paid in less than 90% of the tax during the year. The IRS can add an underpayment penalty. This app doesn’t figure it. You can leave it blank and the IRS will bill you, or let your tax software work it out.");

  if (L.add("s2.3", "s2.21")) L.forms.add("s2");
  if (L.add("s3.8", "s3.15")) L.forms.add("s3");
  if (L.get("1040.13b")) L.forms.add("s1a");
  if (L.get("1040.2b") > usd(1500) || L.get("1040.3b") > usd(1500) || i.foreignAccount) L.forms.add("sb");
  L.forms.add("f1040");
  if (wages === 0 && L.get("1040.9") === 0) L.flag("info", "no-income", "No income yet", "Add a W-2 or another income form to get started.");

  return { input, ledger: L, forms: [...L.forms], net, totalTax, agi, taxable };
}

// ------------------------------------------------------------------ income

function income(L: Ledger, i: TaxInput): Cents {
  const w2 = i.w2.filter((w) => !w.statutory);
  for (const w of i.w2) {
    if (w.statutory) L.flag("block", "statutory", "Statutory employee W-2", `The W-2 from ${w.employer} has “Statutory employee” checked. That income goes on Schedule C, which this app doesn’t prepare.`);
    if (w.allocatedTips) L.flag("review", "allocated-tips", "Allocated tips in box 8", `The W-2 from ${w.employer} shows allocated tips. They usually have to be reported on Form 4137, which this app doesn’t prepare.`);
    if (w.nonqualified) L.flag("review", "nonqualified", "Box 11 has an amount", `The W-2 from ${w.employer} shows a nonqualified plan amount. Check how it should be reported.`);
    for (const b of w.box12) {
      if (["A", "B", "M", "N", "K", "Z"].includes(b.code)) L.flag("block", "w2-" + b.code, `Box 12 code ${b.code} needs extra tax`, "That code carries a tax this app doesn’t prepare.");
      if (["R", "T", "Q", "H", "V", "GG", "HH", "II", "L", "P"].includes(b.code) && !["V"].includes(b.code)) L.flag("review", "w2-" + b.code, `Box 12 code ${b.code}`, { Q: "Tax-free combat pay. Counting it could raise your earned income or child credit. This app doesn’t test that choice, so compare it in your tax software.", T: "Adoption benefits need Form 8839, which this app doesn’t prepare.", R: "Archer MSA contributions need Form 8853." }[b.code] ?? "Check whether this amount changes your return. This app doesn’t use it.");
    }
  }
  L.set("1040.1a", sum(w2.map((w) => w.wages)), "Wages from your W-2s", w2.map((w) => doc(w, "1")));
  L.set("1040.2a", sum([...i.int.map((d) => d.taxExempt), ...i.div.map((d) => d.exempt)]), "Tax-exempt interest", [...i.int.filter((d) => d.taxExempt).map((d) => doc(d, "8")), ...i.div.filter((d) => d.exempt).map((d) => doc(d, "12"))]);
  L.set("1040.2b", sum(i.int.map((d) => d.interest + d.bondInterest)), "Taxable interest", i.int.flatMap((d) => [doc(d, "1"), ...(d.bondInterest ? [doc(d, "3")] : [])]));
  if (i.int.some((d) => d.premium)) L.flag("review", "bond-premium", "Bond premium", "A 1099-INT shows bond premium. You may be able to subtract it from interest on Schedule B. This app leaves it out, so your real tax may be a little lower.");
  L.set("1040.3a", sum(i.div.map((d) => d.qualified)), "Qualified dividends", i.div.filter((d) => d.qualified).map((d) => doc(d, "1b")));
  L.set("1040.3b", sum(i.div.map((d) => d.ordinary)), "Ordinary dividends", i.div.map((d) => doc(d, "1a")));
  for (const d of i.div) {
    if (d.sec1250 || d.collectibles || d.sec1202) L.flag("block", "special-gains", "Special capital gains on a 1099-DIV", `${d.payer} reported an amount in box 2b, 2c or 2d. Those are taxed at special rates on a worksheet this app doesn’t do.`);
    if (d.nondividend) L.flag("info", "nondividend", "Return of capital", `${d.payer} reported box 3. It isn’t taxed now. It lowers the cost of your shares, so keep a note for when you sell.`);
  }
  retirement(L, i);
  return L.get("1040.1a");
}

function retirement(L: Ledger, i: TaxInput) {
  const taxablePart = (d: TaxInput["r"][number]) => {
    if (/[Q]/.test(d.codes)) return 0;
    if (/[GH]/.test(d.codes)) return d.taxable;
    return nonNeg((d.ira && d.notDetermined && !d.taxable ? d.gross : d.taxable) - d.rollover - d.charity);
  };
  for (const d of i.r) {
    if (/[JTBDEFKLMNPRSUW589]/.test(d.codes)) L.flag("block", "1099r-" + d.codes, `1099-R code ${d.codes}`, `The 1099-R from ${d.payer} has a distribution code this app can’t work out by itself.`);
    if (!d.ira && d.notDetermined && !d.taxable && !/[GHQ]/.test(d.codes)) L.flag("block", "1099r-undetermined-" + d.id, "Taxable amount not determined", `The 1099-R from ${d.payer} doesn’t say how much is taxable. You need the Simplified Method in your tax software or a professional.`);
    if (/3/.test(d.codes)) L.flag("review", "1099r-disability", "Disability pension", "Before your plan’s normal retirement age, a disability pension counts as wages (line 1h), which can raise some credits. This app reports it as a pension.");
    if (d.exception) L.flag("review", "form-5329", "Form 5329 needed", "You said an early-withdrawal exception applies. That goes on Form 5329, which your tax software will ask about.");
  }
  const iras = i.r.filter((d) => d.ira), pens = i.r.filter((d) => !d.ira);
  L.set("1040.4a", sum(iras.map((d) => d.gross)), "IRA withdrawals", iras.map((d) => doc(d, "1")));
  L.set("1040.4b", sum(iras.map(taxablePart)), "Taxable IRA withdrawals", iras.map((d) => doc(d, "2a")), iras.some((d) => d.charity) ? { rule: "qcd" } : {});
  L.set("1040.5a", sum(pens.map((d) => d.gross)), "Pensions and annuities", pens.map((d) => doc(d, "1")));
  L.set("1040.5b", sum(pens.map(taxablePart)), "Taxable pensions", pens.map((d) => doc(d, "2a")));
  if (iras.some((d) => d.rollover || /G/.test(d.codes))) L.text("1040.4c1", "1");
  if (iras.some((d) => d.charity)) L.text("1040.4c2", "1");
  if (pens.some((d) => d.rollover || /[GH]/.test(d.codes))) L.text("1040.5c1", "1");
  const early = i.r.filter((d) => /1/.test(d.codes));
  const base = sum(early.map((d) => nonNeg(taxablePart(d) - d.exception)));
  L.set("s2.8", mul(toDollar(base), 10, 100), "10% tax on early withdrawals", early.map((d) => doc(d, "2a")), { rule: "retirement-early" });
  if (base && !early.some((d) => d.exception)) L.text("s2.8box", "1");
}

function capitalGains(L: Ledger, i: TaxInput, r: RulePack): { net: Cents } {
  const dist = sum(i.div.map((d) => d.gains));
  const distFrom = i.div.filter((d) => d.gains).map((d) => doc(d, "2a"));
  if (!i.sales.length && !i.prior.shortLoss && !i.prior.longLoss) {
    const v = L.set("1040.7a", dist, "Capital gain distributions", distFrom);
    if (v) L.text("1040.7b", "1");
    return { net: v };
  }
  L.forms.add("sd");
  const box = (s: TaxInput["sales"][number]) => {
    const n = !s.onForm ? 2 : s.basisReported ? 0 : 1;
    return (s.long ? (s.digital ? "JKL" : "DEF") : s.digital ? "GHI" : "ABC")[n];
  };
  const rows: Record<string, { row: string; list: TaxInput["sales"] }> = {};
  for (const s of i.sales) {
    const b = box(s);
    const simple = s.onForm && s.basisReported && !s.adjust;
    const row = simple ? (s.long ? "8a" : "1a") : { A: "1b", G: "1b", B: "2", H: "2", C: "3", I: "3", D: "8b", J: "8b", E: "9", K: "9", F: "10", L: "10" }[b]!;
    (rows[row] ??= { row, list: [] }).list.push(s);
    if (!simple) L.forms.add("f8949");
  }
  for (const { row, list } of Object.values(rows)) {
    const from = [...new Set(list.map((s) => `doc:${s.docId}.sales`))];
    const d = L.set(`sd.${row}.d`, sum(list.map((s) => s.proceeds)), "Proceeds", from);
    const e = L.set(`sd.${row}.e`, sum(list.map((s) => s.cost)), "Cost", from);
    const g = L.set(`sd.${row}.g`, sum(list.map((s) => s.adjust)), "Adjustments", from);
    L.set(`sd.${row}.h`, d - e + g, "Gain or loss", [`sd.${row}.d`, `sd.${row}.e`, `sd.${row}.g`]);
  }
  L.set("sd.6", i.prior.shortLoss, "Short-term loss from last year", ["answer:prior.shortLoss"], { rule: "capital-loss" });
  L.set("sd.13", dist, "Capital gain distributions", distFrom);
  L.set("sd.14", i.prior.longLoss, "Long-term loss from last year", ["answer:prior.longLoss"], { rule: "capital-loss" });
  const short = L.set("sd.7", L.add("sd.1a.h", "sd.1b.h", "sd.2.h", "sd.3.h") - L.get("sd.6"), "Net short-term", ["sd.1a.h", "sd.1b.h", "sd.2.h", "sd.3.h", "sd.6"]);
  const long = L.set("sd.15", L.add("sd.8a.h", "sd.8b.h", "sd.9.h", "sd.10.h", "sd.13") - L.get("sd.14"), "Net long-term", ["sd.8a.h", "sd.8b.h", "sd.9.h", "sd.10.h", "sd.13", "sd.14"]);
  const all = L.set("sd.16", short + long, "Net gain or loss", ["sd.7", "sd.15"]);
  const cap = i.status === "mfs" ? r.capLoss.mfs : r.capLoss.usual;
  if (all < 0) {
    L.set("sd.21", Math.min(-all, cap), "Loss you can use this year", ["sd.16"], { rule: "capital-loss" });
    L.set("1040.7a", -L.get("sd.21"), "Capital loss", ["sd.21"], { rule: "capital-loss" });
    if (-all > cap) L.flag("info", "loss-carry", "You have losses left for next year", `About ${fmt(-all - cap)} of investment losses may carry to ${i.year + 1}. The exact split comes from the carryover worksheet in your tax software. Keep this return.`);
  } else L.set("1040.7a", all, "Capital gain", ["sd.16"]);
  return { net: long > 0 && all > 0 ? Math.min(long, all) : 0 };
}

function otherIncome(L: Ledger, i: TaxInput, r: RulePack) {
  const refund = sum(i.g.map((d) => d.stateRefund));
  if (refund && i.prior.itemized && !i.prior.usedSalesTax) {
    const l1 = toDollar(refund);
    const l3 = nonNeg(l1 - nonNeg(i.prior.saltBeforeCap - i.prior.saltAllowed));
    const unmarried = i.prior.status === "single" || i.prior.status === "hoh";
    const std = r.priorYearStandard.base[i.prior.status] + i.prior.boxes65Blind * (unmarried ? r.priorYearStandard.extra.unmarried : r.priorYearStandard.extra.married);
    L.set("s1.1", Math.min(l3, nonNeg(i.prior.itemizedTotal - std)), "Taxable state refund", i.g.filter((d) => d.stateRefund).map((d) => doc(d, "2")), { rule: "state-refund", how: "State and Local Income Tax Refund Worksheet" });
  }
  L.set("s1.7", sum(i.g.map((d) => d.unemployment)), "Unemployment", i.g.filter((d) => d.unemployment).map((d) => doc(d, "1")));
  const map = { gambling: "8b", alaska: "8g", jury: "8h", prize: "8i", other: "8z" } as const;
  const names = { gambling: "Gambling winnings", alaska: "Alaska Permanent Fund dividend", jury: "Jury duty pay", prize: "Prizes and awards", other: "Other income" };
  for (const [k, line] of Object.entries(map) as Array<[keyof typeof map, string]>) {
    const list = i.other.filter((o) => o.kind === k);
    L.set("s1." + line, sum(list.map((o) => o.amount)), names[k], list.map((o) => doc(o, "amount")));
    if (k === "other" && list.length) L.text("s1.8z.type", list.map((o) => o.what || "Other income").join(", ").slice(0, 60));
  }
  hsaIncome(L, i);
  L.set("s1.9", L.add("s1.8b", "s1.8f", "s1.8g", "s1.8h", "s1.8i", "s1.8z"), "Total other income", ["s1.8b", "s1.8f", "s1.8g", "s1.8h", "s1.8i", "s1.8z"]);
  L.set("s1.10", L.add("s1.1", "s1.7", "s1.9"), "Additional income", ["s1.1", "s1.7", "s1.9"]);
  L.set("1040.8", L.get("s1.10"), "Other income", ["s1.10"]);
}

// ------------------------------------------------------------------ adjustments

function hsaIncome(L: Ledger, i: TaxInput) {
  let taxed = 0, extra = 0;
  for (const o of ["you", "spouse"] as const) {
    const h = i.hsa[o];
    if (!h || (o === "spouse" && i.status !== "mfj")) continue;
    const p = `f8889.${o}.`;
    const l14 = L.set(p + "14a", h.withdrawn, "Money taken out of your HSA", [`answer:hsa.${o}.withdrawn`]);
    L.set(p + "14c", l14, "After rollovers", [p + "14a"]);
    L.set(p + "15", Math.min(toDollar(h.medical), l14), "Spent on medical costs", [`answer:hsa.${o}.medical`]);
    const l16 = L.set(p + "16", nonNeg(l14 - L.get(p + "15")), "Taxable HSA withdrawals", [p + "14c", p + "15"], { rule: "hsa" });
    L.set(p + "17b", h.exempt ? 0 : pct(l16, 20), "20% extra tax", [p + "16"], { rule: "hsa" });
    if (h.exempt && l16) L.text(p + "17a", "1");
    taxed += l16;
    extra += L.get(p + "17b");
  }
  L.set("s1.8f", taxed, "Taxable HSA withdrawals", ["f8889.you.16", "f8889.spouse.16"], { rule: "hsa" });
  L.set("s2.17c", extra, "Extra tax on HSA withdrawals", ["f8889.you.17b", "f8889.spouse.17b"], { rule: "hsa" });
}

function hsa(L: Ledger, i: TaxInput, r: RulePack, owners: Owner[]) {
  const both = owners.every((o) => i.hsa[o]) && owners.length === 2;
  let total = 0;
  for (const o of owners) {
    const employer = i.w2.filter((w) => w.owner === o).flatMap((w) => w.box12.filter((b) => b.code === "W").map((b) => ({ w, a: b.amount })));
    const h = i.hsa[o];
    if (!h) {
      if (employer.length) L.flag("review", "hsa-missing-" + o, "HSA details needed", "A W-2 shows money going into an HSA (box 12, code W). Form 8889 has to be filed. Answer the HSA questions so it can be prepared.");
      continue;
    }
    L.forms.add("f8889" + (o === "spouse" ? "-spouse" : ""));
    const p = `f8889.${o}.`;
    const person = o === "you" ? i.you : i.spouse!;
    const over55 = ageAtYearEnd(person.born, i.year) >= 55;
    const married = i.status === "mfj" || i.status === "mfs";
    const months = h.eligibleInDecember ? 12 : h.months;
    const base = h.coverage === "family" ? r.hsa.family : r.hsa.self;
    const onLine7 = over55 && married && h.coverage === "family";
    const catchUp = over55 ? mul(r.hsa.catchUp55, months, 12) : 0;
    L.text(p + "1", h.coverage);
    L.set(p + "2", h.own, "What you put in yourself", [`answer:hsa.${o}.own`], { rule: "hsa" });
    L.set(p + "3", mul(base, months, 12) + (onLine7 ? 0 : catchUp), "Your yearly limit", [`answer:hsa.${o}.months`], { rule: "hsa" });
    L.set(p + "5", L.get(p + "3"), "Limit after MSA contributions", [p + "3"]);
    let l6 = L.get(p + "5");
    if (both && (i.hsa.you!.coverage === "family" || i.hsa.spouse!.coverage === "family")) {
      l6 = mul(L.get(p + "5"), 1, 2);
      L.flag("review", "hsa-split", "Two HSAs share one family limit", "You both have an HSA and family coverage. This app splits the limit in half. You can agree on a different split in your tax software.");
    }
    L.set(p + "6", l6, "Your share of the limit", [p + "5"]);
    L.set(p + "7", onLine7 ? catchUp : 0, "Extra amount at 55 and older", [], { rule: "hsa" });
    L.set(p + "8", L.add(p + "6", p + "7"), "Total limit", [p + "6", p + "7"]);
    L.set(p + "9", sum(employer.map((e) => e.a)), "Put in through your job", employer.map((e) => doc(e.w, "12W")));
    L.set(p + "11", L.get(p + "9"), "Employer total", [p + "9"]);
    L.set(p + "12", nonNeg(L.get(p + "8") - L.get(p + "11")), "Room left", [p + "8", p + "11"]);
    const l13 = L.set(p + "13", Math.min(L.get(p + "2"), L.get(p + "12")), "HSA deduction", [p + "2", p + "12"], { rule: "hsa" });
    if (L.get(p + "2") > L.get(p + "12")) L.flag("review", "hsa-over-" + o, "Too much went into an HSA", `About ${fmt(L.get(p + "2") - L.get(p + "12"))} is over the limit. A 6% yearly tax can apply until it’s taken out.`);
    if (L.get(p + "9") > L.get(p + "8")) L.flag("review", "hsa-employer-over-" + o, "Payroll HSA money is over the limit", "The part over the limit may be taxable. Have someone check this.");
    if (h.eligibleInDecember && h.months < 12) L.flag("info", "hsa-last-month", "Keep your health plan", "You used the last-month rule for the full HSA limit. If you leave the high-deductible plan before the end of next year, part of this becomes taxable.");
    total += l13;
  }
  L.set("s1.13", total, "HSA deduction", ["f8889.you.13", "f8889.spouse.13"], { rule: "hsa" });
}

function iraDeduction(L: Ledger, i: TaxInput, r: RulePack, owners: Owner[], magi: Cents, earned: (o: Owner) => Cents): Cents {
  const covered = (o: Owner) => i.w2.some((w) => w.owner === o && w.retirementPlan);
  const limit = (o: Owner) => r.ira.limit + (ageAtYearEnd((o === "you" ? i.you : i.spouse!)?.born ?? "", i.year) >= 50 ? r.ira.catchUp50 : 0);
  let pool = sum(owners.map(earned));
  let total = 0;
  for (const o of owners) {
    const { traditional, roth } = i.ira[o];
    if (!traditional && !roth) continue;
    const other: Owner = o === "you" ? "spouse" : "you";
    const comp = i.status === "mfj" ? pool : earned(o);
    const cap = Math.min(limit(o), comp);
    if (traditional + roth > cap) L.flag("review", "ira-over-" + o, "Too much went into an IRA", `The most that could go in was ${fmt(cap)}. Extra money can be taxed 6% a year until it’s removed.`);
    const could = Math.min(traditional, nonNeg(cap - roth));
    pool = nonNeg(pool - could - Math.min(roth, cap));
    if (roth) {
      const [from, to] = i.status === "mfj" || i.status === "qss" ? [236000, 246000] : i.status === "mfs" && !i.livedApartAllYear ? [0, 10000] : [150000, 165000];
      if (magi > usd(from)) L.flag("review", "roth-" + o, "Check your Roth IRA contribution", `Roth contributions shrink over ${fmt(usd(from))} of income and stop at ${fmt(usd(to))}.`);
    }
    if (!could) continue;
    const own = covered(o), theirs = (i.status === "mfj" || (i.status === "mfs" && !i.livedApartAllYear)) && covered(other);
    let ded = could;
    if (own || theirs) {
      const end = own ? (i.status === "mfs" && i.livedApartAllYear ? r.ira.coveredEnd.single : r.ira.coveredEnd[i.status]) : i.status === "mfs" ? r.ira.coveredEnd.mfs : r.ira.spouseCoveredEnd;
      const range = own ? (i.status === "mfs" && i.livedApartAllYear ? r.ira.coveredRange.single : r.ira.coveredRange[i.status]) : i.status === "mfs" ? r.ira.coveredRange.mfs : r.ira.spouseCoveredRange;
      const room = end - magi;
      if (room <= 0) ded = 0;
      else if (room < range) {
        // Rounded up to the next $10, and at least $200, as the worksheet says.
        const max = limit(o);
        const raw = Math.ceil((room * max) / range / 1000) * 1000;
        ded = Math.min(could, Math.max(raw, usd(200)));
      }
      if (ded < could) L.flag("review", "form-8606-" + o, "Part of an IRA contribution isn’t deductible", `${fmt(could - ded)} can’t be deducted because of a retirement plan at work. Report it on Form 8606 so you aren’t taxed on it twice. Your tax software will ask.`);
    }
    total += L.set("s1.20." + o, ded, "IRA deduction", [`answer:ira.${o}.traditional`], { rule: "ira" });
  }
  return total;
}

function studentLoan(L: Ledger, i: TaxInput, r: RulePack, adj: Cents) {
  if (!i.studentLoan) { L.set("s1.21", 0, "Student loan interest"); return; }
  if (i.status === "mfs") { L.flag("info", "student-loan-mfs", "No student loan deduction", "It isn’t allowed when married filing separately."); return; }
  if (i.claimable.you) { L.flag("info", "student-loan-dep", "No student loan deduction", "It isn’t allowed when someone else can claim you."); return; }
  const k = i.status === "mfj" ? "mfj" : "other";
  const l1 = Math.min(toDollar(i.studentLoan), r.studentLoan.max);
  const over = L.get("1040.9") - adj - L.get("s1.20") - r.studentLoan.start[k];
  const range = r.studentLoan.range[k];
  // Decimal rounded to three places, as the worksheet says.
  const dec = over <= 0 ? 0 : Math.min(1000, Math.floor((over * 1000) / range + 0.5));
  L.set("s1.21", l1 - toDollar(mul(l1, dec, 1000)), "Student loan interest", ["answer:studentLoan"], { rule: "student-loan" });
}

// ------------------------------------------------------------------ deductions

const boxes = (i: TaxInput, r: RulePack) => {
  const one = (p?: { born: string; blind?: boolean }) => (p?.born && p.born < r.bornBefore65 ? 1 : 0) + (p?.blind ? 1 : 0);
  return one(i.you) + (i.status === "mfj" ? one(i.spouse) : 0);
};

function standardDeduction(L: Ledger, i: TaxInput, r: RulePack): Cents {
  const married = ["mfj", "mfs", "qss"].includes(i.status);
  const extra = boxes(i, r) * (married ? r.standardExtra.married : r.standardExtra.unmarried);
  if (i.status === "mfs" && i.spouseItemizes) return L.set("ws.standard", 0, "Standard deduction", [], { rule: "standard-deduction", how: "Not allowed when your spouse itemizes" });
  let base = r.standard[i.status];
  if (i.claimable.you || (i.status === "mfj" && i.claimable.spouse)) {
    const earned = L.get("1040.1z");
    const flex = earned > r.dependentStandard.earnedOver ? earned + r.dependentStandard.plus : r.dependentStandard.min;
    base = Math.min(base, Math.max(flex, r.dependentStandard.min));
    const unearned = L.get("1040.9") - L.get("1040.1z");
    const age = ageAtYearEnd(i.you.born, i.year);
    if (unearned > r.kiddie && (age < 19 || (age < 24 && i.you.student))) L.flag("block", "kiddie", "“Kiddie tax” may apply", "A child with this much investment income may be taxed at the parents’ rate on Form 8615, which this app doesn’t prepare.");
  }
  return L.set("ws.standard", base + extra, "Standard deduction", ["answer:status"], { rule: "standard-deduction" });
}

function itemize(L: Ledger, i: TaxInput, r: RulePack, agi: Cents): Cents {
  const it = i.itemized, mfs = i.status === "mfs", half = (c: Cents) => (mfs ? c / 2 : c);
  L.set("sa.1", it.medical, "Medical and dental costs", ["answer:itemized.medical"], { rule: "medical" });
  L.set("sa.2", agi, "Adjusted gross income", ["1040.11b"]);
  L.set("sa.3", bps(nonNeg(agi), r.medicalFloorBps), "7.5% of income", ["sa.2"], { rule: "medical" });
  L.set("sa.4", nonNeg(L.get("sa.1") - L.get("sa.3")), "Medical costs that count", ["sa.1", "sa.3"], { rule: "medical" });
  const withheld = [...i.w2.map((w) => w.stateTax + w.localTax), ...i.int.map((d) => d.stateTax), ...i.div.map((d) => d.stateTax), ...i.r.map((d) => d.stateTax), ...i.g.map((d) => d.stateTax)];
  const incomeTaxes = toDollar(sum(withheld) + it.otherStateIncomeTax);
  const sales = it.salesTax > incomeTaxes;
  if (sales) L.text("sa.5abox", "1");
  L.set("sa.5a", sales ? it.salesTax : incomeTaxes, sales ? "Sales tax" : "State and local income tax", sales ? ["answer:itemized.salesTax"] : [...i.w2.filter((w) => w.stateTax + w.localTax).map((w) => doc(w, "17")), "answer:itemized.otherStateIncomeTax"], { rule: "salt" });
  L.set("sa.5b", it.realEstate, "Property tax", ["answer:itemized.realEstate"], { rule: "salt" });
  L.set("sa.5c", it.vehicleTax, "Vehicle property tax", ["answer:itemized.vehicleTax"], { rule: "salt" });
  L.set("sa.5d", L.add("sa.5a", "sa.5b", "sa.5c"), "State and local taxes", ["sa.5a", "sa.5b", "sa.5c"]);
  const over = nonNeg(agi - (mfs ? r.salt.phaseStartMfs : r.salt.phaseStart));
  const cap = Math.max(half(r.salt.floor), half(r.salt.cap) - bps(over, r.salt.phaseBps));
  L.set("sa.5e", Math.min(L.get("sa.5d"), cap), "State and local taxes after the cap", ["sa.5d"], { rule: "salt" });
  L.set("sa.7", L.get("sa.5e"), "Taxes you paid", ["sa.5e"]);
  // Mortgage interest, limited when the debt is over the ceiling.
  const debt = sum(it.mortgages.map((m) => m.balance));
  const old = sum(it.mortgages.filter((m) => m.before2017).map((m) => m.balance));
  const ceiling = Math.max(half(r.mortgageDebt.now), Math.min(old, half(r.mortgageDebt.before2017)));
  const cut = (c: Cents) => (debt > ceiling && debt > 0 ? Math.floor(c * (Math.round((ceiling / debt) * 1000) / 1000)) : c);
  if (debt > ceiling) L.flag("review", "mortgage-limit", "Mortgage over the limit", "Only part of your interest counts. This app uses the balance on your 1098. The average balance for the year (Pub. 936) can give a bigger deduction.");
  L.set("sa.8a", cut(sum(it.mortgages.filter((m) => m.on1098).map((m) => m.interest + m.points))), "Mortgage interest on Form 1098", it.mortgages.map((m) => doc(m, "1")), { rule: "mortgage" });
  L.set("sa.8b", cut(sum(it.mortgages.filter((m) => !m.on1098).map((m) => m.interest))), "Mortgage interest not on a 1098", [], { rule: "mortgage" });
  L.set("sa.8e", L.add("sa.8a", "sa.8b"), "Mortgage interest", ["sa.8a", "sa.8b"]);
  L.set("sa.10", L.get("sa.8e"), "Interest you paid", ["sa.8e"]);
  const cashCap = pct(nonNeg(agi), 60);
  L.set("sa.11", Math.min(it.cash, cashCap), "Cash gifts to charity", ["answer:itemized.cash"], { rule: "charity" });
  L.set("sa.12", it.goods, "Goods given to charity", ["answer:itemized.goods"], { rule: "charity" });
  if (it.goods > usd(500)) L.flag("review", "form-8283", "Form 8283 needed", "Goods you donated add up to more than $500. If you itemize, list them on Form 8283 in your tax software.");
  if (it.cash > cashCap || it.cash + it.goods > pct(nonNeg(agi), 50)) L.flag("review", "charity-limit", "Large gifts to charity", "Your gifts are close to or over the yearly limit. Some may carry to next year.");
  L.set("sa.14", L.add("sa.11", "sa.12"), "Gifts to charity", ["sa.11", "sa.12"]);
  L.set("sa.16", Math.min(it.gamblingLosses, L.get("s1.8b")), "Gambling losses", ["answer:itemized.gamblingLosses"]);
  return L.set("sa.17", L.add("sa.4", "sa.7", "sa.10", "sa.14", "sa.16"), "Total itemized deductions", ["sa.4", "sa.7", "sa.10", "sa.14", "sa.16"]);
}

function extraDeductions(L: Ledger, i: TaxInput, r: RulePack, agi: Cents) {
  const joint = i.status === "mfj", married = joint || i.status === "mfs", k = joint ? "mfj" : "other";
  const eligible = i.w2.filter((w) => (w.owner === "you" ? i.you.validSsn : !!i.spouse?.validSsn));
  L.set("s1a.1", agi, "Adjusted gross income", ["1040.11b"]);
  L.set("s1a.3", agi, "Income used for the limits", ["s1a.1"]);
  const steps = (over: Cents, up: boolean) => (up ? Math.ceil(over / usd(1000)) : Math.floor(over / usd(1000)));
  const cut = (p: number, base: Cents, start: Cents, each: Cents, up: boolean, label: string, rule: string) => {
    // Seven lines, same shape: smaller-of, MAGI, start, excess, thousands, reduction, result.
    L.set(`s1a.${p}`, agi, "Income used for the limits", ["s1a.3"]);
    L.set(`s1a.${p + 1}`, start, "Where the limit starts", [], { rule });
    const over = L.set(`s1a.${p + 2}`, nonNeg(agi - start), "Income over that", [`s1a.${p}`, `s1a.${p + 1}`]);
    const n = steps(over, up);
    L.text(`s1a.${p + 3}`, n);
    L.set(`s1a.${p + 4}`, n * each, "Reduction", [`s1a.${p + 2}`]);
    return L.set(`s1a.${p + 5}`, nonNeg(base - n * each), label, [`s1a.${p - 1}`, `s1a.${p + 4}`], { rule });
  };
  const blocked = (what: string) => L.flag("info", "s1a-mfs", "Filing separately costs you", `Married couples have to file jointly to deduct ${what}.`);
  const tips = eligible.filter((w) => w.tips), ot = eligible.filter((w) => w.overtime);
  if (tips.length) {
    if (married && !joint) blocked("tips and overtime");
    else {
      const jobs = new Set(tips.map((w) => w.ein || w.employer)).size;
      L.set("s1a.4a", jobs === 1 ? sum(tips.map((w) => w.tips)) : 0, "Qualified tips, one employer", tips.map((w) => doc(w, "7")), { rule: "tips" });
      L.set("s1a.4c", sum(tips.map((w) => w.tips)), "Qualified tips", tips.map((w) => doc(w, "7")), { rule: "tips" });
      L.set("s1a.6", L.get("s1a.4c"), "Total tips", ["s1a.4c"]);
      L.set("s1a.7", Math.min(L.get("s1a.6"), r.tips.max), "Tips up to the limit", ["s1a.6"], { rule: "tips" });
      cut(8, L.get("s1a.7"), r.tips.start[k], usd(100), false, "Tips deduction", "tips");
    }
  }
  if (ot.length) {
    if (married && !joint) blocked("tips and overtime");
    else {
      L.set("s1a.14a", sum(ot.map((w) => w.overtime)), "Qualified overtime", ot.map((w) => `answer:w2.${w.id}.overtime`), { rule: "overtime" });
      L.set("s1a.14c", L.get("s1a.14a"), "Total overtime", ["s1a.14a"]);
      L.set("s1a.15", Math.min(L.get("s1a.14c"), r.overtime.max[k]), "Overtime up to the limit", ["s1a.14c"], { rule: "overtime" });
      cut(16, L.get("s1a.15"), r.overtime.start[k], usd(100), false, "Overtime deduction", "overtime");
    }
  }
  const cars = i.carLoans.filter((c) => c.interest > 0 && /^[A-HJ-NPR-Z0-9]{17}$/i.test(c.vin));
  if (i.carLoans.some((c) => c.interest > 0 && !cars.includes(c))) L.flag("review", "vin", "Car loan needs its VIN", "The 17-character VIN has to be on the return to deduct the interest. It’s on your registration, insurance card or dashboard.");
  if (cars.length) {
    cars.slice(0, 2).forEach((c, n) => { L.set(`s1a.22${"ab"[n]}`, c.interest, "Car loan interest", ["answer:carLoans"], { rule: "car-loan" }); L.text(`s1a.22${"ab"[n]}.vin`, c.vin.toUpperCase()); });
    if (cars.length > 2) L.flag("review", "vin-more", "More than two car loans", "Schedule 1-A has room for two. Attach a list with the others.");
    L.set("s1a.23", sum(cars.map((c) => c.interest)), "Total car loan interest", ["s1a.22a", "s1a.22b"]);
    L.set("s1a.24", Math.min(L.get("s1a.23"), r.carLoan.max), "Interest up to the limit", ["s1a.23"], { rule: "car-loan" });
    cut(25, L.get("s1a.24"), r.carLoan.start[k], usd(200), true, "Car loan interest deduction", "car-loan");
  }
  const old = (p?: { born: string; validSsn: boolean }) => !!p?.born && p.born < r.bornBefore65 && p.validSsn;
  const seniors = [old(i.you), joint && old(i.spouse)];
  if (seniors.some(Boolean) && !i.omit.includes("senior")) {
    if (married && !joint) blocked("the senior amount");
    else {
      L.set("s1a.31", agi, "Income used for the limit", ["s1a.3"]);
      L.set("s1a.32", r.senior.start[k], "Where the limit starts", [], { rule: "senior" });
      L.set("s1a.33", nonNeg(agi - r.senior.start[k]), "Income over that", ["s1a.31", "s1a.32"]);
      L.set("s1a.34", bps(L.get("s1a.33"), r.senior.bps), "6% of that", ["s1a.33"]);
      L.set("s1a.35", nonNeg(r.senior.each - L.get("s1a.34")), "Amount for each person", ["s1a.34"], { rule: "senior" });
      if (seniors[0]) L.set("s1a.36a", L.get("s1a.35"), "Your senior deduction", ["s1a.35"], { rule: "senior" });
      if (seniors[1]) L.set("s1a.36b", L.get("s1a.35"), "Spouse’s senior deduction", ["s1a.35"], { rule: "senior" });
      L.set("s1a.37", L.add("s1a.36a", "s1a.36b"), "Senior deduction", ["s1a.36a", "s1a.36b"], { rule: "senior" });
    }
  }
  L.set("s1a.38", L.add("s1a.13", "s1a.21", "s1a.30", "s1a.37"), "Additional deductions", ["s1a.13", "s1a.21", "s1a.30", "s1a.37"]);
  L.set("1040.13b", L.get("s1a.38"), "Additional deductions", ["s1a.38"]);
}

// ------------------------------------------------------------------ taxes

function amt(L: Ledger, i: TaxInput, r: RulePack, itemized: boolean, preferential: Cents, ordinaryRegular: Cents) {
  const mfs = i.status === "mfs";
  let amti = L.get("1040.11b") - (L.get("1040.14") - L.get("s1a.37"));
  amti += itemized ? L.get("sa.7") : L.get("1040.12e");
  amti -= L.get("s1.1");
  amti += toDollar(sum([...i.int.map((d) => d.privateActivity), ...i.div.map((d) => d.privateActivity)]));
  const over = nonNeg(amti - r.amt.phaseStart[i.status]);
  const exemption = nonNeg(r.amt.exemption[i.status] - mul(over, 25, 100));
  if (mfs && amti > usd(900350)) L.flag("block", "amt-mfs", "Alternative minimum tax", "Income this high when filing separately needs an extra AMT step this app doesn’t do.");
  const l6 = nonNeg(amti - exemption);
  const br = mfs ? r.amt.twentyEightOver.mfs : r.amt.twentyEightOver.usual;
  const flat = (c: Cents) => toDollar(c <= br ? mul(c, 26, 100) : mul(c, 28, 100) - mul(br, 2, 100));
  let tentative = flat(l6);
  if (preferential > 0) {
    const l16 = Math.min(l6, preferential);
    const at0 = Math.min(l16, nonNeg(r.capGain.zeroTo[i.status] - ordinaryRegular));
    const room15 = nonNeg(r.capGain.fifteenTo[i.status] - (nonNeg(r.capGain.zeroTo[i.status] - ordinaryRegular) + ordinaryRegular));
    const at15 = Math.min(l16 - at0, room15);
    tentative = Math.min(tentative, flat(l6 - l16) + pct(at15, 15) + pct(l16 - at0 - at15, 20));
  }
  // The simple foreign tax credit lowers both sides by the same amount, so it drops out here.
  const extra = nonNeg(tentative - L.get("1040.16"));
  L.set("s2.2", extra, "Alternative minimum tax", ["1040.15"], { rule: "amt" });
  L.set("s2.3", extra, "Total of Part I", ["s2.2"]);
  if (extra) { L.forms.add("f6251-needed"); L.flag("block", "amt", "Alternative minimum tax applies", `Our check shows about ${fmt(extra)} of alternative minimum tax. Form 6251 has choices this app doesn’t make, so have a professional finish this one.`); }
}

function foreignTax(L: Ledger, i: TaxInput, r: RulePack) {
  const paid = toDollar(sum([...i.int.map((d) => d.foreignTax), ...i.div.map((d) => d.foreignTax)]));
  if (!paid) return;
  const from = [...i.int.filter((d) => d.foreignTax).map((d) => doc(d, "6")), ...i.div.filter((d) => d.foreignTax).map((d) => doc(d, "7"))];
  const cap = i.status === "mfj" ? r.foreignTaxSimple.mfj : r.foreignTaxSimple.other;
  if (paid > cap) {
    L.flag("review", "form-1116", "Form 1116 could lower your tax", `You paid ${fmt(paid)} in foreign tax. Over ${fmt(cap)} the credit needs Form 1116, which this app doesn’t prepare. Your tax software does. We left the credit out, so your real result should be better.`);
    return;
  }
  L.set("s3.1", Math.min(paid, L.get("1040.16")), "Foreign tax credit", from, { rule: "foreign-tax" });
}

function otherTaxes(L: Ledger, i: TaxInput, r: RulePack) {
  const w2 = i.w2;
  const med = toDollar(sum(w2.map((w) => w.medWages))), medTax = toDollar(sum(w2.map((w) => w.medTax)));
  const limit = r.addlMedicare[i.status];
  const regular = toDollar(mul(med, 145, 10000));
  if (med > limit || w2.some((w) => w.medWages > usd(200000))) {
    L.forms.add("f8959");
    const from = w2.map((w) => doc(w, "5"));
    L.set("f8959.1", med, "Medicare wages", from);
    L.set("f8959.4", med, "Total", ["f8959.1"]);
    L.set("f8959.5", limit, "Where the extra tax starts", [], { rule: "addl-medicare" });
    L.set("f8959.6", nonNeg(med - limit), "Wages over that", ["f8959.4", "f8959.5"]);
    L.set("f8959.7", mul(L.get("f8959.6"), 9, 1000), "0.9% of that", ["f8959.6"], { rule: "addl-medicare" });
    L.set("f8959.18", L.get("f8959.7"), "Additional Medicare tax", ["f8959.7"]);
    L.set("f8959.19", medTax, "Medicare tax withheld", w2.map((w) => doc(w, "6")));
    L.set("f8959.20", med, "Medicare wages", ["f8959.1"]);
    L.set("f8959.21", regular, "Regular Medicare tax", ["f8959.20"]);
    L.set("f8959.22", nonNeg(medTax - regular), "Extra your employer withheld", ["f8959.19", "f8959.21"]);
    L.set("f8959.24", L.get("f8959.22"), "Credited to you", ["f8959.22"]);
  }
  L.set("s2.11", L.get("f8959.18"), "Additional Medicare tax", ["f8959.18"], { rule: "addl-medicare" });
  const agi = L.get("1040.11a"), start = r.niit[i.status];
  if (agi > start) {
    const inv = L.add("1040.2b", "1040.3b", "1040.7a");
    if (inv > 0) {
      L.forms.add("f8960");
      L.set("f8960.1", L.get("1040.2b"), "Taxable interest", ["1040.2b"]);
      L.set("f8960.2", L.get("1040.3b"), "Ordinary dividends", ["1040.3b"]);
      L.set("f8960.5a", L.get("1040.7a"), "Net gain or loss", ["1040.7a"]);
      L.set("f8960.5d", L.get("1040.7a"), "Net gain or loss", ["f8960.5a"]);
      L.set("f8960.8", inv, "Investment income", ["f8960.1", "f8960.2", "f8960.5d"]);
      L.set("f8960.12", inv, "Net investment income", ["f8960.8"]);
      L.set("f8960.13", agi, "Modified adjusted gross income", ["1040.11a"]);
      L.set("f8960.14", start, "Where the tax starts", [], { rule: "niit" });
      L.set("f8960.15", agi - start, "Income over that", ["f8960.13", "f8960.14"]);
      L.set("f8960.16", Math.min(inv, agi - start), "Smaller of the two", ["f8960.12", "f8960.15"]);
      L.set("f8960.17", mul(L.get("f8960.16"), 38, 1000), "3.8% of that", ["f8960.16"], { rule: "niit" });
      if (i.choose.deduction === "itemized") L.flag("review", "niit-state-tax", "A small extra deduction may apply", "Part of your state income tax can lower the investment income tax on Form 8960, line 9b. This app leaves it out.");
    }
  }
  L.set("s2.12", L.get("f8960.17"), "Net investment income tax", ["f8960.17"], { rule: "niit" });
  L.set("s2.18", L.get("s2.17c"), "Other additional taxes", ["s2.17c"]);
  L.set("s2.21", L.add("s2.8", "s2.11", "s2.12", "s2.18"), "Total other taxes", ["s2.8", "s2.11", "s2.12", "s2.18"]);
}

// ------------------------------------------------------------------ credits

type Classified = Array<{ d: TaxInput["dependents"][number]; c: ReturnType<typeof classify> }>;

/** Earned income for care rules, including the deemed amount for a student or disabled spouse. */
function careEarned(L: Ledger, i: TaxInput, r: RulePack, o: Owner, earned: (o: Owner) => Cents, persons: number): Cents {
  const months = i.deemedMonths[o];
  const e = earned(o);
  if (!months) return toDollar(e);
  L.text("f2441.B", "1");
  return toDollar(Math.max(e, months * (persons > 1 ? r.care.deemed.two : r.care.deemed.one)));
}

function careBenefits(L: Ledger, i: TaxInput, r: RulePack, people: Classified, earned: (o: Owner) => Cents): { left: Cents | null } {
  const got = i.w2.filter((w) => w.careBenefits);
  if (!got.length) return { left: null };
  L.forms.add("f2441");
  const kids = people.filter((p) => p.c.care);
  const cost = toDollar(sum(kids.map((p) => p.d.careCost ?? 0)));
  const e1 = careEarned(L, i, r, "you", earned, kids.length);
  const e2 = i.status === "mfj" ? careEarned(L, i, r, "spouse", earned, kids.length) : e1;
  const P = "f2441.";
  L.set(P + "12", sum(got.map((w) => w.careBenefits)), "Care benefits from your job", got.map((w) => doc(w, "10")), { rule: "care-credit" });
  L.set(P + "15", L.get(P + "12"), "Benefits for the year", [P + "12"]);
  L.set(P + "16", cost, "What you paid for care", ["answer:careCost"]);
  L.set(P + "17", Math.min(L.get(P + "15"), cost), "Smaller of the two", [P + "15", P + "16"]);
  L.set(P + "18", e1, "Your earned income", ["1040.1a"]);
  L.set(P + "19", e2, "Spouse’s earned income", ["1040.1a"]);
  L.set(P + "20", Math.min(L.get(P + "17"), e1, e2), "Smallest", [P + "17", P + "18", P + "19"]);
  L.set(P + "21", i.status === "mfs" ? r.care.benefitMax / 2 : r.care.benefitMax, "Most that can be tax-free", [], { rule: "care-credit" });
  L.set(P + "22", 0, "From your own business");
  L.set(P + "23", L.get(P + "15"), "Benefits left", [P + "15"]);
  L.set(P + "24", 0, "Deductible benefits");
  L.set(P + "25", Math.min(L.get(P + "20"), L.get(P + "21")), "Tax-free benefits", [P + "20", P + "21"]);
  L.set(P + "26", nonNeg(L.get(P + "23") - L.get(P + "25")), "Taxable benefits", [P + "23", P + "25"]);
  L.set("1040.1e", L.get(P + "26"), "Taxable care benefits", [P + "26"]);
  if (L.get(P + "26")) L.flag("review", "care-benefits", "Some care benefits became taxable", "Your W-2 shows more dependent care money than the care costs you entered. Check that all your care costs are in.");
  L.set(P + "27", kids.length > 1 ? r.care.two : r.care.one, "Cost limit", [], { rule: "care-credit" });
  L.set(P + "28", L.get(P + "25"), "Tax-free benefits", [P + "25"]);
  const left = L.set(P + "29", nonNeg(L.get(P + "27") - L.get(P + "28")), "Limit left for the credit", [P + "27", P + "28"]);
  L.set(P + "30", nonNeg(cost - L.get(P + "25")), "Costs not covered by benefits", [P + "16", P + "25"]);
  L.set(P + "31", Math.min(left, L.get(P + "30")), "Costs that count", [P + "29", P + "30"]);
  return { left };
}

function careCredit(L: Ledger, i: TaxInput, r: RulePack, people: Classified, earned: (o: Owner) => Cents, care: { left: Cents | null }, l18: Cents) {
  const kids = people.filter((p) => p.c.care && (p.d.careCost ?? 0) > 0);
  if (!kids.length) return;
  if (i.status === "mfs") { L.flag("info", "care-mfs", "No care credit", "It usually isn’t allowed when married filing separately."); return; }
  const P = "f2441.";
  const cap = kids.length > 1 ? r.care.two : r.care.one;
  const cost = toDollar(sum(kids.map((p) => p.d.careCost ?? 0)));
  L.forms.add("f2441");
  const l3 = L.set(P + "3", care.left === null ? Math.min(cost, cap) : L.get(P + "31"), "Care costs that count", care.left === null ? ["answer:careCost"] : [P + "31"], { rule: "care-credit" });
  const e1 = L.set(P + "4", careEarned(L, i, r, "you", earned, kids.length), "Your earned income", ["1040.1a"]);
  const e2 = L.set(P + "5", i.status === "mfj" ? careEarned(L, i, r, "spouse", earned, kids.length) : e1, "Spouse’s earned income", ["1040.1a"]);
  L.set(P + "6", Math.min(l3, e1, e2), "Smallest", [P + "3", P + "4", P + "5"]);
  if (l3 && !L.get(P + "6")) L.flag("info", "care-earned", "No care credit yet", "Both spouses need pay for the year, unless one was a full-time student or disabled.");
  const agi = L.set(P + "7", L.get("1040.11a"), "Adjusted gross income", ["1040.11a"]);
  const p = r.care.steps.find((s) => agi <= s.upTo)?.pct ?? 20;
  L.text(P + "8", p);
  L.set(P + "9a", pct(L.get(P + "6"), p), `${p}% of those costs`, [P + "6", P + "7"], { rule: "care-credit" });
  L.set(P + "9c", L.get(P + "9a"), "Credit before the limit", [P + "9a"]);
  L.set(P + "10", nonNeg(l18 - L.get("s3.1")), "Tax the credit can cover", ["1040.18", "s3.1"]);
  L.set(P + "11", Math.min(L.get(P + "9c"), L.get(P + "10")), "Child and dependent care credit", [P + "9c", P + "10"], { rule: "care-credit" });
  L.set("s3.2", L.get(P + "11"), "Child and dependent care credit", [P + "11"], { rule: "care-credit" });
  if (i.careProviders.some((c) => !c.tin.trim())) L.flag("review", "care-tin", "Care provider’s tax number", "The form needs the provider’s SSN or EIN. Ask them for it, or fill in Form W-10.");
}

export const aotcAllowed = (s: TaxInput["students"][number]) => s.halfTime && s.degree && !s.finishedFour && !s.usedFour && !s.felony;
export const studyCosts = (s: TaxInput["students"][number], kind: "aotc" | "llc") => nonNeg(toDollar(s.tuition + (kind === "aotc" ? s.books : 0) - s.scholarships));

function education(L: Ledger, i: TaxInput, r: RulePack, people: Classified, l18: Cents) {
  const allowed = i.students.filter((s) => s.who === "you" || (s.who === "spouse" && i.status === "mfj") || people.some((p) => p.d.id === s.who && p.c.kind !== "no"));
  for (const s of allowed) if (s.scholarships > s.tuition + s.books) L.flag("review", "scholarship", "Scholarships were more than tuition", "The extra may count as the student’s income. It might also be worth treating some of it as taxable to free up tuition for a credit. Have someone check this.");
  const chosen = allowed.map((s) => ({ s, k: i.choose.education[s.id] ?? "none" })).filter((x) => x.k !== "none" && (x.k !== "aotc" || aotcAllowed(x.s)));
  if (!chosen.length) return;
  if (i.status === "mfs") { L.flag("info", "edu-mfs", "No college credits", "They aren’t allowed when married filing separately."); return; }
  if (i.claimable.you) { L.flag("info", "edu-dep", "The person who claims you gets the credit", "You can’t take a college credit when someone else can claim you."); return; }
  const k = i.status === "mfj" ? "mfj" : "other";
  const end = r.education.end[k], range = r.education.range[k], P = "f8863.";
  const room = nonNeg(end - L.get("1040.11b"));
  if (!room) { L.flag("info", "edu-income", "Income is too high for college credits", `They stop at ${fmt(end)}.`); return; }
  const dec = room >= range ? 1000 : Math.floor((room * 1000) / range + 0.5);
  let a = 0, b = 0;
  chosen.forEach(({ s, k: kind }) => {
    const e = `${P}${s.id}.`;
    if (kind === "aotc") {
      const l27 = L.set(e + "27", Math.min(studyCosts(s, "aotc"), usd(4000)), "College costs", [`answer:students.${s.id}`], { rule: "education" });
      const l28 = L.set(e + "28", nonNeg(l27 - usd(2000)), "Over $2,000", [e + "27"]);
      const l29 = L.set(e + "29", pct(l28, 25), "25% of that", [e + "28"]);
      a += L.set(e + "30", l28 === 0 ? l27 : l29 + usd(2000), "Credit for this student", [e + "27", e + "29"], { rule: "education" });
    } else b += L.set(e + "31", studyCosts(s, "llc"), "Course costs", [`answer:students.${s.id}`], { rule: "education" });
  });
  L.forms.add("f8863");
  L.text(P + "dec", dec);
  let l9 = 0;
  if (a) {
    L.set(P + "1", a, "American opportunity credits", chosen.map((c) => `${P}${c.s.id}.30`), { rule: "education" });
    L.set(P + "2", end, "Income limit"); L.set(P + "3", L.get("1040.11b"), "Adjusted gross income", ["1040.11b"]); L.set(P + "4", room, "Room under the limit"); L.set(P + "5", range, "Phase-out range");
    L.text(P + "6", dec);
    const l7 = L.set(P + "7", toDollar(mul(a, dec, 1000)), "Credit after the income limit", [P + "1"]);
    if (i.under24Rule) L.text(P + "7box", "1");
    else L.set(P + "8", pct(l7, 40), "Refundable part", [P + "7"], { rule: "education" });
    l9 = L.set(P + "9", l7 - L.get(P + "8"), "Part that lowers your tax", [P + "7", P + "8"]);
  }
  L.set(P + "10", b, "Lifetime learning costs", chosen.map((c) => `${P}${c.s.id}.31`));
  if (b) {
    L.set(P + "11", Math.min(b, usd(10000)), "Up to $10,000", [P + "10"]);
    L.set(P + "12", pct(L.get(P + "11"), 20), "20% of that", [P + "11"], { rule: "education" });
    L.set(P + "13", end, "Income limit"); L.set(P + "14", L.get("1040.11b"), "Adjusted gross income", ["1040.11b"]); L.set(P + "15", room, "Room under the limit"); L.set(P + "16", range, "Phase-out range");
    L.text(P + "17", dec);
    L.set(P + "18", toDollar(mul(L.get(P + "12"), dec, 1000)), "Lifetime learning credit", [P + "12"], { rule: "education" });
  } else L.set(P + "18", 0, "Lifetime learning credit");
  L.set(P + "19", Math.min(L.get(P + "18") + l9, nonNeg(l18 - L.add("s3.1", "s3.2"))), "College credits that lower your tax", [P + "9", P + "18", "1040.18"], { rule: "education" });
  L.set("s3.3", L.get(P + "19"), "College credits", [P + "19"], { rule: "education" });
  L.set("1040.29", L.get(P + "8"), "Refundable college credit", [P + "8"], { rule: "education" });
}

function saver(L: Ledger, i: TaxInput, r: RulePack, owners: Owner[], l18: Cents) {
  const k = i.status === "mfj" ? "mfj" : i.status === "hoh" ? "hoh" : "other";
  const agi = L.get("1040.11a");
  if (agi > r.saver.max[k]) return;
  const rate = r.saver.tiers[k].find(([top]) => agi <= top)?.[1] ?? 0;
  const P = "f8880.";
  let total = 0;
  const parts = owners.map((o) => {
    const p = o === "you" ? i.you : i.spouse!;
    const ok = !!p && !p.student && !i.claimable[o] && p.born <= r.saver.bornBy;
    const def = i.w2.filter((w) => w.owner === o).flatMap((w) => w.box12.filter((b) => DEFERRALS.includes(b.code)).map((b) => ({ w, b })));
    return { o, ok, ira: i.ira[o].traditional + i.ira[o].roth, def };
  }).filter((x) => x.ok && (x.ira || x.def.length));
  if (!parts.length || !rate) return;
  for (const x of parts) {
    const c = `${P}${x.o}.`;
    L.set(c + "1", x.ira, "IRA contributions", [`answer:ira.${x.o}`], { rule: "saver" });
    L.set(c + "2", sum(x.def.map((d) => d.b.amount)), "401(k) and similar", x.def.map((d) => doc(d.w, "12" + d.b.code)), { rule: "saver" });
    L.set(c + "3", L.add(c + "1", c + "2"), "Total saved", [c + "1", c + "2"]);
    L.set(c + "4", i.saverWithdrawals, "Recent withdrawals", ["answer:saverWithdrawals"]);
    L.set(c + "5", nonNeg(L.get(c + "3") - L.get(c + "4")), "Net saved", [c + "3", c + "4"]);
    total += L.set(c + "6", Math.min(L.get(c + "5"), usd(2000)), "Up to $2,000", [c + "5"]);
  }
  if (!total) return;
  const limit = nonNeg(l18 - L.add("s3.1", "s3.2", "s3.3"));
  if (!limit) return;
  L.forms.add("f8880");
  L.set(P + "7", total, "Savings that count", owners.map((o) => `${P}${o}.6`));
  L.set(P + "8", agi, "Adjusted gross income", ["1040.11a"]);
  L.text(P + "9", rate / 10);
  L.set(P + "10", pct(total, rate), `${rate}% of that`, [P + "7"], { rule: "saver" });
  L.set(P + "11", limit, "Tax the credit can cover", ["1040.18"]);
  L.set(P + "12", Math.min(L.get(P + "10"), limit), "Saver’s credit", [P + "10", P + "11"], { rule: "saver" });
  L.set("s3.4", L.get(P + "12"), "Saver’s credit", [P + "12"], { rule: "saver" });
}

function excessSocialSecurity(L: Ledger, i: TaxInput, r: RulePack, owners: Owner[]): Cents {
  let total = 0;
  const from: string[] = [];
  for (const o of owners) {
    const by = new Map<string, Cents>();
    const list = i.w2.filter((w) => w.owner === o);
    for (const w of list) by.set(w.ein || w.employer, (by.get(w.ein || w.employer) ?? 0) + w.ssTax);
    for (const [e, v] of by) if (v > r.ssMaxTax + 100) L.flag("review", "ss-one-" + e, "One employer withheld too much", `An employer withheld more Social Security tax than the yearly maximum. Ask them to refund it. It can’t be claimed on your return.`);
    if (by.size < 2) continue;
    const x = nonNeg([...by.values()].reduce((a, v) => a + Math.min(v, r.ssMaxTax), 0) - r.ssMaxTax);
    if (x && !i.omit.includes("excess-ss")) { total += x; from.push(...list.map((w) => doc(w, "4"))); }
  }
  const v = L.set("s3.11", total, "Extra Social Security tax withheld", from, { rule: "excess-ss" });
  L.set("s3.10", i.extensionPaid, "Paid with your extension", ["answer:extensionPaid"]);
  L.set("s3.15", L.add("s3.10", "s3.11"), "Other payments", ["s3.10", "s3.11"]);
  L.set("1040.31", L.get("s3.15"), "Other payments", ["s3.15"]);
  return v;
}

function eic(L: Ledger, i: TaxInput, r: RulePack, people: Classified, agi: Cents) {
  const kids = people.filter((p) => p.c.eic);
  const joint = i.status === "mfj";
  const earned = L.get("1040.1z");
  const skip = (why: string) => { L.text("eic.why", why); L.set("1040.27a", 0, "Earned income credit", [], { rule: "eic", how: why }); };
  const n = Math.min(kids.length, 3);
  const p = r.eic.byChildren[n as 0 | 1 | 2 | 3];
  const limit = joint ? p.limit.mfj : p.limit.other;
  if (earned <= 0) return skip("You need pay from work to get this credit.");
  if (agi >= limit || earned >= limit) return skip(`Income has to be under ${fmt(limit)}.`);
  if (!bothSsn(i)) return skip("Everyone on the return needs a Social Security number valid for work.");
  if (i.status === "mfs" && !(i.livedApartSixMonths && n > 0)) return skip("Married people usually have to file jointly.");
  const inv = L.add("1040.2a", "1040.2b", "1040.3b") + nonNeg(L.get("1040.7a"));
  if (inv > r.eic.investmentLimit) return skip(`Investment income has to be ${fmt(r.eic.investmentLimit)} or less.`);
  if (!i.usHomeOverHalf) return skip("Your main home has to be in the U.S. for more than half the year.");
  if (n === 0) {
    const ok = (b?: string) => !!b && ageAtYearEnd(b, i.year) >= r.eic.minAge && b > `${i.year - r.eic.maxAge - 1}-12-31`;
    if (i.claimable.you || (joint && i.claimable.spouse)) return skip("Someone else can claim you.");
    if (!ok(i.you.born) && !(joint && ok(i.spouse?.born))) return skip("Without children you have to be 25 to 64.");
  }
  const one = eicTable(earned, n, joint, r);
  const start = joint ? p.phaseout.mfj : p.phaseout.other;
  const v = agi !== earned && agi >= start ? Math.min(one, eicTable(agi, n, joint, r)) : one;
  L.set("1040.27a", v, "Earned income credit", ["1040.1z", "1040.11a"], { rule: "eic", how: "IRS EIC Table" });
  if (v && n) L.forms.add("sei");
  if (v) L.flag("info", "eic-letter", "If you were denied before", "If the IRS turned down your earned income, child or college credit after 2005, you also need Form 8862.");
}

function childCredits(L: Ledger, i: TaxInput, r: RulePack, kids: number, others: number, l18: Cents, excess: Cents) {
  if (i.claimable.you) return;
  const anySsn = i.you.validSsn || (i.status === "mfj" && !!i.spouse?.validSsn);
  const n = anySsn ? kids : 0, m = others + (anySsn ? 0 : kids);
  if (!n && !m) return;
  const P = "s8812.", k = i.status === "mfj" ? "mfj" : "other";
  L.forms.add("s8812");
  L.set(P + "1", L.get("1040.11a"), "Adjusted gross income", ["1040.11a"]);
  L.set(P + "3", L.get(P + "1"), "Income used", [P + "1"]);
  L.text(P + "4", n); L.text(P + "6", m);
  L.set(P + "5", n * r.ctc.child, `Children under 17 (${n})`, ["answer:dependents"], { rule: "child-tax-credit" });
  L.set(P + "7", m * r.ctc.other, `Other dependents (${m})`, ["answer:dependents"], { rule: "child-tax-credit" });
  L.set(P + "8", L.add(P + "5", P + "7"), "Credits before limits", [P + "5", P + "7"]);
  L.set(P + "9", r.ctc.start[k], "Where the credit starts to shrink", [], { rule: "child-tax-credit" });
  const over = Math.ceil(nonNeg(L.get(P + "3") - L.get(P + "9")) / usd(1000)) * usd(1000);
  L.set(P + "10", over, "Income over that", [P + "3", P + "9"]);
  L.set(P + "11", pct(over, 5), "5% of that", [P + "10"]);
  const l12 = L.set(P + "12", nonNeg(L.get(P + "8") - L.get(P + "11")), "Credit after the income limit", [P + "8", P + "11"]);
  if (!l12) return;
  L.set(P + "13", nonNeg(l18 - L.add("s3.1", "s3.2", "s3.3", "s3.4")), "Tax the credit can cover", ["1040.18", "s3.8"]);
  const l14 = L.set(P + "14", Math.min(l12, L.get(P + "13")), "Child tax credit", [P + "12", P + "13"], { rule: "child-tax-credit" });
  L.set("1040.19", l14, "Child tax credit and other dependents", [P + "14"], { rule: "child-tax-credit" });
  const l16a = L.set(P + "16a", l12 - l14, "Credit left over", [P + "12", P + "14"]);
  if (!l16a || !n) return;
  const l16b = L.set(P + "16b", n * r.ctc.refundable, "Most that can be refunded", [], { rule: "child-tax-credit" });
  const l17 = L.set(P + "17", Math.min(l16a, l16b), "Smaller of the two", [P + "16a", P + "16b"]);
  const earned = L.set(P + "18a", L.get("1040.1z"), "Earned income", ["1040.1z"]);
  L.set(P + "19", nonNeg(earned - r.ctc.earnedOver), "Earned income over $2,500", [P + "18a"]);
  const l20 = L.set(P + "20", pct(L.get(P + "19"), 15), "15% of that", [P + "19"], { rule: "child-tax-credit" });
  let v = Math.min(l17, l20);
  if (l16b >= 3 * r.ctc.refundable && l20 < l17) {
    const w = i.w2;
    L.set(P + "21", sum(w.map((x) => x.ssTax + x.medTax)) + L.get("f8959.7") - L.get("f8959.22"), "Social Security and Medicare tax", w.flatMap((x) => [doc(x, "4"), doc(x, "6")]));
    L.set(P + "22", 0, "Other payroll taxes");
    L.set(P + "23", L.get(P + "21"), "Total", [P + "21"]);
    L.set(P + "24", L.get("1040.27a") + excess, "Earned income credit and extra Social Security", ["1040.27a", "s3.11"]);
    L.set(P + "25", nonNeg(L.get(P + "23") - L.get(P + "24")), "Difference", [P + "23", P + "24"]);
    L.set(P + "26", Math.max(l20, L.get(P + "25")), "Larger of the two", [P + "20", P + "25"]);
    v = Math.min(l17, L.get(P + "26"));
  }
  L.set(P + "27", v, "Refundable child credit", [P + "17", P + "20"], { rule: "child-tax-credit" });
  L.set("1040.28", v, "Refundable child credit", [P + "27"], { rule: "child-tax-credit" });
}

function payments(L: Ledger, i: TaxInput) {
  L.set("1040.25a", sum(i.w2.map((w) => w.fedTax)), "Federal tax withheld, W-2s", i.w2.map((w) => doc(w, "2")));
  const f = [...i.int, ...i.div, ...i.r, ...i.g, ...i.other].filter((d) => d.fedTax);
  L.set("1040.25b", sum([...f.map((d) => d.fedTax), ...i.ssa.map((d) => d.fedTax)]), "Federal tax withheld, 1099s", [...f.map((d) => doc(d, "4")), ...i.ssa.filter((d) => d.fedTax).map((d) => doc(d, "6"))]);
  L.set("1040.25c", L.get("f8959.24"), "Extra Medicare tax withheld", ["f8959.24"]);
  L.set("1040.25d", L.add("1040.25a", "1040.25b", "1040.25c"), "Total federal tax withheld", ["1040.25a", "1040.25b", "1040.25c"]);
  L.set("1040.26", i.estimated, "Estimated tax payments", ["answer:estimated"]);
}
