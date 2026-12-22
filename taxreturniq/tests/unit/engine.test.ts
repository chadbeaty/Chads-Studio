import { describe, expect, it } from "vitest";
import { compute } from "@/tax/engine/compute";
import { taxableBenefits } from "@/tax/engine/tax";
import { blankInput, blankW2, type Dependent, type TaxInput } from "@/tax/input";
import { fmt, mul, parseMoney, plain, toDollar, usd } from "@/tax/money";
import { optimize } from "@/tax/optimize";
import { classify, statusesFor } from "@/tax/people";
import { rulesFor } from "@/tax/rules";

/** Every household here is invented. Expected figures are worked by hand from the 2025 forms. */
const R = rulesFor(2025);
const make = (f: (i: TaxInput) => void): TaxInput => {
  const i = blankInput(2025);
  i.you = { first: "Dana", last: "Sample", born: "1988-04-02", validSsn: true };
  f(i);
  return i;
};
const w2 = (wages: number, fed: number, o: Partial<TaxInput["w2"][number]> = {}) => ({
  ...blankW2("w" + wages), employer: "Acme " + wages, wages: usd(wages), fedTax: usd(fed), ssWages: usd(wages), ssTax: usd(wages * 0.062), medWages: usd(wages), medTax: usd(wages * 0.0145), ...o,
});
const kid = (id: string, born: string, o: Partial<Dependent> = {}): Dependent => ({
  id, first: "Kid", last: "Sample", born, relation: "child", validSsn: true, citizenOrResident: true, months: 12, livedInUs: true, student: false, disabled: false,
  selfSupporting: false, youSupport: true, income: 0, filesJointly: false, claimedByOther: false, ...o,
});
const spouse = { first: "Riley", last: "Sample", born: "1989-01-20", validSsn: true };
const $ = (i: TaxInput, id: string) => compute(i).ledger.get(id) / 100;
const div = (o: Partial<TaxInput["div"][number]>) => ({ id: "d", owner: "you" as const, payer: "Fund", ordinary: 0, qualified: 0, gains: 0, sec1250: 0, collectibles: 0, sec1202: 0, fedTax: 0, reit: 0, foreignTax: 0, exempt: 0, privateActivity: 0, nondividend: 0, stateTax: 0, ...o });
const ret = (o: Partial<TaxInput["r"][number]>) => ({ id: "r", owner: "you" as const, payer: "Plan", gross: 0, taxable: 0, notDetermined: false, fedTax: 0, codes: "7", ira: false, rollover: 0, charity: 0, exception: 0, stateTax: 0, ...o });

describe("money", () => {
  it("rounds like the IRS: 50 cents goes up", () => {
    expect([149, 150, 249, -150].map(toDollar)).toEqual([100, 200, 200, -200]);
    expect(mul(1, 1, 2)).toBe(1);
  });
  it("reads amounts people and forms use, and refuses junk", () => {
    expect(["1,234.56", "$ 48,210", "(500)", ".5", "12.3", "-7"].map(parseMoney)).toEqual([123456, 4821000, -50000, 50, 1230, -700]);
    expect(["", "abc", "1,23", "1.234", "12-34", "."].map(parseMoney)).toEqual([null, null, null, null, null, null]);
    expect(fmt(-123456)).toBe("−$1,234.56");
    expect(plain(4821000)).toBe("48210");
  });
});

