import { KINDS, SURE, type TaxDoc } from "@/docs/types";
import { classify, statusesFor, type Marital } from "@/tax/people";
import { blankInput, blankW2, type Dependent, type Owner, type Person, type Relation, type TaxInput } from "@/tax/input";
import { mul, type Cents } from "@/tax/money";
import { rulesFor, type FilingStatus } from "@/tax/rules";
import { box12, docMoney, done, has, hsaOwners, ids, invalid, married, money, openFields, used, visible, yes, type Answers, type Ctx, type Group } from "./groups";

const OUTSIDE: Record<string, string> = {
  self: KINDS["1099-nec"].outside!, rental: "Rental income needs Schedule E. This app doesn’t prepare it yet.", market: KINDS["1095-a"].outside!, k1: KINDS["k-1"].outside!,
  home: "Selling a home has its own rules. Many people owe nothing, but this app can’t work it out yet.", crypto: "Crypto sales go on Form 8949. Add a 1099-B or 1099-DA. If you were paid in crypto or have no form, have a professional help.",
  abroad: "Income earned outside the U.S. can need Form 2555 or Form 1116. This app doesn’t prepare them.", alimony: "Alimony from an older divorce changes your income. This app doesn’t handle it yet.", debt: "Forgiven debt can be taxable. Form 982 has the exceptions. This app doesn’t prepare it.",
};

