import type { TaxDoc, DocKind } from "@/docs/types";
import type { Owner } from "@/tax/input";
import { parseMoney, type Cents } from "@/tax/money";

/** Answers are kept as plain text by key, so every number on the return can point back to one of them. */
export type Answers = Record<string, string>;
export interface Ctx { a: Answers; docs: TaxDoc[]; year: number }

export type Q = {
  key: string;
  label: string;
  type: "text" | "date" | "money" | "number" | "yesno" | "choice" | "checks" | "ssn";
  options?: Array<[string, string]>;
  help?: string;
  optional?: boolean;
  /** Shown already filled in. It still has to be saved by the person. */
  start?: string;
};
export interface Group {
  id: string;
  title: string;
  /** Why we ask, in plain words. */
  why: string;
  rule?: string;
  /** Money this could unlock. Shows on the savings page until it's answered. */
  unlocks?: string;
  show(c: Ctx): boolean;
  fields(c: Ctx): Q[];
  list?: { key: string; one: string; add: string; none?: string; fields(c: Ctx, id: string): Q[] };
}

export const ids = (a: Answers, list: string): string[] => (a[list] ?? "").split(",").filter((x) => x && x !== "none");
export const yes = (a: Answers, k: string) => a[k] === "yes";
export const has = (a: Answers, k: string, v: string) => (a[k] ?? "").split(",").includes(v);
export const money = (a: Answers, k: string): Cents => parseMoney(a[k] ?? "") ?? 0;
export const used = (c: Ctx, kind?: DocKind) => c.docs.filter((d) => d.status === "confirmed" && (!kind || d.kind === kind) && (!d.year || d.year === c.year || d.kind === "prior-1040"));
export const docMoney = (d: TaxDoc, k: string): Cents => parseMoney(d.fields[k]?.value ?? "") ?? 0;
export const box12 = (d: TaxDoc, codes: string[]): Cents => ["a", "b", "c", "d"].reduce((s, l) => s + (codes.includes(d.fields[`12${l}.code`]?.value ?? "") ? docMoney(d, `12${l}.amount`) : 0), 0);

export const married = (c: Ctx) => c.a.marital === "married" || (c.a.marital === "widowed" && c.a.widowedYear === String(c.year));
const paid = (c: Ctx, what: string) => has(c.a, "paid", what);
const name = (c: Ctx, o: Owner) => c.a[o + ".first"] || (o === "you" ? "You" : "Your spouse");
const owners = (c: Ctx): Owner[] => (married(c) ? ["you", "spouse"] : ["you"]);
const employer = (d: TaxDoc) => d.fields.employer?.value || d.fields.payer?.value || d.fileName || "this job";
const age = (born: string | undefined, year: number) => (born ? year - Number(born.slice(0, 4)) : NaN);
export const hsaOwners = (c: Ctx): Owner[] => owners(c).filter((o) => has(c.a, "hsa.who", o) || used(c, "w2").some((d) => d.owner === o && box12(d, ["W"])) || used(c, "1099-sa").some((d) => d.owner === o));

const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ").map((s): [string, string] => [s, s]);
const person = (o: Owner, year: number): Q[] => [
  { key: o + ".first", label: "First name and middle initial", type: "text" },
  { key: o + ".last", label: "Last name", type: "text" },
  { key: o + ".born", label: "Date of birth", type: "date" },
  { key: o + ".occupation", label: "Job title", type: "text", optional: true, help: "Goes next to the signature on the form." },
  { key: o + ".ssnValid", label: o === "you" ? "Do you have a Social Security number that lets you work?" : "Do they have a Social Security number that lets them work?", type: "yesno", help: "Several credits need one. An ITIN doesn’t count." },
  { key: o + ".ssn", label: "Social Security number", type: "ssn", optional: true, help: "Optional. It stays encrypted on this device and only goes on your forms. You can leave it blank and write it in later." },
  { key: o + ".facts", label: `Is any of this true for ${o === "you" ? "you" : "them"} in ${year}?`, type: "checks", options: [["claimable", "Someone else, like a parent, can claim this person"], ["student", "Full-time student in at least five months"], ["blind", "Legally blind"], ["disabled", "Permanently and totally disabled"]] },
];