describe("simple returns", () => {
  it("one W-2, single", () => {
    // 52,000 − 15,750 = 36,250. Table row 36,250–36,300: 1,192.50 + 12% × (36,275 − 11,925) = 4,114.50 → 4,115.
    const r = compute(make((i) => { i.w2 = [w2(52000, 5000)]; }));
    expect(r.taxable).toBe(usd(36250));
    expect(r.totalTax).toBe(usd(4115));
    expect(r.net).toBe(usd(885));
    expect(r.forms).toEqual(["f1040"]);
  });
  it("adds cents across W-2s before rounding", () => {
    expect($(make((i) => { i.w2 = [w2(100.4, 0), w2(100.4, 0)]; }), "1040.1a")).toBe(201);
  });
  it("someone else's dependent with a summer job", () => {
    const i = make((x) => { x.you.born = "2006-01-01"; x.claimable.you = true; x.w2 = [w2(5000, 300)]; });
    expect($(i, "1040.12e")).toBe(5450);
    expect(compute(i).net).toBe(usd(300));
  });
  it("65 and older gets the bigger standard deduction and the senior deduction", () => {
    const i = make((x) => { x.you.born = "1961-01-01"; x.r = [ret({ gross: usd(50000), taxable: usd(50000) })]; });
    expect($(i, "1040.12e")).toBe(17750);
    expect($(i, "1040.13b")).toBe(6000);
    i.you.born = "1961-01-02";
    expect($(i, "1040.12e")).toBe(15750);
    expect($(i, "1040.13b")).toBe(0);
  });
});

describe("families", () => {
  it("joint, two kids", () => {
    // 90,000 − 31,500 = 58,500. Table row 58,500–58,550: 2,385 + 12% × (58,525 − 23,850) = 6,546. Less 4,400.
    const r = compute(make((i) => { i.status = "mfj"; i.spouse = spouse; i.w2 = [w2(90000, 4000)]; i.dependents = [kid("a", "2015-05-01"), kid("b", "2018-05-01")]; }));
    expect(r.ledger.get("1040.16")).toBe(usd(6546));
    expect(r.ledger.get("1040.19")).toBe(usd(4400));
    expect(r.net).toBe(usd(4000 - 2146));
  });
  it("turning 17 in 2025 drops the child credit to $500", () => {
    const at = (born: string) => $(make((i) => { i.w2 = [w2(80000, 0)]; i.dependents = [kid("a", born)]; }), "1040.19");
    expect(at("2009-01-01")).toBe(2200);
    expect(at("2008-12-31")).toBe(500);
  });
  it("a child without a Social Security number counts for $500 and no earned income credit", () => {
    const r = compute(make((i) => { i.status = "hoh"; i.w2 = [w2(30000, 0)]; i.dependents = [kid("a", "2015-01-01", { validSsn: false })]; }));
    expect(r.ledger.get("s8812.7")).toBe(usd(500));
    expect(r.ledger.get("1040.27a")).toBe(0);
  });
  it("three kids and low pay use the payroll-tax route when it pays more", () => {
    const r = compute(make((i) => { i.status = "hoh"; i.w2 = [w2(12000, 0)]; i.dependents = ["2015-01-01", "2016-01-01", "2017-01-01"].map((b, n) => kid("k" + n, b)); }));
    // 15% × 9,500 = 1,425. Payroll tax 918 minus the earned income credit is less, so 1,425 stands.
    expect(r.ledger.get("1040.28")).toBe(usd(1425));
    expect(r.ledger.get("s8812.25")).toBe(0);
  });
  it("care credit with benefits from work", () => {
    // Two kids, 9,000 of care, 5,000 tax-free through work: 6,000 − 5,000 = 1,000 × 20%.
    const i = make((x) => { x.status = "mfj"; x.spouse = spouse; x.w2 = [w2(60000, 0, { careBenefits: usd(5000) }), w2(50000, 0, { owner: "spouse" })]; x.dependents = [kid("a", "2018-01-01", { careCost: usd(4500) }), kid("b", "2020-01-01", { careCost: usd(4500) })]; });
    expect($(i, "f2441.26")).toBe(0);
    expect($(i, "s3.2")).toBe(200);
  });
  it("a student spouse is treated as earning $250 a month", () => {
    const i = make((x) => { x.status = "mfj"; x.spouse = { ...spouse, student: true }; x.w2 = [w2(60000, 0)]; x.dependents = [kid("a", "2019-01-01", { careCost: usd(5000) })]; });
    expect($(i, "s3.2")).toBe(0);
    i.deemedMonths.spouse = 9;
    expect($(i, "s3.2")).toBe(450);
  });
});