/** Turns confirmed papers and answers into the engine's input. Unconfirmed papers are left out on purpose. */
export function assemble(c: Ctx): { input: TaxInput; statuses: FilingStatus[] } {
  const { a } = c, i = blankInput(c.year), r = rulesFor(c.year), sum = (ds: TaxDoc[], k: string) => ds.reduce((s, d) => s + docMoney(d, k), 0);
  const person = (o: Owner): Person => ({ first: a[o + ".first"] ?? "", last: a[o + ".last"] ?? "", born: a[o + ".born"] ?? "", validSsn: yes(a, o + ".ssnValid"), ssn: a[o + ".ssn"] || undefined, occupation: a[o + ".occupation"], blind: has(a, o + ".facts", "blind"), student: has(a, o + ".facts", "student"), disabled: has(a, o + ".facts", "disabled"), died: a[o + ".died"] || undefined });
  const wed = married(c), owner = (d: TaxDoc): Owner => (wed ? d.owner : "you");
  i.you = person("you");
  if (wed) i.spouse = person("spouse");
  i.claimable = { you: has(a, "you.facts", "claimable"), spouse: wed && has(a, "spouse.facts", "claimable") };
  i.address = { street: a["address.street"] ?? "", apt: a["address.apt"] ?? "", city: a["address.city"] ?? "", state: a["address.state"] ?? "", zip: a["address.zip"] ?? "" };
  i.usHomeOverHalf = a.usHome !== "no";
  i.digitalAssets = has(a, "other", "crypto");
  i.foreignAccount = has(a, "other", "fbar");
  i.livedApartAllYear = has(a, "apart", "all"); i.livedApartSixMonths = has(a, "apart", "six") || has(a, "apart", "all"); i.spouseItemizes = has(a, "apart", "itemizes");

  i.dependents = ids(a, "deps").map((id): Dependent => {
    const p = `dep.${id}.`, f = (k: string) => has(a, p + "facts", k);
    return { id, first: a[p + "first"] ?? "", last: a[p + "last"] ?? "", ssn: a[p + "ssn"] || undefined, born: a[p + "born"] ?? "", relation: (a[p + "relation"] ?? "other") as Relation, validSsn: yes(a, p + "ssnValid"), citizenOrResident: !f("notus"), months: Number(a[p + "months"] ?? 0), livedInUs: !f("abroad"), student: f("student"), disabled: f("disabled"), selfSupporting: f("self"), youSupport: a[p + "support"] === undefined ? !f("self") : yes(a, p + "support"), income: money(a, p + "income"), filesJointly: f("joint"), claimedByOther: f("other"), careCost: money(a, `care.${id}`) || undefined };
  }).filter((d) => d.born);

  for (const d of used(c, "w2")) {
    const m = (k: string) => docMoney(d, k), total = money(a, `w2.${d.id}.ot`), how = a[`w2.${d.id}.otHow`];
    // Only the premium counts: a third of time-and-a-half pay. For double time, the law's required half is a quarter of the pay.
    const overtime = !yes(a, "ot") ? 0 : box12(d, ["TT"]) || how === "half" ? total : how === "one5" ? mul(total, 1, 3) : how === "two" ? mul(total, 1, 4) : 0;
    i.w2.push({ ...blankW2(d.id, owner(d)), employer: d.fields.employer?.value ?? "Employer", ein: d.fields.ein?.value, wages: m("wages"), fedTax: m("fedTax"), ssWages: m("ssWages"), ssTax: m("ssTax"), medWages: m("medWages"), medTax: m("medTax"), ssTips: m("ssTips"), allocatedTips: m("allocatedTips"), careBenefits: m("careBenefits"), nonqualified: m("nonqualified"), stateTax: m("stateTax"), localTax: m("localTax"),
      box12: (["a", "b", "c", "d"] as const).flatMap((l) => (d.fields[`12${l}.code`]?.value ? [{ code: d.fields[`12${l}.code`].value.toUpperCase(), amount: m(`12${l}.amount`) }] : [])),
      statutory: d.fields.statutory?.value === "yes", retirementPlan: d.fields.retirementPlan?.value === "yes" || box12(d, ["D", "E", "F", "G", "S", "AA", "BB", "EE"]) > 0, overtime, tips: yes(a, "tips") && yes(a, "tipsListed") ? money(a, `w2.${d.id}.tips`) : 0 });
  }
  const payer = (d: TaxDoc) => d.fields.payer?.value || KINDS[d.kind].name;
  i.int = used(c, "1099-int").map((d) => { const m = (k: string) => docMoney(d, k); return { id: d.id, owner: owner(d), payer: payer(d), interest: m("interest"), bondInterest: m("bondInterest"), penalty: m("penalty"), fedTax: m("fedTax"), foreignTax: m("foreignTax"), taxExempt: m("taxExempt"), privateActivity: m("privateActivity"), premium: m("premium"), stateTax: m("stateTax") }; });
  i.div = used(c, "1099-div").map((d) => { const m = (k: string) => docMoney(d, k); return { id: d.id, owner: owner(d), payer: payer(d), ordinary: m("ordinary"), qualified: m("qualified"), gains: m("gains"), sec1250: m("sec1250"), collectibles: m("collectibles"), sec1202: m("sec1202"), fedTax: m("fedTax"), reit: m("reit"), foreignTax: m("foreignTax"), exempt: m("exempt"), privateActivity: m("privateActivity"), nondividend: m("nondividend"), stateTax: m("stateTax") }; });
  for (const d of used(c, "1099-b")) {
    for (const [k, long, basisReported] of [["sc", false, true], ["sn", false, false], ["lc", true, true], ["ln", true, false]] as const) {
      const m = (x: string) => docMoney(d, `${k}.${x}`);
      if (!m("proceeds") && !m("cost")) continue;
      const adjust = m("wash");
      // Totals go in as one line with the broker's statement attached (code M).
      i.sales.push({ id: `${d.id}.${k}`, owner: owner(d), docId: d.id, what: `${payer(d)} totals, see statement`, acquired: "Various", sold: "Various", long, basisReported, onForm: true, digital: false, proceeds: m("proceeds"), cost: m("cost"), adjust, code: adjust ? "MW" : "M" });
    }
    if (docMoney(d, "fedTax")) i.other.push({ id: d.id, owner: owner(d), kind: "other", what: `${payer(d)} withholding`, amount: 0, fedTax: docMoney(d, "fedTax") });
  }
  i.r = used(c, "1099-r").map((d) => { const p = `r.${d.id}.`; if (yes(a, p + "basis")) i.outside.push("An IRA with money you didn’t deduct needs Form 8606. This app doesn’t prepare it, and without it you’d pay tax twice."); return { id: d.id, owner: owner(d), payer: payer(d), gross: docMoney(d, "gross"), taxable: docMoney(d, "taxable"), notDetermined: d.fields.notDetermined?.value === "yes", fedTax: docMoney(d, "fedTax"), codes: (d.fields.codes?.value ?? "").toUpperCase(), ira: d.fields.ira?.value === "yes", rollover: money(a, p + "rollover"), charity: money(a, p + "charity"), exception: money(a, p + "exception"), stateTax: docMoney(d, "stateTax") }; });
  i.ssa = used(c, "ssa-1099").map((d) => ({ id: d.id, owner: owner(d), benefits: docMoney(d, "benefits"), fedTax: docMoney(d, "fedTax") }));
  i.g = used(c, "1099-g").map((d) => ({ id: d.id, owner: owner(d), payer: payer(d), unemployment: docMoney(d, "unemployment"), stateRefund: docMoney(d, "stateRefund"), fedTax: docMoney(d, "fedTax"), stateTax: docMoney(d, "stateTax") }));
  for (const d of used(c, "w-2g")) i.other.push({ id: d.id, owner: owner(d), kind: "gambling", what: "Gambling", amount: docMoney(d, "winnings"), fedTax: docMoney(d, "fedTax") });
  for (const d of used(c, "1099-misc")) {
    if (docMoney(d, "rents") || docMoney(d, "royalties")) i.outside.push(`The 1099-MISC from ${payer(d)} shows rents or royalties. That needs Schedule E.`);
    if (docMoney(d, "other") || docMoney(d, "fedTax")) i.other.push({ id: d.id, owner: owner(d), kind: "other", what: payer(d), amount: docMoney(d, "other"), fedTax: docMoney(d, "fedTax") });
  }
  if (has(a, "other", "income")) for (const id of ids(a, "others")) { const kind = (a[`oth.${id}.kind`] ?? "other") as TaxInput["other"][number]["kind"]; i.other.push({ id, owner: "you", kind, what: a[`oth.${id}.what`] || kind, amount: money(a, `oth.${id}.amount`), fedTax: money(a, `oth.${id}.fedTax`) }); }

  i.estimated = sum(used(c, "estimated"), "paid") + (yes(a, "sent") ? money(a, "estimated") : 0);
  i.extensionPaid = yes(a, "sent") ? money(a, "extension") : 0;
  // Hidden questions don't count, even if they were answered before.
  const shown = new Set(visible(c).flatMap((g) => openFields(g, c).map((q) => q.key))), m = (k: string): Cents => (shown.has(k) ? money(a, k) : 0);
  for (const o of ["you", "spouse"] as const) {
    i.educator[o] = m(`educator.${o}`);
    i.ira[o] = { traditional: m(`ira.${o}.traditional`), roth: m(`ira.${o}.roth`) };
  }
  for (const o of hsaOwners(c)) {
    const p = `hsa.${o}.`, born = a[o + ".born"] ?? "";
    if (a[p + "coverage"]) i.hsa[o] = { coverage: a[p + "coverage"] as "self" | "family", months: Number(a[p + "months"] ?? 0), eligibleInDecember: yes(a, p + "december"), own: m(p + "own"), withdrawn: m(p + "withdrawn"), medical: m(p + "medical"), exempt: has(a, o + ".facts", "disabled") || (!!born && c.year - Number(born.slice(0, 4)) > 65) };
  }
  i.studentLoan = sum(used(c, "1098-e"), "interest") + m("studentLoan");
  i.itemized = {
    medical: m("medical"), otherStateIncomeTax: m("statePaid"), salesTax: m("salesTax"), realEstate: sum(used(c, "1098"), "propertyTax") + sum(used(c, "property-tax"), "realEstate") + m("realEstate"), vehicleTax: sum(used(c, "property-tax"), "vehicle") + m("vehicleTax"),
    mortgages: used(c, "1098").map((d) => ({ id: d.id, lender: payer(d), interest: docMoney(d, "interest"), points: docMoney(d, "points"), balance: docMoney(d, "balance"), before2017: yes(a, `m.${d.id}.old`), on1098: true })),
    cash: sum(used(c, "charity"), "cash") + m("cash"), goods: sum(used(c, "charity"), "goods") + m("goods"), gamblingLosses: m("gamblingLosses"),
  };
  if (shown.size && has(a, "paid", "car")) i.carLoans = ids(a, "cars").filter((id) => yes(a, `car.${id}.ok`)).map((id) => ({ vin: a[`car.${id}.vin`] ?? "", interest: money(a, `car.${id}.interest`) }));
  const show = (id: string) => visible(c).some((g) => g.id === id);
  if (show("care")) {
    i.careProviders = ids(a, "providers").map((id) => ({ name: a[`prov.${id}.name`] ?? "", address: a[`prov.${id}.address`] ?? "", tin: a[`prov.${id}.tin`] ?? "", paid: money(a, `prov.${id}.paid`) }));
    if (a.careSpouse === "you" || a.careSpouse === "spouse") i.deemedMonths[a.careSpouse] = Math.min(12, Number(a.careMonths ?? 0));
  } else i.dependents.forEach((d) => (d.careCost = undefined));
  if (show("college")) {
    i.students = ids(a, "students").filter((id) => a[`st.${id}.who`]).map((id) => { const p = `st.${id}.`; return { id, who: a[p + "who"], school: a[p + "school"] ?? "", schoolEin: a[p + "ein"], got1098T: yes(a, p + "form"), tuition: money(a, p + "tuition"), books: money(a, p + "books"), scholarships: money(a, p + "scholarships"), halfTime: yes(a, p + "half"), degree: yes(a, p + "degree"), finishedFour: has(a, p + "facts", "four"), usedFour: has(a, p + "facts", "used"), felony: has(a, p + "facts", "felony") }; });
    i.under24Rule = yes(a, "under24");
  }
  i.saverWithdrawals = m("saverWithdrawals");
  i.prior = { itemized: yes(a, "prior.itemized"), itemizedTotal: m("prior.total"), saltBeforeCap: m("prior.before"), saltAllowed: m("prior.allowed"), usedSalesTax: yes(a, "prior.sales"), boxes65Blind: 0, status: (a["prior.status"] ?? "single") as FilingStatus, shortLoss: m("prior.short"), longLoss: m("prior.long") };

  for (const [k, text] of Object.entries(OUTSIDE)) if (has(a, "other", k) && !(k === "crypto" && used(c, "1099-b").length)) i.outside.push(text);
  for (const d of used(c)) if (KINDS[d.kind].outside) i.outside.push(KINDS[d.kind].outside!);
  i.outside = [...new Set(i.outside)];

  const people = i.dependents.map((d) => ({ d, x: classify(d, r, i.you.born) }));
  let statuses = statusesFor({ marital: (a.marital ?? "single") as Marital, apartSixMonths: i.livedApartSixMonths, paidHome: yes(a, "paidHome"), widowedYear: Number(a.widowedYear) || undefined, hasHohPerson: people.some((p) => p.x.hoh), hasChildAtHome: people.some((p) => p.x.kind === "child" && ["child", "stepchild"].includes(p.d.relation) && p.d.months >= 12) }, c.year);
  if (has(a, "apart", "nojoint")) statuses = statuses.filter((s) => s !== "mfj");
  i.status = statuses[0];
  return { input: i, statuses };
}

