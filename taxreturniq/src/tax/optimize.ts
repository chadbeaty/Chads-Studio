import { aotcAllowed, compute, studyCosts, type Result } from "./engine/compute";
import type { Owner, TaxInput } from "./input";
import { fmt, type Cents } from "./money";
import { STATUS_NAME, type FilingStatus } from "./rules";

/** Each way of filing is worked as a complete return. Savings are the difference between two whole returns, never a sum of parts. */
export interface Scenario {
  id: string;
  title: string;
  net: Cents;
  chosen: boolean;
  allowed: boolean;
  why: string;
}

export type FindingStatus = "verified" | "needs-info" | "needs-review";
export type Effect = "lower-tax" | "bigger-refund" | "planning";
export interface Finding {
  id: string;
  title: string;
  status: FindingStatus;
  effect: Effect;
  /** What the whole return would lose without it. */
  worth: Cents | null;
  what: string;
  rule?: string;
  forms: string[];
  next?: string;
}

export interface Optimized {
  best: Result;
  scenarios: Scenario[];
  findings: Finding[];
  /** What $1,000 more in deductions would be worth. */
  perThousand: Cents;
  runs: number;
}

const COMMUNITY = ["AZ", "CA", "ID", "LA", "NV", "NM", "TX", "WA", "WI"];

/** Tries every allowed mix of deduction and college credit for one filing status. */
function bestFor(base: TaxInput, status: FilingStatus, count: { n: number }): Result {
  const students = base.students.slice(0, 5);
  let mixes: Array<TaxInput["choose"]["education"]> = [{}];
  if (status !== "mfs")
    for (const s of students) {
      const options: Array<"none" | "aotc" | "llc"> = ["none"];
      if (aotcAllowed(s) && studyCosts(s, "aotc") > 0) options.push("aotc");
      if (studyCosts(s, "llc") > 0) options.push("llc");
      mixes = mixes.flatMap((m) => options.map((o) => ({ ...m, [s.id]: o })));
    }
  let best: Result | null = null;
  for (const deduction of ["standard", "itemized"] as const)
    for (const education of mixes) {
      count.n++;
      const r = compute({ ...base, status, choose: { deduction, education } });
      if (!best || r.net > best.net) best = r;
    }
  return best!;
}

/** One spouse's separate return. Shared items are split down the middle, which is an estimate. */
export function separate(i: TaxInput, who: Owner, dependentsTo: Owner, spouseItemizes: boolean): TaxInput {
  const mine = <T extends { owner: Owner }>(xs: T[]): T[] => xs.filter((x) => x.owner === who).map((x) => ({ ...x, owner: "you" }));
  const half = (c: Cents) => (who === "you" ? Math.ceil(c / 2) : Math.floor(c / 2));
  return {
    ...i,
    status: "mfs",
    you: who === "you" ? i.you : i.spouse!,
    spouse: undefined,
    claimable: { you: i.claimable[who], spouse: false },
    spouseItemizes,
    dependents: dependentsTo === who ? i.dependents : [],
    w2: mine(i.w2), int: mine(i.int), div: mine(i.div), sales: mine(i.sales), r: mine(i.r), ssa: mine(i.ssa), g: mine(i.g), other: mine(i.other),
    estimated: half(i.estimated), extensionPaid: half(i.extensionPaid),
    educator: { you: i.educator[who], spouse: 0 },
    ira: { you: i.ira[who], spouse: { traditional: 0, roth: 0 } },
    hsa: i.hsa[who] ? { you: i.hsa[who] } : {},
    students: [], studentLoan: 0, juryPaidOver: half(i.juryPaidOver), carLoans: who === "you" ? i.carLoans : [],
    itemized: {
      medical: half(i.itemized.medical), otherStateIncomeTax: half(i.itemized.otherStateIncomeTax), salesTax: half(i.itemized.salesTax), realEstate: half(i.itemized.realEstate), vehicleTax: half(i.itemized.vehicleTax),
      mortgages: i.itemized.mortgages.map((m) => ({ ...m, interest: half(m.interest), points: half(m.points), balance: half(m.balance) })),
      cash: half(i.itemized.cash), goods: half(i.itemized.goods), gamblingLosses: half(i.itemized.gamblingLosses),
    },
    prior: { ...i.prior, shortLoss: half(i.prior.shortLoss), longLoss: half(i.prior.longLoss) },
  };
}