describe("the new 2025 deductions", () => {
  it("overtime phases down $100 per full $1,000", () => {
    const at = (w: number) => $(make((i) => { i.w2 = [w2(w, 0, { overtime: usd(4000) })]; }), "1040.13b");
    expect([at(150000), at(150999), at(151000), at(155500)]).toEqual([4000, 4000, 3900, 3500]);
  });
  it("car loan interest phases down $200 per started $1,000 and needs a VIN", () => {
    const at = (w: number, vin = "1HGCM82633A004352") => $(make((i) => { i.w2 = [w2(w, 0)]; i.carLoans = [{ vin, interest: usd(2000) }]; }), "1040.13b");
    expect([at(100000), at(100001), at(102000), at(90000, "")]).toEqual([2000, 1800, 1600, 0]);
  });
  it("caps tips and overtime", () => {
    expect($(make((i) => { i.w2 = [w2(120000, 0, { overtime: usd(20000), tips: usd(30000) })]; }), "1040.13b")).toBe(37500);
  });
  it("isn't allowed when married filing separately", () => {
    expect($(make((i) => { i.status = "mfs"; i.w2 = [w2(60000, 0, { overtime: usd(2000) })]; }), "1040.13b")).toBe(0);
  });
});

describe("homeowners", () => {
  it("itemizes only when it wins, and caps state and local taxes", () => {
    const i = make((x) => { x.w2 = [w2(220000, 40000, { stateTax: usd(30000) })]; x.itemized.realEstate = usd(18000); x.itemized.mortgages = [{ id: "m", lender: "Bank", interest: usd(12000), points: 0, balance: usd(400000), before2017: false, on1098: true }]; });
    const o = optimize(i, ["single"]);
    expect(o.best.ledger.get("sa.5e")).toBe(usd(40000));
    expect(o.best.ledger.get("1040.12e")).toBe(usd(52000));
    expect(o.best.forms).toContain("sa");
  });
  it("shrinks the state and local cap over $500,000 but not under $10,000", () => {
    const at = (w: number) => { const i = make((x) => { x.w2 = [w2(w, 0, { stateTax: usd(60000) })]; x.choose.deduction = "itemized"; }); return $(i, "sa.5e"); };
    expect([at(500000), at(550000), at(700000)]).toEqual([40000, 25000, 10000]);
  });
  it("only counts medical costs over 7.5% of income", () => {
    expect($(make((i) => { i.w2 = [w2(60000, 0)]; i.itemized.medical = usd(7000); i.choose.deduction = "itemized"; }), "sa.4")).toBe(2500);
  });
  it("limits interest on a big mortgage", () => {
    const i = make((x) => { x.w2 = [w2(300000, 0)]; x.itemized.mortgages = [{ id: "m", lender: "B", interest: usd(60000), points: 0, balance: usd(1000000), before2017: false, on1098: true }]; });
    expect($(i, "sa.8a")).toBe(45000);
    i.itemized.mortgages[0].before2017 = true;
    expect($(i, "sa.8a")).toBe(60000);
  });
});