export type Stage = "incomplete" | "needs-info" | "calculating" | "needs-review" | "ready" | "finalized";
export const STAGE: Record<Stage, string> = { incomplete: "Incomplete", "needs-info": "Needs information", calculating: "Calculating", "needs-review": "Needs review", ready: "Ready for you to review", finalized: "Finalized by you" };

export interface Todo { id: string; title: string; detail: string; href: string }

/** What's left, in the order that makes sense. The first one is the one obvious next step. */
export function todos(c: Ctx): Todo[] {
  const out: Todo[] = [];
  const open = c.docs.filter((d) => d.status === "check");
  if (!c.docs.some((d) => d.status !== "set-aside")) out.push({ id: "add", title: "Add your W-2", detail: "Take a photo or choose the PDF. It takes about a minute.", href: "/app/documents" });
  for (const d of open) out.push({ id: "doc-" + d.id, title: `Check your ${KINDS[d.kind].name}`, detail: checkReason(d), href: `/app/documents/check?id=${d.id}` });
  if (married(c)) for (const d of used(c)) if (!d.ownerKnown && OWNED.has(d.kind)) out.push({ id: "who-" + d.id, title: `Whose ${KINDS[d.kind].name} is this?`, detail: `${d.fields.employer?.value || d.fields.payer?.value || d.fileName}. It matters for a joint return.`, href: `/app/documents/check?id=${d.id}` });
  for (const g of visible(c)) if (!done(g, c)) out.push({ id: "q-" + g.id, title: g.title, detail: g.why, href: `/app/questions?g=${g.id}` });
  return out;
}
export const OWNED = new Set<TaxDoc["kind"]>(["w2", "1099-int", "1099-div", "1099-b", "1099-r", "ssa-1099", "1099-g", "1099-misc", "w-2g", "1099-sa", "5498"]);
export const unsure = (d: TaxDoc) => Object.values(d.fields).filter((f) => f.by === "read" && f.confidence < SURE).length;
const checkReason = (d: TaxDoc) => { const n = unsure(d); return d.kind === "unknown" ? "Tell us what this paper is." : n ? `${n} ${n === 1 ? "number needs" : "numbers need"} a closer look.` : "Everything read clearly. Look it over and confirm."; };

