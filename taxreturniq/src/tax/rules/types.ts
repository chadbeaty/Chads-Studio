import type { Cents } from "../money";

export type FilingStatus = "single" | "mfj" | "mfs" | "hoh" | "qss";
export type ByStatus<T = Cents> = Record<FilingStatus, T>;

export const STATUS_NAME: Record<FilingStatus, string> = {
  single: "Single",
  mfj: "Married filing jointly",
  mfs: "Married filing separately",
  hoh: "Head of household",
  qss: "Qualifying surviving spouse",
};

/** One citable rule. The numbers the engine uses live in the pack's `v`; this is the paper trail. */
export interface RuleRecord {
  id: string;
  title: string;
  form: string;
  what: string;
  numbers: string[];
  source: { name: string; url: string };
  verified: string;
  version: number;
  tests: string;
}

export interface Bracket {
  /** Taxable income over this amount… */
  over: Cents;
  /** …is taxed at this rate, in hundredths of a percent. */
  bps: number;
}

export interface EicParams {
  max: Cents;
  /** Rates in hundredths of a percent. */
  inBps: number;
  outBps: number;
  earnedForMax: Cents;
  phaseout: { other: Cents; mfj: Cents };
  /** Income must be under this. */
  limit: { other: Cents; mfj: Cents };
}

export interface RulePack {
  taxYear: number;
  status: "active" | "draft";
  version: string;
  verified: string;
  dueDate: string;
  extendedDueDate: string;
  brackets: ByStatus<Bracket[]>;
  capGain: { zeroTo: ByStatus; fifteenTo: ByStatus };
  standard: ByStatus;
  standardExtra: { unmarried: Cents; married: Cents };
  dependentStandard: { min: Cents; plus: Cents; earnedOver: Cents };
  bornBefore65: string;
  capLoss: { usual: Cents; mfs: Cents };
  socialSecurity: { base: { mfj: Cents; other: Cents }; second: { mfj: Cents; other: Cents } };
  ssWageBase: Cents;
  ssMaxTax: Cents;
  ira: { limit: Cents; catchUp50: Cents; coveredEnd: ByStatus; coveredRange: ByStatus; spouseCoveredEnd: Cents; spouseCoveredRange: Cents };
  studentLoan: { max: Cents; start: { mfj: Cents; other: Cents }; range: { mfj: Cents; other: Cents } };
  educator: Cents;
  hsa: { self: Cents; family: Cents; catchUp55: Cents };
  salt: { cap: Cents; floor: Cents; phaseStart: Cents; phaseStartMfs: Cents; phaseBps: number };
  medicalFloorBps: number;
  mortgageDebt: { now: Cents; before2017: Cents };
  tips: { max: Cents; start: { mfj: Cents; other: Cents } };
  overtime: { max: { mfj: Cents; other: Cents }; start: { mfj: Cents; other: Cents } };
  carLoan: { max: Cents; start: { mfj: Cents; other: Cents } };
  senior: { each: Cents; start: { mfj: Cents; other: Cents }; bps: number };
  qbi: { limit: { mfj: Cents; other: Cents } };
  ctc: { child: Cents; other: Cents; refundable: Cents; start: { mfj: Cents; other: Cents }; earnedOver: Cents };
  eic: { investmentLimit: Cents; byChildren: [EicParams, EicParams, EicParams, EicParams]; minAge: number; maxAge: number };
  care: { one: Cents; two: Cents; steps: Array<{ upTo: Cents; pct: number }>; benefitMax: Cents; deemed: { one: Cents; two: Cents } };
  saver: { max: { mfj: Cents; hoh: Cents; other: Cents }; tiers: { mfj: Array<[Cents, number]>; hoh: Array<[Cents, number]>; other: Array<[Cents, number]> }; bornBy: string };
  education: { end: { mfj: Cents; other: Cents }; range: { mfj: Cents; other: Cents } };
  amt: { exemption: ByStatus; phaseStart: ByStatus; twentyEightOver: { usual: Cents; mfs: Cents } };
  addlMedicare: ByStatus;
  niit: ByStatus;
  dependentIncome: Cents;
  qcdMax: Cents;
  foreignTaxSimple: { mfj: Cents; other: Cents };
  kiddie: Cents;
  priorYearStandard: { base: ByStatus; extra: { unmarried: Cents; married: Cents } };
  rules: RuleRecord[];
}