describe("investments", () => {
  it("taxes qualified dividends at 0% under the line", () => {
    const i = make((x) => { x.w2 = [w2(40000, 0)]; x.div = [div({ ordinary: usd(3000), qualified: usd(3000) })]; });
    // Ordinary part: 27,250 − 3,000 = 24,250 → row 24,250–24,300: 1,192.50 + 12% × 12,350 = 2,674.50 → 2,675.
    expect($(i, "1040.16")).toBe(2675);
  });
  it("uses $3,000 of losses and says the rest carries", () => {
    const i = make((x) => { x.w2 = [w2(50000, 0)]; x.sales = [{ id: "s", owner: "you", docId: "b", what: "ABC", acquired: "", sold: "", long: true, basisReported: true, onForm: true, digital: false, proceeds: usd(2000), cost: usd(9000), adjust: 0, code: "" }]; });
    const r = compute(i);
    expect(r.ledger.get("1040.7a")).toBe(usd(-3000));
    expect(r.ledger.flags.map((f) => f.id)).toContain("loss-carry");
  });
  it("sends wash sales and unreported cost through Form 8949", () => {
    const s = { owner: "you" as const, docId: "b", what: "ABC", acquired: "", sold: "", long: false, onForm: true, digital: false, proceeds: usd(1000), cost: usd(1500) };
    const r = compute(make((i) => { i.w2 = [w2(50000, 0)]; i.sales = [{ ...s, id: "1", basisReported: true, adjust: usd(200), code: "W" }, { ...s, id: "2", basisReported: false, adjust: 0, code: "" }]; }));
    expect(r.ledger.get("sd.1b.h")).toBe(usd(-300));
    expect(r.ledger.get("sd.2.h")).toBe(usd(-500));
    expect(r.forms).toContain("f8949");
  });
  it("gives the simple foreign tax credit up to $300, and flags more", () => {
    const at = (t: number) => compute(make((i) => { i.w2 = [w2(50000, 0)]; i.div = [div({ ordinary: usd(2000), foreignTax: usd(t) })]; })).ledger;
    expect(at(120).get("s3.1")).toBe(usd(120));
    expect(at(301).get("s3.1")).toBe(0);
    expect(at(301).flags.map((f) => f.id)).toContain("form-1116");
  });
  it("deducts a fifth of section 199A dividends", () => {
    expect($(make((i) => { i.w2 = [w2(80000, 0)]; i.div = [div({ ordinary: usd(500), reit: usd(500) })]; }), "1040.13a")).toBe(100);
  });
  it("refuses special-rate gains instead of guessing", () => {
    expect(compute(make((i) => { i.w2 = [w2(80000, 0)]; i.div = [div({ gains: usd(500), sec1250: usd(40) })]; })).ledger.flags.some((f) => f.level === "block")).toBe(true);
  });
});

describe("retirement", () => {
  it("figures taxable Social Security", () => {
    expect(taxableBenefits(usd(20000), usd(10000), "single", false, R)).toBe(0);
    // 15,000 + 30,000 = 45,000. Over 34,000 by 11,000: 4,500 + 9,350 = 13,850.
    expect(taxableBenefits(usd(30000), usd(30000), "single", false, R)).toBe(usd(13850));
    expect(taxableBenefits(usd(30000), usd(200000), "mfj", false, R)).toBe(usd(25500));
    expect(taxableBenefits(usd(10000), usd(1000), "mfs", false, R)).toBe(usd(5100));
  });
  it("leaves out charity gifts and rollovers, and adds 10% on early money", () => {
    const i = make((x) => { x.r = [ret({ ira: true, gross: usd(20000), taxable: usd(20000), charity: usd(5000) }), ret({ id: "q", gross: usd(10000), taxable: usd(10000), codes: "1" })]; });
    expect($(i, "1040.4b")).toBe(15000);
    expect($(i, "s2.8")).toBe(1000);
  });
  it("phases out the IRA deduction with a plan at work, rounding up to $10", () => {
    const at = (w: number) => $(make((i) => { i.w2 = [w2(w, 0, { retirementPlan: true })]; i.ira.you.traditional = usd(7000); }), "s1.20");
    expect([at(79000), at(84005), at(88990), at(89000)]).toEqual([7000, 3500, 200, 0]);
    expect($(make((i) => { i.w2 = [w2(250000, 0)]; i.ira.you.traditional = usd(7000); }), "s1.20")).toBe(7000);
  });
  it("gives the saver's credit for 401(k) money", () => {
    const at = (w: number) => $(make((i) => { i.w2 = [w2(w, 0, { box12: [{ code: "D", amount: usd(3000) }] })]; }), "s3.4");
    // 23,750 is 50% but limited by tax of 803: (8,000 row: 8,025 × 10%).
    expect([at(23750), at(25500), at(39500), at(39501)]).toEqual([803, 400, 200, 0]);
  });
});

