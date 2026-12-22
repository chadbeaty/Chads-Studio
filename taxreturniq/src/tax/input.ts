import type { Cents } from "./money";
import type { FilingStatus } from "./rules";

/** Everything the engine needs, already confirmed by the taxpayer. The engine never guesses a missing fact. */
export type Owner = "you" | "spouse";

export interface Person {
  first: string;
  last: string;
  ssn?: string;
  /** YYYY-MM-DD */
  born: string;
  /** Has a Social Security number valid for work. */
  validSsn: boolean;
  blind?: boolean;
  occupation?: string;
  /** Full-time student during any part of five months. */
  student?: boolean;
  disabled?: boolean;
  /** YYYY-MM-DD, if the person died during the tax year. */
  died?: string;
}

export type Relation =
  | "child" | "stepchild" | "foster" | "grandchild" | "sibling" | "niece-nephew"
  | "parent" | "grandparent" | "aunt-uncle" | "in-law" | "other";

export interface Dependent {
  id: string;
  first: string;
  last: string;
  ssn?: string;
  born: string;
  relation: Relation;
  validSsn: boolean;
  citizenOrResident: boolean;
  /** Months living in your home, counting school and temporary time away. Born or died this year counts as 12. */
  months: number;
  livedInUs: boolean;
  student: boolean;
  disabled: boolean;
  /** Paid for more than half of their own support. */
  selfSupporting: boolean;
  /** You paid more than half of their support. */
  youSupport: boolean;
  income: Cents;
  filesJointly: boolean;
  /** Someone else is claiming them, for example under a custody agreement. */
  claimedByOther: boolean;
  /** Care you paid for so you could work. */
  careCost?: Cents;
}

export interface W2 {
  id: string;
  owner: Owner;
  employer: string;
  ein?: string;
  wages: Cents;
  fedTax: Cents;
  ssWages: Cents;
  ssTax: Cents;
  medWages: Cents;
  medTax: Cents;
  ssTips: Cents;
  allocatedTips: Cents;
  careBenefits: Cents;
  nonqualified: Cents;
  box12: Array<{ code: string; amount: Cents }>;
  statutory: boolean;
  retirementPlan: boolean;
  stateTax: Cents;
  localTax: Cents;
  /** The overtime premium that qualifies, worked out from box 14 or pay stubs. */
  overtime: Cents;
  /** Tips from a job on the IRS tipped list. */
  tips: Cents;
}

export interface Int1099 { id: string; owner: Owner; payer: string; interest: Cents; bondInterest: Cents; penalty: Cents; fedTax: Cents; foreignTax: Cents; taxExempt: Cents; privateActivity: Cents; premium: Cents; stateTax: Cents }
export interface Div1099 { id: string; owner: Owner; payer: string; ordinary: Cents; qualified: Cents; gains: Cents; sec1250: Cents; collectibles: Cents; sec1202: Cents; fedTax: Cents; reit: Cents; foreignTax: Cents; exempt: Cents; privateActivity: Cents; nondividend: Cents; stateTax: Cents }
export interface Sale {
  id: string; owner: Owner; docId: string; what: string; acquired: string; sold: string;
  long: boolean;
  /** Was the cost reported to the IRS on the form? */
  basisReported: boolean;
  /** False when no 1099 was issued at all. */
  onForm: boolean;
  digital: boolean;
  proceeds: Cents; cost: Cents;
  /** Column (g): a disallowed wash-sale loss is positive. */
  adjust: Cents; code: string;
}
export interface R1099 { id: string; owner: Owner; payer: string; gross: Cents; taxable: Cents; notDetermined: boolean; fedTax: Cents; codes: string; ira: boolean; rollover: Cents; charity: Cents; exception: Cents; stateTax: Cents }
export interface Ssa1099 { id: string; owner: Owner; benefits: Cents; fedTax: Cents }
export interface G1099 { id: string; owner: Owner; payer: string; unemployment: Cents; stateRefund: Cents; fedTax: Cents; stateTax: Cents }
export interface OtherIncome { id: string; owner: Owner; kind: "gambling" | "jury" | "prize" | "alaska" | "other"; what: string; amount: Cents; fedTax: Cents }

export interface Hsa {
  coverage: "self" | "family";
  /** Months eligible on the first of the month. */
  months: number;
  eligibleInDecember: boolean;
  /** Put in yourself with after-tax money, not through payroll. */
  own: Cents;
  withdrawn: Cents;
  medical: Cents;
  /** 65+, disabled or death: no 20% tax. */
  exempt: boolean;
}