export const GROUPS: Group[] = [
  { id: "you", title: "First, about you", why: "Your age and a few facts decide your deduction and which credits you can get.", rule: "standard-deduction", show: () => true, fields: (c) => person("you", c.year) },
  {
    id: "marital", title: "Were you married on December 31?", why: "That one day decides which filing statuses you can use. It changes your tax brackets and your deduction.", rule: "filing-status", show: () => true,
    fields: (c) => [
      { key: "marital", label: `On December 31, ${c.year} you were`, type: "choice", options: [["single", "Single"], ["married", "Married"], ["separated", "Divorced or legally separated"], ["widowed", "Widowed"]] },
      ...(c.a.marital === "widowed" ? [{ key: "widowedYear", label: "Year your spouse died", type: "number" } as Q] : []),
      ...(c.a.marital === "married" ? [{ key: "apart", label: "Is any of this true?", type: "checks", options: [["six", `You lived apart for all of July through December ${c.year}`], ["all", `You lived apart all of ${c.year}`], ["nojoint", "Filing one return together isn’t possible"], ["itemizes", "Your spouse is itemizing on a separate return"]] } as Q] : []),
    ],
  },
  { id: "spouse", title: "About your spouse", why: "A joint return covers both of you.", show: married, fields: (c) => [...person("spouse", c.year), ...(c.a.marital === "widowed" ? [{ key: "spouse.died", label: "Date they died", type: "date" } as Q] : [])] },
  {
    id: "deps", title: "Who counted on you?", why: "Children and relatives you support can lower your tax, or raise your refund, by hundreds or thousands each.", rule: "dependents", unlocks: "Child tax credit, earned income credit and head of household", show: () => true, fields: () => [],
    list: {
      key: "deps", one: "Person", add: "Add a person", none: "Nobody depended on me",
      fields: (c, id) => {
        const p = `dep.${id}.`, a = age(c.a[p + "born"], c.year), side = ["child", "stepchild", "foster", "grandchild", "sibling", "niece-nephew"].includes(c.a[p + "relation"] ?? "child");
        const simple = side && (a < 19 || (a < 24 && has(c.a, p + "facts", "student")) || has(c.a, p + "facts", "disabled")) && (c.a[p + "months"] === undefined || Number(c.a[p + "months"]) > 6);
        return [
          { key: p + "first", label: "First name", type: "text" }, { key: p + "last", label: "Last name", type: "text" },
          { key: p + "relation", label: "They are your", type: "choice", options: [["child", "Son or daughter"], ["stepchild", "Stepchild"], ["foster", "Foster child"], ["grandchild", "Grandchild"], ["sibling", "Brother or sister"], ["niece-nephew", "Niece or nephew"], ["parent", "Parent"], ["grandparent", "Grandparent"], ["aunt-uncle", "Aunt or uncle"], ["in-law", "In-law"], ["other", "Not related"]] },
          { key: p + "born", label: "Date of birth", type: "date" },
          { key: p + "months", label: `Months they lived with you in ${c.year}`, type: "number", help: "Count school, vacation and hospital time as living with you. A baby born this year who has lived with you since birth counts as 12." },
          { key: p + "ssnValid", label: "Do they have a Social Security number?", type: "yesno", help: "The full child tax credit needs a number that lets them work." },
          { key: p + "ssn", label: "Social Security number", type: "ssn", optional: true },
          { key: p + "facts", label: "Is any of this true?", type: "checks", options: [["student", "Full-time student in at least five months"], ["disabled", "Permanently and totally disabled"], ["self", "They paid for more than half of their own support"], ["joint", "They’re married and filing a joint return"], ["other", "Someone else is claiming them this year"], ["notus", "They’re not a U.S. citizen, national or resident"], ["abroad", "They lived with you outside the U.S. for most of the year"]] },
          ...(simple ? [] : ([{ key: p + "support", label: "Did you pay more than half of what they needed to live?", type: "yesno" }, { key: p + "income", label: `Their own taxable income in ${c.year}`, type: "money", help: "Most Social Security doesn’t count." }] as Q[])),
        ];
      },
    },
  },
  {
    id: "home", title: "Who paid for your home?", why: "Paying more than half can make you head of household. That means a bigger deduction and lower brackets.", rule: "filing-status", unlocks: "Head of household status",
    show: (c) => ids(c.a, "deps").length > 0 && (!!c.a.marital && !married(c) ? true : has(c.a, "apart", "six")),
    fields: (c) => [{ key: "paidHome", label: `Did you pay more than half the cost of keeping up your home in ${c.year}?`, type: "yesno", help: "Rent or mortgage, property tax, utilities, repairs and food eaten at home." }],
  },
  {
    id: "overtime", title: "Overtime and tips", why: "For 2025 through 2028, part of your overtime and most reported tips can come off your taxable income. The W-2 often doesn’t show this clearly, so people miss it.", rule: "overtime", unlocks: "The new overtime and tips deductions", show: (c) => used(c, "w2").length > 0,
    fields: (c) => {
      const out: Q[] = [{ key: "ot", label: "Were you paid extra for working over 40 hours in a week?", type: "yesno", help: "It has to be overtime federal law requires. Salaried workers who are exempt from overtime don’t count." }];
      if (yes(c.a, "ot"))
        for (const d of used(c, "w2")) {
          const tt = box12(d, ["TT"]), b14 = d.fields["box14.overtime"]?.value;
          out.push({ key: `w2.${d.id}.ot`, label: `Overtime at ${employer(d)}`, type: "money", start: tt ? (tt / 100).toFixed(2) : b14 ?? "", help: tt ? "This came from box 12, code TT." : "Look at your last pay stub of the year, box 14, or a letter from your employer. Enter 0 if none." });
          if (!tt) out.push({ key: `w2.${d.id}.otHow`, label: "What does that number cover?", type: "choice", options: [["half", "Only the extra half"], ["one5", "All my pay for overtime hours, at time and a half"], ["two", "All my pay for overtime hours, at double time"]], help: "Only the extra half counts. We work it out for you." });
        }
      out.push({ key: "tips", label: "Did you get tips?", type: "yesno", ...(used(c, "w2").some((d) => docMoney(d, "ssTips")) ? { start: "yes" } : {}) });
      if (yes(c.a, "tips")) {
        out.push({ key: "tipsListed", label: "Is it a job where people usually get tips?", type: "yesno", help: "The IRS keeps a list: servers, bartenders, hair stylists, drivers and many more. Automatic service charges don’t count." });
        for (const d of used(c, "w2")) out.push({ key: `w2.${d.id}.tips`, label: `Tips at ${employer(d)}`, type: "money", start: docMoney(d, "ssTips") ? (docMoney(d, "ssTips") / 100).toFixed(2) : "", help: "Only tips you reported to your employer." });
      }
      return out;
    },
  },
  {
    id: "paid", title: `What did you spend money on?`, why: "Tick everything that fits. We only ask more about the ones you pick.", unlocks: "Most deductions and credits start here", show: () => true,
    fields: (c) => [{ key: "paid", label: `In ${c.year}, did you pay for any of these?`, type: "checks", options: [
      ["care", "Child care or care for a disabled family member"], ["college", "College or job classes"], ["loan", "Student loan interest"], ["house", "Property tax or a mortgage"], ["charity", "Gifts to charity"], ["medical", "Medical and dental bills"],
      ["car", "A loan on a new car bought in 2025"], ["teacher", "School supplies, as a teacher or school worker"], ["hsa", "Money into an HSA"], ["ira", "Money into an IRA or Roth IRA"], ["energy", "Solar, insulation, windows, a heat pump or other home energy work"], ["ev", "An electric vehicle"], ["adoption", "Adopting a child"],
    ] }],
  },
  {
    id: "care", title: "Child and family care", why: "A credit covers 20% to 35% of care that let you work.", rule: "care-credit", unlocks: "Child and dependent care credit", show: (c) => paid(c, "care") || used(c, "childcare").length > 0,
    fields: (c) => [
      ...ids(c.a, "deps").map((d): Q => ({ key: `care.${d}`, label: `Paid for ${c.a[`dep.${d}.first`] || "this person"}’s care`, type: "money", help: "Only care for children under 13, or someone who can’t care for themselves. Enter 0 if none. Overnight camp and school tuition don’t count." })),
      ...(married(c) ? [{ key: "careSpouse", label: "Did one of you have no job but was a full-time student or disabled?", type: "choice", options: [["no", "No"], ["you", name(c, "you")], ["spouse", name(c, "spouse")]] } as Q] : []),
      ...(c.a.careSpouse && c.a.careSpouse !== "no" ? [{ key: "careMonths", label: "For how many months?", type: "number" } as Q] : []),
    ],
    list: { key: "providers", one: "Care provider", add: "Add a provider", fields: (_c, id) => [{ key: `prov.${id}.name`, label: "Name", type: "text" }, { key: `prov.${id}.address`, label: "Address", type: "text" }, { key: `prov.${id}.tin`, label: "Their tax number (EIN or SSN)", type: "text", optional: true, help: "Ask them for it. The form needs it." }, { key: `prov.${id}.paid`, label: "Total paid to them", type: "money" }] },
  },
  {
    id: "college", title: "College and classes", why: "Two credits can apply. One pays up to $2,500 a student and part of it can come back as a refund.", rule: "education", unlocks: "American opportunity and lifetime learning credits", show: (c) => paid(c, "college") || used(c, "1098-t").length > 0,
    fields: (c) => (age(c.a["you.born"], c.year) < 24 && ids(c.a, "students").some((s) => c.a[`st.${s}.who`] === "you") ? [{ key: "under24", label: "Did your own pay cover less than half of your support, and is a parent still living?", type: "yesno", help: "People under 24 in that spot can’t get the refundable part of the credit." }] : []),
    list: {
      key: "students", one: "Student", add: "Add a student",
      fields: (c, id) => {
        const p = `st.${id}.`;
        return [
          { key: p + "who", label: "Who is the student?", type: "choice", options: [["you", name(c, "you")], ...(married(c) ? ([["spouse", name(c, "spouse")]] as Array<[string, string]>) : []), ...ids(c.a, "deps").map((d): [string, string] => [d, c.a[`dep.${d}.first`] || "Dependent"])] },
          { key: p + "school", label: "School", type: "text" }, { key: p + "ein", label: "School’s EIN", type: "text", optional: true, help: "It’s on the 1098-T." },
          { key: p + "form", label: "Did the school send a 1098-T?", type: "yesno" },
          { key: p + "tuition", label: "Tuition and required fees paid", type: "money" }, { key: p + "books", label: "Books and supplies for the classes", type: "money", help: "Counts for the bigger credit even if you bought them somewhere else." },
          { key: p + "scholarships", label: "Scholarships and grants", type: "money" },
          { key: p + "half", label: "At least half-time for one term?", type: "yesno" }, { key: p + "degree", label: "Working toward a degree or certificate?", type: "yesno" },
          { key: p + "facts", label: "Is any of this true?", type: "checks", options: [["four", `They finished their first four years of college before ${c.year}`], ["used", "They already used the American opportunity credit for four years"], ["felony", "They have a felony drug conviction"]] },
        ];
      },
    },
  },
  { id: "loan", title: "Student loan interest", why: "Up to $2,500 comes off your income, even if you don’t itemize.", rule: "student-loan", unlocks: "Student loan interest deduction", show: (c) => paid(c, "loan") && !used(c, "1098-e").length, fields: () => [{ key: "studentLoan", label: "Interest you paid", type: "money", help: "Lenders send a 1098-E if you paid $600 or more. You can still count less. Check your loan account." }] },
  {
    id: "house", title: "Your home", why: "Property tax and mortgage interest count if you itemize. We compare both ways for you.", rule: "salt", unlocks: "Itemized deductions", show: (c) => paid(c, "house") || used(c, "1098").length > 0,
    fields: (c) => [
      { key: "realEstate", label: "Property tax you paid that isn’t on a form you added", type: "money", help: "Enter 0 if your 1098 or tax bill already covers it." },
      { key: "vehicleTax", label: "Yearly vehicle tax based on the car’s value", type: "money", optional: true },
      { key: "statePaid", label: `State or local income tax you sent in yourself during ${c.year}`, type: "money", optional: true, help: "For example, a balance due with last year’s state return. Not what came out of your pay." },
      ...used(c, "1098").filter((d) => docMoney(d, "balance") > 75000000).map((d): Q => ({ key: `m.${d.id}.old`, label: `Did you take out the ${employer(d)} loan before December 16, 2017?`, type: "yesno", help: "Older loans have a higher limit." })),
    ],
  },
  { id: "salestax", title: "Sales tax", why: "You can deduct sales tax instead of state income tax. That helps where there’s no state income tax.", rule: "salt", show: (c) => (paid(c, "house") || used(c, "1098").length > 0) && used(c, "w2").length > 0 && !used(c, "w2").some((d) => docMoney(d, "stateTax")), fields: () => [{ key: "salesTax", label: "Sales tax you paid", type: "money", help: "The IRS has a free Sales Tax Deduction Calculator at irs.gov. Enter 0 to skip." }] },
  { id: "charity", title: "Gifts to charity", why: "Counts if you itemize. Keep receipts. A gift of $250 or more needs a letter from the charity.", rule: "charity", show: (c) => paid(c, "charity"), fields: () => [{ key: "cash", label: "Money you gave that isn’t on a receipt you added", type: "money" }, { key: "goods", label: "Value of clothes and goods you gave", type: "money", help: "What a thrift store would sell them for." }] },
  { id: "medical", title: "Medical costs", why: "Only the part above 7.5% of your income counts, and only if you itemize.", rule: "medical", show: (c) => paid(c, "medical"), fields: () => [{ key: "medical", label: "What you paid out of pocket", type: "money", help: "Don’t count anything insurance, an HSA or an FSA paid. Don’t count premiums taken out of your pay before tax." }] },
  {
    id: "car", title: "New car loan", why: "For 2025 through 2028, interest on some new car loans can come off your income, even if you don’t itemize.", rule: "car-loan", unlocks: "Car loan interest deduction", show: (c) => paid(c, "car"), fields: () => [],
    list: { key: "cars", one: "Car", add: "Add a car", fields: (_c, id) => [{ key: `car.${id}.ok`, label: "Are all of these true? You bought it new after 2024, it’s for personal use, it was put together in the U.S., and the loan is on the car.", type: "yesno", help: "Leases and used cars don’t count. Your VIN starts with 1, 4, 5 or 7 if it was built in the U.S." }, { key: `car.${id}.vin`, label: "VIN", type: "text", help: "17 characters. It’s on your insurance card and registration." }, { key: `car.${id}.interest`, label: "Interest you paid in 2025", type: "money", help: "Your lender can give you this number." }] },
  },
  { id: "teacher", title: "Classroom costs", why: "Teachers and school workers can take off up to $300 each.", rule: "educator", unlocks: "Educator deduction", show: (c) => paid(c, "teacher"), fields: (c) => owners(c).map((o): Q => ({ key: `educator.${o}`, label: `${name(c, o)}: supplies you bought and weren’t paid back for`, type: "money", help: "You need at least 900 hours in a K–12 school. Enter 0 if this isn’t you." })) },
  {
    id: "hsa", title: "Health savings account", why: "Money you put in yourself comes off your income. Money your job put in has to be reported.", rule: "hsa", unlocks: "HSA deduction", show: (c) => paid(c, "hsa") || used(c, "1099-sa").length > 0 || used(c, "w2").some((d) => box12(d, ["W"])),
    fields: (c) => [
      ...(married(c) ? [{ key: "hsa.who", label: "Who has an HSA?", type: "checks", options: [["you", name(c, "you")], ["spouse", name(c, "spouse")]] } as Q] : [{ key: "hsa.who", label: "Is the HSA yours?", type: "checks", options: [["you", "Yes, it’s mine"]] } as Q]),
      ...hsaOwners(c).flatMap((o): Q[] => {
        const p = `hsa.${o}.`, who = hsaOwners(c).length > 1 ? `${name(c, o)}: ` : "", out = used(c, "1099-sa").filter((d) => d.owner === o).reduce((s, d) => s + docMoney(d, "withdrawn"), 0);
        return [
          { key: p + "coverage", label: who + "Your high-deductible health plan covered", type: "choice", options: [["self", "Just one person"], ["family", "A family"]] },
          { key: p + "months", label: who + "Months you had that plan", type: "number" },
          { key: p + "december", label: who + "Did you have it on December 1?", type: "yesno" },
          { key: p + "own", label: who + "Money you put in yourself, not through your paycheck", type: "money" },
          { key: p + "withdrawn", label: who + "Money you took out", type: "money", start: out ? (out / 100).toFixed(2) : "" },
          { key: p + "medical", label: who + "How much of that paid for medical costs?", type: "money" },
        ];
      }),
    ],
  },
  { id: "ira", title: "IRA contributions", why: "A traditional IRA can lower your tax. Either kind can earn you the saver’s credit.", rule: "ira", unlocks: "IRA deduction and saver’s credit", show: (c) => paid(c, "ira") || used(c, "5498").length > 0, fields: (c) => owners(c).flatMap((o): Q[] => [{ key: `ira.${o}.traditional`, label: `${name(c, o)}: into a traditional IRA for ${c.year}`, type: "money", start: start5498(c, o, "traditional"), help: "Only money that was already put in for 2025. The deadline was April 15, 2026." }, { key: `ira.${o}.roth`, label: `${name(c, o)}: into a Roth IRA for ${c.year}`, type: "money", start: start5498(c, o, "roth") }]) },
  {
    id: "saver", title: "Money out of retirement accounts", why: "It can shrink the saver’s credit, which pays up to half of what you put in.", rule: "saver", unlocks: "Saver’s credit",
    show: (c) => (used(c, "w2").some((d) => box12(d, ["D", "E", "F", "G", "S", "AA", "BB", "EE"])) || ids(c.a, "paid").includes("ira")) && used(c, "w2").reduce((s, d) => s + docMoney(d, "wages"), 0) < (married(c) ? 9000000 : ids(c.a, "deps").length ? 6800000 : 4600000),
    fields: () => [{ key: "saverWithdrawals", label: "Taken out of a 401(k), IRA or similar from 2023 until you file", type: "money", help: "Not counting rollovers. Enter 0 if none." }],
  },
  {
    id: "retire", title: "Your retirement money", why: "Rollovers and gifts to charity from an IRA usually aren’t taxed.", rule: "retirement-income", show: (c) => used(c, "1099-r").length > 0,
    fields: (c) => used(c, "1099-r").flatMap((d): Q[] => {
      const p = `r.${d.id}.`, code = d.fields.codes?.value ?? "", ira = d.fields.ira?.value === "yes";
      return [
        ...(/[GH]/.test(code) ? [] : [{ key: p + "rollover", label: `${employer(d)}: moved into another retirement account within 60 days`, type: "money" } as Q]),
        ...(ira && age(c.a[d.owner + ".born"], c.year) >= 70 ? [{ key: p + "charity", label: `${employer(d)}: sent straight to a charity`, type: "money", help: "You have to be 70½ or older on the day it’s sent." } as Q] : []),
        ...(/1/.test(code) ? [{ key: p + "exception", label: `${employer(d)}: used for something the 10% early tax skips`, type: "money", help: "For example a disability, large medical bills, or college or a first home (IRAs only). Enter 0 if none." } as Q] : []),
        ...(ira && !/[GH]/.test(code) ? [{ key: p + "basis", label: `${employer(d)}: did you ever put money in this IRA that you didn’t deduct?`, type: "yesno" } as Q] : []),
      ];
    }),
  },
  {
    id: "last", title: "Last year’s return", why: "A state refund is only taxed if you itemized last year. Losses you couldn’t use can count now.", rule: "state-refund",
    show: (c) => used(c, "1099-g").some((d) => docMoney(d, "stateRefund")) || used(c, "1099-b").length > 0,
    fields: (c) => {
      const p = used(c, "prior-1040")[0], v = (k: string) => (p && docMoney(p, k) ? (docMoney(p, k) / 100).toFixed(2) : "");
      return [
        ...(used(c, "1099-g").some((d) => docMoney(d, "stateRefund")) ? ([{ key: "prior.itemized", label: `Did you itemize on your ${c.year - 1} return?`, type: "yesno", help: "Look for a Schedule A." }, ...(yes(c.a, "prior.itemized") ? ([{ key: "prior.status", label: `Your ${c.year - 1} filing status`, type: "choice", options: [["single", "Single"], ["mfj", "Married filing jointly"], ["mfs", "Married filing separately"], ["hoh", "Head of household"], ["qss", "Surviving spouse"]] }, { key: "prior.total", label: "Total itemized deductions (Schedule A, line 17)", type: "money", start: v("deduction") }, { key: "prior.before", label: "State and local taxes before the cap (line 5d)", type: "money", start: v("saltBefore") }, { key: "prior.allowed", label: "State and local taxes allowed (line 5e)", type: "money", start: v("salt") }, { key: "prior.sales", label: "Did you deduct sales tax instead of income tax?", type: "yesno" }] as Q[]) : [])] as Q[]) : []),
        ...(used(c, "1099-b").length ? ([{ key: "prior.short", label: "Short-term losses left over from last year", type: "money", start: v("shortLoss") }, { key: "prior.long", label: "Long-term losses left over from last year", type: "money", start: v("longLoss"), help: `From the carryover worksheet with your ${c.year - 1} return. Enter 0 if none.` }] as Q[]) : []),
      ];
    },
  },
  { id: "payments", title: "Payments to the IRS", why: "Anything you already sent counts toward your bill or your refund.", show: () => true, fields: (c) => [{ key: "sent", label: `Did you send the IRS money for ${c.year} besides what came out of your pay?`, type: "yesno" }, ...(yes(c.a, "sent") ? ([{ key: "estimated", label: "Estimated payments, plus any 2024 refund you applied to 2025", type: "money", help: "Don’t repeat a payment receipt you already added." }, { key: "extension", label: "Paid with an extension", type: "money" }] as Q[]) : [])] },
  {
    id: "other", title: "Anything else going on?", why: "These change a return. Some need forms this app doesn’t do yet, and we’d rather tell you now.", show: () => true,
    fields: (c) => [{ key: "other", label: `In ${c.year}, did any of this happen?`, type: "checks", options: [["income", "Gambling wins, jury pay, prizes or other income with no form here"], ["self", "Self-employed, freelance or gig work"], ["rental", "Rent from property"], ["market", "Health insurance from HealthCare.gov or a state marketplace"], ["k1", "Income from a partnership, S corporation, trust or estate"], ["home", "Sold a home"], ["crypto", "Sold, traded or were paid in crypto or other digital assets"], ["fbar", "Had a bank or investment account outside the U.S."], ["abroad", "Earned money outside the U.S."], ["alimony", "Paid or got alimony from a divorce before 2019"], ["debt", "Had a debt forgiven"]] }],
  },
  { id: "income", title: "Other income", why: "It has to be reported even when no form shows up.", show: (c) => has(c.a, "other", "income"), fields: (c) => (ids(c.a, "others").some((i) => c.a[`oth.${i}.kind`] === "gambling") ? [{ key: "gamblingLosses", label: "Gambling losses you can prove", type: "money", help: "Only count if you itemize, and only up to your wins." }] : []), list: { key: "others", one: "Income", add: "Add income", fields: (c, id) => [{ key: `oth.${id}.kind`, label: "Kind", type: "choice", options: [["gambling", "Gambling"], ["jury", "Jury duty"], ["prize", "Prize or award"], ["alaska", "Alaska Permanent Fund"], ["other", "Something else"]] }, ...(c.a[`oth.${id}.kind`] === "other" ? [{ key: `oth.${id}.what`, label: "What was it?", type: "text" } as Q] : []), { key: `oth.${id}.amount`, label: "Amount", type: "money" }, { key: `oth.${id}.fedTax`, label: "Federal tax taken out", type: "money", optional: true }] } },
  {
    id: "address", title: "Where you live", why: "It goes at the top of the form.", show: () => true,
    fields: (c) => [{ key: "address.street", label: "Street address", type: "text" }, { key: "address.apt", label: "Apartment", type: "text", optional: true }, { key: "address.city", label: "City", type: "text" }, { key: "address.state", label: "State", type: "choice", options: STATES }, { key: "address.zip", label: "ZIP code", type: "text" }, { key: "usHome", label: `Did you live in the U.S. for more than half of ${c.year}?`, type: "yesno" }],
  },
  { id: "filed", title: "Have you filed for 2025 already?", why: "The 2025 deadline was April 15, 2026, or October 15 with an extension. It changes what you do with this return.", show: () => true, fields: () => [{ key: "filed", label: "Did you already send in a 2025 federal return?", type: "yesno" }] },
];