describe("college", () => {
  const student = { id: "s", who: "a", school: "State U", got1098T: true, tuition: usd(9000), books: usd(500), scholarships: usd(3000), halfTime: true, degree: true, finishedFour: false, usedFour: false, felony: false };
  it("picks the better credit and never uses both", () => {
    const i = make((x) => { x.status = "mfj"; x.spouse = spouse; x.w2 = [w2(95000, 6000)]; x.dependents = [kid("a", "2006-05-01", { student: true })]; x.students = [student]; });
    const o = optimize(i, ["mfj"]);
    expect(o.best.ledger.get("1040.29")).toBe(usd(1000));
    expect(o.best.ledger.get("s3.3")).toBe(usd(1500));
    expect(o.scenarios.filter((s) => s.id.startsWith("s-") && s.chosen)).toHaveLength(1);
  });
  it("falls back to lifetime learning after four years", () => {
    const i = make((x) => { x.w2 = [w2(60000, 6000)]; x.students = [{ ...student, who: "you", finishedFour: true, scholarships: 0 }]; });
    expect(optimize(i, ["single"]).best.ledger.get("s3.3")).toBe(usd(1800));
  });
  it("phases out between $80,000 and $90,000", () => {
    const at = (w: number) => optimize(make((x) => { x.w2 = [w2(w, 0)]; x.students = [{ ...student, who: "you" }]; }), ["single"]).best.ledger.get("f8863.7");
    expect([at(80000), at(85000), at(90000)]).toEqual([usd(2500), usd(1250), 0]);
  });
});

describe("health savings accounts and other deductions", () => {
  it("doesn't count payroll money twice", () => {
    const i = make((x) => { x.w2 = [w2(70000, 0, { box12: [{ code: "W", amount: usd(3000) }] })]; x.hsa.you = { coverage: "self", months: 12, eligibleInDecember: true, own: usd(2000), withdrawn: usd(500), medical: usd(200), exempt: false }; });
    expect($(i, "s1.13")).toBe(1300);
    expect($(i, "s1.8f")).toBe(300);
    expect($(i, "s2.17c")).toBe(60);
  });
  it("phases out student loan interest", () => {
    const at = (w: number) => $(make((i) => { i.w2 = [w2(w, 0)]; i.studentLoan = usd(3000); }), "s1.21");
    expect([at(85000), at(92500), at(100000)]).toEqual([2500, 1250, 0]);
  });
  it("taxes a state refund only if itemizing helped last year", () => {
    const g = [{ id: "g", owner: "you" as const, payer: "State", unemployment: 0, stateRefund: usd(900), fedTax: 0, stateTax: 0 }];
    expect($(make((i) => { i.g = g; }), "s1.1")).toBe(0);
    expect($(make((i) => { i.g = g; i.prior = { ...i.prior, itemized: true, itemizedTotal: usd(15000), saltBeforeCap: usd(9000), saltAllowed: usd(9000) }; }), "s1.1")).toBe(400);
  });
});

describe("two jobs and high pay", () => {
  it("returns extra Social Security tax across employers, not from one", () => {
    const i = make((x) => { x.w2 = [w2(120000, 0), w2(90000, 0)]; });
    // 210,000 × 6.2% = 13,020 − 10,918.20 = 2,101.80.
    expect($(i, "s3.11")).toBe(2102);
    i.w2.forEach((w) => (w.ein = "12-3456789"));
    expect($(i, "s3.11")).toBe(0);
  });
  it("adds and credits the Medicare surtax", () => {
    const i = make((x) => { x.w2 = [w2(250000, 0, { medTax: usd(250000 * 0.0145 + 450) })]; });
    expect([$(i, "s2.11"), $(i, "1040.25c")]).toEqual([450, 450]);
  });
});

