import type { Dependent, Relation, TaxInput } from "./input";
import type { FilingStatus, RulePack } from "./rules";

export const ageAtYearEnd = (born: string, year: number): number => (born ? year - Number(born.slice(0, 4)) : NaN);

const CHILD_SIDE: Relation[] = ["child", "stepchild", "foster", "grandchild", "sibling", "niece-nephew"];
const RELATIVES: Relation[] = [...CHILD_SIDE, "parent", "grandparent", "aunt-uncle", "in-law"];

export interface DependentResult {
  kind: "child" | "relative" | "no";
  childCredit: boolean;
  otherCredit: boolean;
  eic: boolean;
  care: boolean;
  /** Can make an unmarried filer head of household. */
  hoh: boolean;
  why: string;
}

/** Publication 501's tests, in order. */
export function classify(d: Dependent, r: RulePack, filerBorn: string): DependentResult {
  const age = ageAtYearEnd(d.born, r.taxYear);
  const no = (why: string): DependentResult => ({ kind: "no", childCredit: false, otherCredit: false, eic: false, care: false, hoh: false, why });
  const childAge = d.disabled || ((age < 19 || (age < 24 && d.student)) && d.born > filerBorn);
  const livesHere = d.months > 6;
  const isChildSide = CHILD_SIDE.includes(d.relation);
  const childTests = isChildSide && childAge && livesHere;
  // The earned income credit uses the relationship, age and home tests, plus a valid Social Security number, not the support test.
  const eic = childTests && d.livedInUs && d.validSsn && !d.filesJointly && !d.claimedByOther;
  if (d.claimedByOther) return no("Someone else is claiming them.");
  if (!d.citizenOrResident) return no("Dependents must be U.S. citizens, nationals or residents (or live in Canada or Mexico, which this app doesn’t handle).");
  if (d.filesJointly) return no("They file a joint return with a spouse.");
  if (childTests && !d.selfSupporting) {
    const ctc = age < 17 && d.validSsn;
    return { kind: "child", childCredit: ctc, otherCredit: !ctc, eic, care: age < 13 || ageTurned13(d, r.taxYear) || d.disabled, hoh: true, why: ctc ? "Under 17 and lives with you." : "Your qualifying child, but not eligible for the full child credit." };
  }
  const related = RELATIVES.includes(d.relation);
  if (!related && d.months < 12) return { ...no("Someone who isn’t a relative has to live with you all year."), eic };
  if (!d.youSupport) return { ...no("You have to pay more than half of their support."), eic };
  if (d.income >= r.dependentIncome) return { ...no("Their own income is over the limit."), eic };
  return { kind: "relative", childCredit: false, otherCredit: true, eic, care: d.disabled && livesHere, hoh: d.relation === "parent" || (related && livesHere), why: "You support them and they meet the relative tests." };
}
const ageTurned13 = (d: Dependent, year: number) => year - Number(d.born.slice(0, 4)) === 13;

export type Marital = "single" | "married" | "separated" | "widowed";
export interface StatusFacts {
  marital: Marital;
  /** Lived apart from your spouse for the last six months of the year. */
  apartSixMonths: boolean;
  /** Paid more than half the cost of keeping up your home. */
  paidHome: boolean;
  /** Year your spouse died. */
  widowedYear?: number;
  hasHohPerson: boolean;
  hasChildAtHome: boolean;
}

/** Every status the facts allow, best-known order. The optimizer compares the ones that are a real choice. */
export function statusesFor(f: StatusFacts, year: number): FilingStatus[] {
  if (f.marital === "married" || (f.marital === "widowed" && f.widowedYear === year)) {
    const out: FilingStatus[] = ["mfj", "mfs"];
    if (f.marital === "married" && f.apartSixMonths && f.paidHome && f.hasChildAtHome) out.push("hoh");
    return out;
  }
  if (f.marital === "widowed" && f.widowedYear && year - f.widowedYear <= 2 && f.hasChildAtHome && f.paidHome) return ["qss"];
  if (f.paidHome && f.hasHohPerson) return ["hoh"];
  return ["single"];
}

export const bothSsn = (i: TaxInput) => i.you.validSsn && (i.status !== "mfj" || !!i.spouse?.validSsn);