function start5498(c: Ctx, o: Owner, k: string) {
  const v = used(c, "5498").filter((d) => d.owner === o).reduce((s, d) => s + docMoney(d, k), 0);
  return v ? (v / 100).toFixed(2) : "";
}

export function openFields(g: Group, c: Ctx): Q[] {
  return [...g.fields(c), ...(g.list ? ids(c.a, g.list.key).flatMap((id) => g.list!.fields(c, id)) : [])];
}
/** Problems with one answer, in words a person can act on. */
export function invalid(q: Q, v: string | undefined): string | null {
  if (v === undefined || v === "") return q.optional ? null : "Needs an answer";
  if (q.type === "money") { const m = parseMoney(v); if (m === null) return "Enter a dollar amount"; if (m < 0) return "Enter it without a minus sign"; }
  if (q.type === "date" && (!/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(Date.parse(v)) || v < "1900" || v > "2026-12-31")) return "Check the date";
  if (q.type === "number" && !/^\d{1,4}$/.test(v)) return "Enter a whole number";
  if (q.type === "number" && /months/i.test(q.key) && Number(v) > 12) return "Can’t be more than 12";
  if (q.type === "ssn" && !/^\d{9}$/.test(v)) return "Needs 9 digits";
  if (q.key.endsWith(".vin") && !/^[A-HJ-NPR-Z0-9]{17}$/i.test(v)) return "A VIN has 17 letters and numbers, with no I, O or Q";
  if (q.key === "address.zip" && !/^\d{5}(-\d{4})?$/.test(v)) return "Enter a 5-digit ZIP";
  return null;
}
export function done(g: Group, c: Ctx): boolean {
  if (g.list && !c.a[g.list.key]) return false;
  return openFields(g, c).every((q) => (q.optional ? true : invalid(q, c.a[q.key]) === null));
}
export const visible = (c: Ctx) => GROUPS.filter((g) => g.show(c));
export const nextGroup = (c: Ctx) => visible(c).find((g) => !done(g, c));