describe("earned income credit edges", () => {
  const at = (f: (i: TaxInput) => void) => $(make((i) => { i.w2 = [w2(9000, 0)]; f(i); }), "1040.27a");
  it("needs age 25 to 64 without children", () => {
    expect(at(() => {})).toBe(649);
    expect(at((i) => { i.you.born = "2000-12-31"; })).toBe(649);
    expect(at((i) => { i.you.born = "2001-01-01"; })).toBe(0);
    expect(at((i) => { i.you.born = "1960-12-31"; })).toBe(0);
  });
  it("stops at $11,950 of investment income", () => {
    const int = (n: number) => (i: TaxInput) => { i.dependents = [kid("a", "2015-01-01")]; i.int = [{ id: "i", owner: "you", payer: "B", interest: usd(n), bondInterest: 0, penalty: 0, fedTax: 0, foreignTax: 0, taxExempt: 0, privateActivity: 0, premium: 0, stateTax: 0 }]; };
    expect(at(int(11950))).toBeGreaterThan(0);
    expect(at(int(11951))).toBe(0);
  });
});

describe("people", () => {
  const c = (o: Partial<Dependent>, born = "2010-01-01") => classify(kid("a", born, o), R, "1980-01-01");
  it("applies the dependent tests", () => {
    expect(c({}).kind).toBe("child");
    expect(c({ selfSupporting: true, youSupport: false }).kind).toBe("no");
    expect(c({ claimedByOther: true }).kind).toBe("no");
    expect(c({ student: true }, "2002-01-01").kind).toBe("child");
    expect(c({ student: false, income: usd(5199) }, "2002-01-01").kind).toBe("relative");
    expect(c({ student: false, income: usd(5200) }, "2002-01-01").kind).toBe("no");
    expect(c({ relation: "parent", months: 0 }, "1950-01-01").hoh).toBe(true);
    expect(c({ relation: "other", months: 11 }, "1990-01-01").kind).toBe("no");
  });
  it("offers only the statuses the facts allow", () => {
    const f = { apartSixMonths: false, paidHome: true, hasHohPerson: true, hasChildAtHome: true };
    expect(statusesFor({ ...f, marital: "single" }, 2025)).toEqual(["hoh"]);
    expect(statusesFor({ ...f, marital: "single", paidHome: false }, 2025)).toEqual(["single"]);
    expect(statusesFor({ ...f, marital: "married" }, 2025)).toEqual(["mfj", "mfs"]);
    expect(statusesFor({ ...f, marital: "married", apartSixMonths: true }, 2025)).toEqual(["mfj", "mfs", "hoh"]);
    expect(statusesFor({ ...f, marital: "widowed", widowedYear: 2024 }, 2025)).toEqual(["qss"]);
    expect(statusesFor({ ...f, marital: "widowed", widowedYear: 2025 }, 2025)).toEqual(["mfj", "mfs"]);
    expect(statusesFor({ ...f, marital: "widowed", widowedYear: 2022 }, 2025)).toEqual(["hoh"]);
  });
});

describe("the optimizer", () => {
  it("compares joint and separate as whole returns, and warns if separate wins", () => {
    const i = make((x) => { x.status = "mfj"; x.spouse = spouse; x.address.state = "OH"; x.w2 = [w2(60000, 6000), w2(55000, 5000, { owner: "spouse" })]; });
    const o = optimize(i, ["mfj", "mfs"]);
    expect(o.best.input.status).toBe("mfj");
    expect(o.scenarios.find((s) => s.id === "mfs")!.net).toBeLessThanOrEqual(o.best.net + usd(20));
    i.address.state = "TX";
    expect(optimize(i, ["mfj", "mfs"]).scenarios.find((s) => s.id === "mfs")!.allowed).toBe(false);
  });
  it("measures each benefit against the whole return", () => {
    const i = make((x) => { x.w2 = [w2(60000, 6000, { overtime: usd(3000) })]; });
    const o = optimize(i, ["single"]);
    expect(o.findings.find((f) => f.id === "overtime")!.worth).toBe(usd(360));
    expect(o.perThousand).toBe(usd(120));
  });
  it("gives the same answer every time", () => {
    const i = make((x) => { x.w2 = [w2(61234.56, 6000)]; });
    expect(JSON.stringify([...compute(i).ledger.lines])).toBe(JSON.stringify([...compute(i).ledger.lines]));
  });
  it("refuses a year without verified rules", () => {
    expect(() => compute({ ...blankInput(2026) })).toThrow(/not supported/);
  });
});