function bestSeparate(i: TaxInput, count: { n: number }): Cents {
  let best = -Infinity;
  for (const kids of i.dependents.length ? (["you", "spouse"] as const) : (["you"] as const))
    for (const itemize of [false, true]) {
      const net = (["you", "spouse"] as const).reduce((a, who) => {
        count.n++;
        return a + compute({ ...separate(i, who, kids, itemize), choose: { deduction: itemize ? "itemized" : "standard", education: {} } }).net;
      }, 0);
      best = Math.max(best, net);
    }
  return best;
}

const word = (n: Cents) => (n >= 0 ? `${fmt(n)} back` : `${fmt(-n)} owed`);

export function optimize(input: TaxInput, statuses: FilingStatus[]): Optimized {
  const count = { n: 0 };
  const single: FilingStatus[] = statuses.filter((s) => s !== "mfs");
  const results = single.map((s) => bestFor(input, s, count));
  let best = results.reduce((a, b) => (b.net > a.net ? b : a));
  const scenarios: Scenario[] = [];

  if (statuses.includes("mfj") && statuses.includes("mfs") && input.spouse) {
    const joint = results[single.indexOf("mfj")];
    const community = COMMUNITY.includes(input.address.state.toUpperCase());
    if (community) {
      scenarios.push({ id: "mfs", title: "Married filing separately", net: NaN, chosen: false, allowed: false, why: "Your state splits married income by its own rules, so a separate comparison here wouldn’t be reliable." });
      best.ledger.flag("info", "community", "Filing separately wasn’t compared", "You live in a community property state. Couples there have to split income in a special way when they file separately.");
    } else {
      const apart = bestSeparate(input, count);
      scenarios.push({ id: "mfs", title: "Married filing separately", net: apart, chosen: false, allowed: true, why: apart > joint.net ? "Two separate returns may come out better. Shared costs were split in half to estimate this, so have someone confirm it before you choose." : "Two separate returns, with shared costs split in half. It costs more." });
      if (apart > joint.net) joint.ledger.flag("review", "mfs-better", "Filing separately might pay more", `Our estimate is ${fmt(apart - joint.net)} better if you file two separate returns. This app prepares the joint return. Check with a professional before choosing.`);
    }
  }
  if (input.status === "mfs" || (statuses.length === 1 && statuses[0] === "mfs")) best = bestFor(input, "mfs", count);

  for (const s of single.length ? single : (["mfs"] as FilingStatus[])) {
    const own = single.length ? results[single.indexOf(s)] : best;
    scenarios.push({ id: s, title: STATUS_NAME[s], net: own.net, chosen: own === best, allowed: true, why: own === best ? (single.length > 1 || scenarios.length ? "The best result for your situation." : "The status your answers point to.") : "Allowed, but it comes out worse." });
  }

  const status = best.input.status;
  const other = compute({ ...best.input, choose: { ...best.input.choose, deduction: best.input.choose.deduction === "standard" ? "itemized" : "standard" } });
  count.n++;
  const [std, item] = best.input.choose.deduction === "standard" ? [best, other] : [other, best];
  const itemTotal = std.ledger.get("sa.17");
  scenarios.push(
    { id: "standard", title: "Standard deduction", net: std.net, chosen: std === best, allowed: true, why: `${fmt(std.ledger.get("ws.standard"))} off your income, no receipts needed.` },
    { id: "itemized", title: "Itemized deductions", net: item.net, chosen: item === best, allowed: true, why: itemTotal ? `Your list adds up to ${fmt(itemTotal)}.` : "Nothing to list yet." },
  );
  for (const s of input.students) {
    const name = s.who === "you" ? input.you.first || "You" : s.who === "spouse" ? input.spouse?.first || "Spouse" : input.dependents.find((d) => d.id === s.who)?.first || "Student";
    for (const [k, title] of [["aotc", "American opportunity credit"], ["llc", "Lifetime learning credit"]] as const) {
      if (k === "aotc" && !aotcAllowed(s)) continue;
      const alt = compute({ ...best.input, choose: { ...best.input.choose, education: { ...best.input.choose.education, [s.id]: k } } });
      count.n++;
      scenarios.push({ id: `${s.id}-${k}`, title: `${name}: ${title}`, net: alt.net, chosen: best.input.choose.education[s.id] === k, allowed: true, why: "Each student can use only one of the two." });
    }
  }

  // ---- What each benefit is worth: take it away, re-optimize, compare whole returns ----
  const findings: Finding[] = [];
  const without = (change: Partial<TaxInput>) => best.net - bestFor({ ...input, ...change }, status, count).net;
  const L = best.ledger;
  const add = (on: boolean, f: Omit<Finding, "worth" | "status"> & { status?: FindingStatus }, change: Partial<TaxInput>) => {
    if (!on) return;
    const worth = without(change);
    if (worth > 0) findings.push({ status: "verified", ...f, worth });
  };
  const omit = (k: string): Partial<TaxInput> => ({ omit: [...input.omit, k] });
  const zero = { you: 0, spouse: 0 };
  add(L.get("1040.27a") > 0, { id: "eic", title: "Earned income credit", effect: "bigger-refund", what: "Paid to you even if you owe no tax. Based on your pay and family size.", rule: "eic", forms: ["Form 1040", ...(L.forms.has("sei") ? ["Schedule EIC"] : [])] }, omit("eic"));
  add(L.add("1040.19", "1040.28") > 0, { id: "children", title: "Child tax credit and other dependents", effect: "lower-tax", what: L.get("1040.28") ? `${fmt(L.get("1040.19"))} comes off your tax and ${fmt(L.get("1040.28"))} is paid to you.` : "Comes straight off your tax.", rule: "child-tax-credit", forms: ["Schedule 8812"] }, omit("children"));
  add(L.get("s3.2") > 0, { id: "care", title: "Child and dependent care credit", effect: "lower-tax", what: "A share of what you paid for care so you could work.", rule: "care-credit", forms: ["Form 2441"] }, omit("care"));
  add(L.add("s3.3", "1040.29") > 0, { id: "education", title: "College credit", effect: L.get("1040.29") ? "bigger-refund" : "lower-tax", what: L.get("1040.29") ? `${fmt(L.get("1040.29"))} of this is paid to you even if you owe no tax.` : "Comes straight off your tax.", rule: "education", forms: ["Form 8863"] }, { students: [] });
  add(L.get("s3.4") > 0, { id: "saver", title: "Saver’s credit", effect: "lower-tax", what: "A credit for money you put in a 401(k) or IRA. It’s one of the most missed credits.", rule: "saver", forms: ["Form 8880"] }, omit("saver"));
  add(L.get("s3.11") > 0, { id: "excess-ss", title: "Extra Social Security tax back", effect: "bigger-refund", what: "Your jobs together withheld more than one person’s yearly maximum.", rule: "excess-ss", forms: ["Schedule 3"] }, omit("excess-ss"));
  add(L.get("s3.1") > 0, { id: "foreign-tax", title: "Foreign tax credit", effect: "lower-tax", what: "Tax other countries took from your funds. It’s in small print on your 1099.", rule: "foreign-tax", forms: ["Schedule 3"] }, omit("foreign-tax"));
  add(L.get("s1a.21") > 0, { id: "overtime", title: "Overtime deduction", effect: "lower-tax", what: `${fmt(L.get("s1a.21"))} of overtime premium isn’t taxed.`, rule: "overtime", forms: ["Schedule 1-A"] }, { w2: input.w2.map((w) => ({ ...w, overtime: 0 })) });
  add(L.get("s1a.13") > 0, { id: "tips", title: "Tips deduction", effect: "lower-tax", what: `${fmt(L.get("s1a.13"))} of tips isn’t taxed.`, rule: "tips", forms: ["Schedule 1-A"] }, { w2: input.w2.map((w) => ({ ...w, tips: 0 })) });
  add(L.get("s1a.30") > 0, { id: "car-loan", title: "Car loan interest", effect: "lower-tax", what: `${fmt(L.get("s1a.30"))} of interest comes off your income.`, rule: "car-loan", forms: ["Schedule 1-A"] }, { carLoans: [] });
  add(L.get("s1a.37") > 0, { id: "senior", title: "Senior deduction", effect: "lower-tax", what: `${fmt(L.get("s1a.37"))} off your income on top of the standard deduction.`, rule: "senior", forms: ["Schedule 1-A"] }, omit("senior"));
  add(L.get("s1.13") > 0, { id: "hsa", title: "Health savings account deduction", effect: "lower-tax", what: "For money you put in yourself, outside of payroll.", rule: "hsa", forms: ["Form 8889"] }, { hsa: Object.fromEntries(Object.entries(input.hsa).map(([k, h]) => [k, { ...h!, own: 0 }])) });
  add(L.get("s1.20") > 0, { id: "ira", title: "IRA deduction", effect: "lower-tax", what: "For money you put in a traditional IRA.", rule: "ira", forms: ["Schedule 1"] }, { ira: { you: { ...input.ira.you, traditional: 0 }, spouse: { ...input.ira.spouse, traditional: 0 } } });
  add(L.get("s1.21") > 0, { id: "student-loan", title: "Student loan interest", effect: "lower-tax", what: "You get this even with the standard deduction.", rule: "student-loan", forms: ["Schedule 1"] }, { studentLoan: 0 });
  add(L.get("s1.11") > 0, { id: "educator", title: "Classroom costs", effect: "lower-tax", what: "For teachers and school staff.", rule: "educator", forms: ["Schedule 1"] }, { educator: zero });
  add(L.get("f8995.15") > 0, { id: "reit", title: "Section 199A dividends", effect: "lower-tax", what: "A fifth of these fund dividends isn’t taxed. Look for box 5 on a 1099-DIV.", rule: "qbi-reit", forms: ["Form 8995"] }, omit("reit"));
  add(input.r.some((d) => d.charity > 0), { id: "qcd", title: "IRA gift to charity", effect: "lower-tax", what: "Money sent straight from your IRA to charity isn’t income.", rule: "qcd", forms: ["Form 1040"] }, { r: input.r.map((d) => ({ ...d, charity: 0 })) });
  add(input.prior.shortLoss + input.prior.longLoss > 0, { id: "loss-carry-used", title: "Losses from last year", effect: "lower-tax", what: "Investment losses carried over from last year’s return.", rule: "capital-loss", forms: ["Schedule D"] }, { prior: { ...input.prior, shortLoss: 0, longLoss: 0 } });
  if (item === best && item.net > std.net) findings.push({ id: "itemize", title: "Itemizing instead of the standard deduction", status: "verified", effect: "lower-tax", worth: item.net - std.net, what: `Your list of ${fmt(itemTotal)} beats the standard ${fmt(std.ledger.get("ws.standard"))}.`, forms: ["Schedule A"] });
  if (status === "hoh" && !statuses.includes("mfj")) { const w = without({}) + best.net - bestFor(input, "single", count).net; if (w > 0) findings.push({ id: "hoh", title: "Head of household status", status: "verified", effect: "lower-tax", worth: w, what: "Better brackets and a bigger standard deduction than filing single.", rule: "filing-status", forms: ["Form 1040"] }); }
  for (const f of L.flags.filter((x) => ["form-1116", "bond-premium", "mfs-better", "mortgage-limit", "scholarship", "niit-state-tax", "w2-Q"].includes(x.id)))
    findings.push({ id: f.id, title: f.title, status: "needs-review", effect: "lower-tax", worth: null, what: f.detail, forms: [], next: "Check this in your tax software or with a professional." });
  findings.sort((a, b) => (b.worth ?? -1) - (a.worth ?? -1));

  const probe = compute({ ...best.input, juryPaidOver: best.input.juryPaidOver + 100000 });
  count.n++;
  return { best, scenarios, findings, perThousand: Math.max(0, probe.net - best.net), runs: count.n };
}

export { word as netInWords };
