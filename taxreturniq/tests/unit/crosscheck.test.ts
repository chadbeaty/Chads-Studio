import { describe, expect, it } from "vitest";
import cases from "../fixtures/crosscheck-2025.json";
import { blankInput, blankW2, type TaxInput } from "@/tax/input";
import { usd } from "@/tax/money";
import { optimize } from "@/tax/optimize";
import type { FilingStatus } from "@/tax/rules";

type Case = (typeof cases)[number];

export function toInput(c: Case): TaxInput {
  const i = blankInput(2025);
  i.status = c.status as FilingStatus;
  i.you = { first: "Test", last: "Person", born: `${2025 - c.age}-06-15`, validSsn: true };
  if (c.status === "mfj") i.spouse = { first: "Test", last: "Spouse", born: `${2025 - c.spouseAge}-06-15`, validSsn: true };
  i.dependents = c.kidAges.map((a, n) => ({ id: "k" + n, first: "Kid", last: "Person", born: `${2025 - a}-03-01`, relation: "child", validSsn: true, citizenOrResident: true, months: 12, livedInUs: true, student: false, disabled: false, selfSupporting: false, youSupport: true, income: 0, filesJointly: false, claimedByOther: false }));
  const small = i.dependents.filter((_, n) => c.kidAges[n] < 13);
  if (small.length) small.forEach((d, n) => (d.careCost = n === 0 ? usd(c.care) - Math.floor(usd(c.care) / small.length) * (small.length - 1) : Math.floor(usd(c.care) / small.length)));
  const w2 = (id: string, owner: "you" | "spouse", w: number) => {
    const ss = Math.min(w, 176100);
    return { ...blankW2(id, owner), employer: id, wages: usd(w), ssWages: usd(ss), ssTax: usd(ss * 0.062), medWages: usd(w), medTax: usd(w * 0.0145 + Math.max(0, w - 200000) * 0.009) };
  };
  if (c.wages) i.w2.push({ ...w2("a", "you", c.wages), overtime: usd(c.overtime), tips: usd(c.tips), stateTax: usd(c.stateTax) });
  if (c.spouseWages) i.w2.push({ ...w2("b", "spouse", c.spouseWages), stateTax: c.wages ? 0 : usd(c.stateTax) });
  const o = { owner: "you" as const, payer: "Bank", fedTax: 0, stateTax: 0, foreignTax: 0 };
  if (c.interest) i.int.push({ ...o, id: "i", interest: usd(c.interest), bondInterest: 0, penalty: 0, taxExempt: 0, privateActivity: 0, premium: 0 });
  if (c.ordinary) i.div.push({ ...o, id: "d", ordinary: usd(c.ordinary), qualified: usd(c.qualified), gains: 0, sec1250: 0, collectibles: 0, sec1202: 0, reit: 0, exempt: 0, privateActivity: 0, nondividend: 0 });
  for (const [k, long] of [["shortGain", false], ["longGain", true]] as const)
    if (c[k]) i.sales.push({ id: k, owner: "you", docId: "b", what: "Fund", acquired: "", sold: "", long, basisReported: true, onForm: true, digital: false, proceeds: usd(100000 + c[k]), cost: usd(100000), adjust: 0, code: "" });
  if (c.pension) i.r.push({ ...o, id: "r", gross: usd(c.pension), taxable: usd(c.pension), notDetermined: false, codes: "7", ira: false, rollover: 0, charity: 0, exception: 0 });
  if (c.benefits) i.ssa.push({ id: "s", owner: "you", benefits: usd(c.benefits), fedTax: 0 });
  if (c.unemployment) i.g.push({ id: "g", owner: "you", payer: "State", unemployment: usd(c.unemployment), stateRefund: 0, fedTax: 0, stateTax: 0 });
  i.studentLoan = usd(c.studentLoan);
  if (c.carInterest) i.carLoans.push({ vin: "1HGCM82633A004352", interest: usd(c.carInterest) });
  i.itemized.medical = usd(c.medical);
  i.itemized.realEstate = usd(c.realEstate);
  i.itemized.cash = usd(c.charity);
  if (c.mortgage) i.itemized.mortgages.push({ id: "m", lender: "Bank", interest: usd(c.mortgage), points: 0, balance: usd(300000), before2017: false, on1098: true });
  return i;
}

describe("a second opinion on 700 made-up households", () => {
  it("agrees with Tax-Calculator within Tax Table rounding", () => {
    const off: unknown[] = [];
    let blocked = 0;
    for (const [n, c] of cases.entries()) {
      const { best } = optimize(toInput(c), [c.status as FilingStatus]);
      const L = best.ledger;
      if (L.flags.some((f) => f.level === "block")) { blocked++; if (!L.get("s2.2")) off.push([n, "blocked"]); }
      // Same definition as Tax-Calculator's income tax: after refundable credits, before the Medicare surtax.
      const tax = (best.totalTax - L.get("s2.11") - L.add("1040.27a", "1040.28")) / 100;
      const agi = best.agi / 100;
      // The forms move in $1,000 steps (Schedule 8812 line 10, Schedule 1-A lines 11, 19 and 28). The model uses a smooth slope.
      const step = (L.get("s8812.11") ? 50 : 0) + (L.get("s1a.29") ? 200 * 0.37 : 0) + (L.get("s1a.12") || L.get("s1a.20") ? 200 * 0.37 : 0);
      if (Math.abs(agi - c.want.agi) > 3 || Math.abs(tax - c.want.tax) > 16 + step)
        off.push({ n, status: c.status, tax, want: c.want.tax, agi, wantAgi: c.want.agi, taxable: best.taxable / 100, wantTaxable: c.want.taxable, ded: L.get("1040.12e") / 100, wantDed: [c.want.standard, c.want.itemized], b13: L.get("1040.13b") / 100, eic: [L.get("1040.27a") / 100, c.want.eic], ctc: [L.get("1040.19") / 100, c.want.ctc], actc: [L.get("1040.28") / 100, c.want.actc], care: [L.get("s3.2") / 100, c.want.care], amt: [L.get("s2.2") / 100, c.want.amt] });
    }
    expect(off.slice(0, 6), `${off.length} of ${cases.length} differ, ${blocked} blocked`).toEqual([]);
  });
});