export interface Student {
  id: string;
  /** "you", "spouse" or a dependent's id. */
  who: string;
  school: string;
  schoolEin?: string;
  got1098T: boolean;
  tuition: Cents;
  books: Cents;
  scholarships: Cents;
  halfTime: boolean;
  degree: boolean;
  /** Already finished four years before the tax year. */
  finishedFour: boolean;
  /** American opportunity credit already claimed in four earlier years. */
  usedFour: boolean;
  felony: boolean;
}

export interface TaxInput {
  year: number;
  status: FilingStatus;
  you: Person;
  spouse?: Person;
  address: { street: string; apt: string; city: string; state: string; zip: string };
  usHomeOverHalf: boolean;
  digitalAssets: boolean;
  foreignAccount: boolean;
  /** Someone else can claim you / your spouse. */
  claimable: { you: boolean; spouse: boolean };
  /** Married filing separately: spouse itemizes on their own return. */
  spouseItemizes: boolean;
  livedApartAllYear: boolean;
  livedApartSixMonths: boolean;
  dependents: Dependent[];
  /** Name of a qualifying child who isn't your dependent, for head of household. */
  hohChild?: string;
  w2: W2[];
  int: Int1099[];
  div: Div1099[];
  sales: Sale[];
  r: R1099[];
  ssa: Ssa1099[];
  g: G1099[];
  other: OtherIncome[];
  estimated: Cents;
  extensionPaid: Cents;
  educator: { you: Cents; spouse: Cents };
  ira: { you: { traditional: Cents; roth: Cents }; spouse: { traditional: Cents; roth: Cents } };
  hsa: { you?: Hsa; spouse?: Hsa };
  studentLoan: Cents;
  juryPaidOver: Cents;
  itemized: {
    medical: Cents; otherStateIncomeTax: Cents; salesTax: Cents; realEstate: Cents; vehicleTax: Cents;
    mortgages: Array<{ id: string; lender: string; interest: Cents; points: Cents; balance: Cents; before2017: boolean; on1098: boolean }>;
    cash: Cents; goods: Cents; gamblingLosses: Cents;
  };
  carLoans: Array<{ vin: string; interest: Cents }>;
  careProviders: Array<{ name: string; address: string; tin: string; paid: Cents }>;
  /** Months a spouse (or you) was a full-time student or disabled with little or no pay. */
  deemedMonths: { you: number; spouse: number };
  students: Student[];
  /** The under-24 rule that turns off the refundable part of the college credit. */
  under24Rule: boolean;
  saverWithdrawals: Cents;
  prior: { itemized: boolean; itemizedTotal: Cents; saltBeforeCap: Cents; saltAllowed: Cents; usedSalesTax: boolean; boxes65Blind: number; status: FilingStatus; shortLoss: Cents; longLoss: Cents };
  /** Situations this app can't finish. Each one is named to the taxpayer. */
  outside: string[];
  /** Benefits switched off to measure what each one is worth. Always empty on a real return. */
  omit: string[];
  choose: { deduction: "standard" | "itemized"; education: Record<string, "aotc" | "llc" | "none"> };
}

export const blankInput = (year: number): TaxInput => ({
  year, status: "single",
  you: { first: "", last: "", born: "", validSsn: true },
  address: { street: "", apt: "", city: "", state: "", zip: "" },
  usHomeOverHalf: true, digitalAssets: false, foreignAccount: false,
  claimable: { you: false, spouse: false }, spouseItemizes: false, livedApartAllYear: false, livedApartSixMonths: false,
  dependents: [], w2: [], int: [], div: [], sales: [], r: [], ssa: [], g: [], other: [],
  estimated: 0, extensionPaid: 0, educator: { you: 0, spouse: 0 },
  ira: { you: { traditional: 0, roth: 0 }, spouse: { traditional: 0, roth: 0 } },
  hsa: {}, studentLoan: 0, juryPaidOver: 0,
  itemized: { medical: 0, otherStateIncomeTax: 0, salesTax: 0, realEstate: 0, vehicleTax: 0, mortgages: [], cash: 0, goods: 0, gamblingLosses: 0 },
  carLoans: [], careProviders: [], deemedMonths: { you: 0, spouse: 0 }, students: [], under24Rule: false, saverWithdrawals: 0,
  prior: { itemized: false, itemizedTotal: 0, saltBeforeCap: 0, saltAllowed: 0, usedSalesTax: false, boxes65Blind: 0, status: "single", shortLoss: 0, longLoss: 0 },
  outside: [], omit: [], choose: { deduction: "standard", education: {} },
});

export const blankW2 = (id: string, owner: Owner = "you"): W2 => ({
  id, owner, employer: "", wages: 0, fedTax: 0, ssWages: 0, ssTax: 0, medWages: 0, medTax: 0, ssTips: 0, allocatedTips: 0,
  careBenefits: 0, nonqualified: 0, box12: [], statutory: false, retirementPlan: false, stateTax: 0, localTax: 0, overtime: 0, tips: 0,
});