/** Papers the answers say should exist but aren't here yet. */
export function missingDocs(c: Ctx): Array<{ kind: string; why: string }> {
  const { a } = c, out: Array<{ kind: string; why: string }> = [], no = (k: TaxDoc["kind"]) => !c.docs.some((d) => d.kind === k && d.status !== "set-aside");
  if (no("w2")) out.push({ kind: "W-2", why: "One from each job you had." });
  if (has(a, "paid", "house") && no("1098")) out.push({ kind: "1098", why: "If you have a mortgage, your lender sends this." });
  if (has(a, "paid", "college") && no("1098-t")) out.push({ kind: "1098-T", why: "From the school’s website or student account." });
  if (has(a, "paid", "loan") && no("1098-e")) out.push({ kind: "1098-E", why: "From your student loan account, if you paid $600 or more." });
  if (has(a, "paid", "care") && no("childcare")) out.push({ kind: "Child care receipt", why: "Shows what you paid and the provider’s tax number." });
  if (has(a, "other", "crypto") && no("1099-b")) out.push({ kind: "1099-B or 1099-DA", why: "From your exchange or broker." });
  if (hsaOwners(c).some((o) => money(a, `hsa.${o}.withdrawn`)) && no("1099-sa")) out.push({ kind: "1099-SA", why: "Shows money taken out of your HSA." });
  return out;
}
/** Answers copied from a paper when it's confirmed, so nobody types the same thing twice. */
export function seed(d: TaxDoc, a: Answers): Answers {
  if (d.kind === "1098-t" && !ids(a, "students").includes(d.id)) {
    const p = `st.${d.id}.`;
    return { students: [...ids(a, "students"), d.id].join(","), [p + "school"]: d.fields.payer?.value ?? "", [p + "ein"]: d.fields.ein?.value ?? "", [p + "form"]: "yes", [p + "tuition"]: d.fields.tuition?.value ?? "0", [p + "scholarships"]: d.fields.scholarships?.value ?? "0" };
  }
  if (d.kind === "childcare" && !ids(a, "providers").includes(d.id)) return { providers: [...ids(a, "providers"), d.id].join(","), [`prov.${d.id}.name`]: d.fields.payer?.value ?? "", [`prov.${d.id}.tin`]: d.fields.tin?.value ?? "", [`prov.${d.id}.paid`]: d.fields.paid?.value ?? "" };
  return {};
}
export { invalid, type Group };

/** Where the return stands. "Ready" still means the person has to read it: nothing here is a filed return. */
export function stageOf(c: Ctx, flags: Array<{ level: string }>, finalizedAt?: string): Stage {
  const left = todos(c);
  if (!used(c).length) return "incomplete";
  if (left.length) return "needs-info";
  if (flags.some((f) => f.level === "block")) return "needs-review";
  return finalizedAt ? "finalized" : "ready";
}
