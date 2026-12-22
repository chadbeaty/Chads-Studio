import type { Owner } from "@/tax/input";

export type DocKind =
  | "w2" | "1099-int" | "1099-div" | "1099-b" | "1099-r" | "ssa-1099" | "1099-g" | "1099-misc" | "1099-nec" | "w-2g"
  | "1098" | "1098-t" | "1098-e" | "1099-sa" | "5498-sa" | "5498" | "k-1" | "1095-a"
  | "childcare" | "charity" | "property-tax" | "estimated" | "prior-1040" | "unknown";

export type FieldType = "money" | "text" | "ein" | "code" | "yes";
export interface FieldSpec {
  key: string;
  label: string;
  /** Box number printed on the form. */
  box?: string;
  type: FieldType;
  /** Must be looked at even when blank. */
  key1?: boolean;
  /** Labels to look for on the page. */
  find?: RegExp[];
  help?: string;
}

/** A word on the page. Coordinates are points from the top left. */
export interface Token { text: string; x: number; y: number; w: number; h: number; page: number; conf: number }

export interface Field {
  value: string;
  /** 0 to 1. Anything under 0.85 is marked for a closer look. */
  confidence: number;
  page?: number;
  at?: { x: number; y: number; w: number; h: number };
  /** read: found by the app. typed: entered or corrected by the person. */
  by: "read" | "typed";
  note?: string;
}

export interface TaxDoc {
  id: string;
  /** The stored file this came from. Empty when typed in by hand. */
  fileId: string;
  fileName: string;
  kind: DocKind;
  /** The year printed on the form, if found. */
  year?: number;
  owner: Owner;
  pages: number[];
  fields: Record<string, Field>;
  status: "check" | "confirmed" | "set-aside";
  problems: string[];
  how: "pdf-text" | "form-fields" | "photo" | "typed";
  addedAt: string;
  /** The person said whose form this is. */
  ownerKnown?: boolean;
  /** Size of each page in the same units as the field positions, and how far a photo was turned. */
  sizes?: Record<number, [number, number]>;
  turn?: 0 | 90 | 180 | 270;
}
export const SURE = 0.85;

const m = (key: string, label: string, box: string | undefined, find: RegExp[], o: Partial<FieldSpec> = {}): FieldSpec => ({ key, label, box, type: "money", find, ...o });
const t = (key: string, label: string, find: RegExp[] = [], o: Partial<FieldSpec> = {}): FieldSpec => ({ key, label, type: "text", find, ...o });
const yes = (key: string, label: string, box?: string, find: RegExp[] = [], o: Partial<FieldSpec> = {}): FieldSpec => ({ key, label, box, type: "yes", find, ...o });
const payer = t("payer", "Payer", [/payer.?s name/i, /payer.?s\/borrower/i, /trustee.?s\/payer.?s name/i]);
const fed = (box = "4") => m("fedTax", "Federal tax withheld", box, [/federal income tax withheld/i, /federal tax withheld/i, /federal income tax/i]);

export interface KindSpec {
  name: string;
  /** What it is in plain words. */
  what: string;
  fields: FieldSpec[];
  /** Words that identify the page. All of one group must appear. */
  match: RegExp[][];
  /** Set when the app can name it but can't use it. */
  outside?: string;
}

const box12 = (["a", "b", "c", "d"] as const).flatMap((l): FieldSpec[] => [
  { key: `12${l}.code`, label: "Code", box: `12${l}`, type: "code" },
  { key: `12${l}.amount`, label: "Amount", box: `12${l}`, type: "money" },
]);
const saleGroup = (k: string, name: string, find: RegExp[]): FieldSpec[] => [
  m(k + ".proceeds", `${name}: proceeds`, "1d", find), m(k + ".cost", `${name}: cost`, "1e", []), m(k + ".wash", `${name}: wash sale loss disallowed`, "1g", []),
];

export const KINDS: Record<DocKind, KindSpec> = {
  w2: {
    name: "W-2", what: "Pay from a job", match: [[/wage and tax statement/i], [/wages,? *tips,? *other/i, /social security wages/i]],
    fields: [
      t("employer", "Employer", [/employer.?s name/i]),
      { key: "ein", label: "Employer’s EIN", box: "b", type: "ein", find: [/employer identification/i, /employer.?s? (fed(eral)? )?id/i] },
      m("wages", "Wages", "1", [/wages,? *tips,? *(and )?other/i], { key1: true }),
      m("fedTax", "Federal tax withheld", "2", [/federal income tax/i], { key1: true }),
      m("ssWages", "Social Security wages", "3", [/social security wages/i, /soc\.? sec\.? wages/i], { key1: true }),
      m("ssTax", "Social Security tax", "4", [/social security tax/i, /soc\.? sec\.? tax/i], { key1: true }),
      m("medWages", "Medicare wages", "5", [/medicare wages/i], { key1: true }),
      m("medTax", "Medicare tax", "6", [/medicare tax/i], { key1: true }),
      m("ssTips", "Social Security tips", "7", [/social security tips/i]),
      m("allocatedTips", "Allocated tips", "8", [/allocated tips/i]),
      m("careBenefits", "Dependent care benefits", "10", [/dependent care/i]),
      m("nonqualified", "Nonqualified plans", "11", [/nonqualified plans/i]),
      ...box12,
      yes("retirementPlan", "Retirement plan", "13", [/retirement/i]),
      yes("statutory", "Statutory employee", "13", [/statutory/i]),
      m("stateTax", "State income tax", "17", [/state income tax/i]),
      m("localTax", "Local income tax", "19", [/local income tax/i]),
      m("box14.overtime", "Overtime in box 14", "14", [/\b(no tax ot|flsa ot|ot prem\w*|qual\w* (ot|overtime)|overtime)\b/i], { help: "Some employers list overtime here. The questions will ask what the number covers." }),
    ],
  },
  "1099-int": {
    name: "1099-INT", what: "Interest from a bank", match: [[/form 1099-? ?int\b/i], [/\b1099-? ?int\b/i, /interest income/i], [/interest income/i, /early withdrawal penalty/i]],
    fields: [payer, m("interest", "Interest", "1", [/\b1 ?\.? ?-? ?interest income/i, /interest income/i], { key1: true }), m("penalty", "Early withdrawal penalty", "2", [/early withdrawal penalty/i]),
      m("bondInterest", "U.S. bond interest", "3", [/interest on u\.? ?s\.? (savings|treasury)/i]), fed(), m("foreignTax", "Foreign tax paid", "6", [/foreign tax paid/i]), m("taxExempt", "Tax-exempt interest", "8", [/tax-?exempt interest(?!.*bond)/i]),
      m("privateActivity", "Private activity bond interest", "9", [/private activity bond interest/i]), m("premium", "Bond premium", "11", [/\bbond premium(?! on)/i]), m("stateTax", "State tax withheld", "17", [/state tax withheld/i])],
  },
  "1099-div": {
    name: "1099-DIV", what: "Dividends from funds or stock", match: [[/form 1099-? ?div\b/i], [/\b1099-? ?div\b/i, /ordinary dividends/i], [/total ordinary dividends/i, /qualified dividends/i]],
    fields: [payer, m("ordinary", "Ordinary dividends", "1a", [/ordinary dividends/i], { key1: true }), m("qualified", "Qualified dividends", "1b", [/qualified dividends/i], { key1: true }), m("gains", "Capital gain distributions", "2a", [/total capital gain/i]),
      m("sec1250", "Unrecaptured section 1250 gain", "2b", [/(section|sec\.?) 1250/i]), m("sec1202", "Section 1202 gain", "2c", [/(section|sec\.?) 1202/i]), m("collectibles", "Collectibles gain", "2d", [/collectibles/i]),
      m("nondividend", "Nondividend distributions", "3", [/nondividend/i]), fed(), m("reit", "Section 199A dividends", "5", [/199a/i]), m("foreignTax", "Foreign tax paid", "7", [/foreign tax paid/i]),
      m("exempt", "Tax-exempt dividends", "12", [/exempt-?interest dividends/i]), m("privateActivity", "Private activity bond dividends", "13", [/private activity/i]), m("stateTax", "State tax withheld", "16", [/state tax withheld/i])],
  },
  "1099-b": {
    name: "1099-B", what: "Investment sales", match: [[/form 1099-? ?(b|da)\b/i], [/\b1099-? ?(b|da)\b/i, /proceeds/i]],
    fields: [payer, ...saleGroup("sc", "Short-term, cost reported to IRS", [/total short-?term.*(covered|basis (is )?reported)/i]), ...saleGroup("sn", "Short-term, cost not reported", []), ...saleGroup("lc", "Long-term, cost reported to IRS", [/total long-?term.*(covered|basis (is )?reported)/i]), ...saleGroup("ln", "Long-term, cost not reported", []), fed()],
  },
  "1099-r": {
    name: "1099-R", what: "Pension, IRA or 401(k) money", match: [[/form 1099-? ?r\b/i], [/distributions from pensions/i], [/gross distribution/i, /distribution code/i]],
    fields: [payer, m("gross", "Gross distribution", "1", [/gross distribution/i], { key1: true }), m("taxable", "Taxable amount", "2a", [/taxable amount(?! *not)/i], { key1: true }), yes("notDetermined", "Taxable amount not determined", "2b", [/not determined/i]), fed(),
      { key: "codes", label: "Distribution code", box: "7", type: "code", key1: true, find: [/dist(ribution|\.)? ?code/i, /\b7a? dist/i] }, yes("ira", "IRA/SEP/SIMPLE box is checked", "7", [/ira\/ ?sep/i], { key1: true }), m("stateTax", "State tax withheld", "14", [/state tax withheld/i])],
  },
  "ssa-1099": {
    name: "SSA-1099", what: "Social Security benefits", match: [[/ssa-? ?1099/i], [/social security benefit statement/i]],
    fields: [m("benefits", "Net benefits", "5", [/net benefits/i], { key1: true }), m("fedTax", "Federal tax withheld", "6", [/voluntary federal income tax/i])],
  },
  "1099-g": {
    name: "1099-G", what: "Unemployment or a state refund", match: [[/form 1099-? ?g\b/i], [/certain government payments/i], [/unemployment compensation/i, /state or local income tax refunds/i]],
    fields: [payer, m("unemployment", "Unemployment", "1", [/unemployment compensation/i], { key1: true }), m("stateRefund", "State or local tax refund", "2", [/state or local income tax/i], { key1: true }), fed(), m("stateTax", "State tax withheld", "11", [/state income tax withheld/i])],
  },
  "1099-misc": {
    name: "1099-MISC", what: "Other payments", match: [[/form 1099-? ?misc\b/i], [/miscellaneous information/i], [/miscellaneous income/i]],
    fields: [payer, m("rents", "Rents", "1", [/\brents\b/i]), m("royalties", "Royalties", "2", [/royalties/i]), m("other", "Other income", "3", [/other income/i], { key1: true }), fed()],
  },
  "1099-nec": { name: "1099-NEC", what: "Self-employed or gig pay", match: [[/1099-? ?nec\b/i], [/nonemployee compensation/i]], fields: [payer, m("amount", "Pay", "1", [/nonemployee compensation/i], { key1: true }), fed()], outside: "Self-employment income needs Schedule C and Schedule SE. This app doesn’t prepare those yet." },
  "w-2g": { name: "W-2G", what: "Gambling winnings", match: [[/form w-? ?2g\b/i], [/certain gambling winnings/i]], fields: [payer, m("winnings", "Winnings", "1", [/reportable winnings/i], { key1: true }), fed()] },
  "1098": {
    name: "1098", what: "Mortgage interest", match: [[/form 1098\b(?!-)/i], [/mortgage interest statement/i]],
    fields: [t("payer", "Lender", [/lender.?s name/i, /recipient.?s\/lender/i]), m("interest", "Mortgage interest", "1", [/mortgage interest received/i, /mortgage interest paid/i], { key1: true }), m("balance", "Outstanding mortgage principal", "2", [/outstanding mortgage/i], { key1: true }), m("points", "Points paid", "6", [/points paid/i]), m("propertyTax", "Property tax paid from escrow", "10", [/(real estate|property) tax/i])],
  },
  "1098-t": {
    name: "1098-T", what: "College tuition", match: [[/1098-? ?t\b/i], [/tuition statement/i]],
    fields: [t("payer", "School", [/filer.?s name/i]), { key: "ein", label: "School’s EIN", type: "ein" }, m("tuition", "Tuition payments", "1", [/payments received/i], { key1: true }), m("scholarships", "Scholarships or grants", "5", [/scholarships or/i], { key1: true })],
  },
  "1098-e": { name: "1098-E", what: "Student loan interest", match: [[/1098-? ?e\b/i], [/student loan interest statement/i]], fields: [t("payer", "Lender", [/lender.?s name/i, /recipient.?s\/lender/i]), m("interest", "Student loan interest", "1", [/student loan interest received/i, /student loan interest paid/i, /interest received by lender/i], { key1: true })] },
  "1099-sa": { name: "1099-SA", what: "Money taken from an HSA", match: [[/form 1099-? ?sa\b/i], [/distributions from an hsa/i]], fields: [payer, m("withdrawn", "Gross distribution", "1", [/gross distribution/i], { key1: true })] },
  "5498-sa": { name: "5498-SA", what: "Money put in an HSA", match: [[/5498-? ?sa\b/i]], fields: [m("total", "Total contributions", "2", [/total contributions made/i], { key1: true })] },
  "5498": { name: "5498", what: "IRA contributions", match: [[/form 5498\b(?!-)/i], [/ira contribution information/i]], fields: [m("traditional", "IRA contributions", "1", [/\bira contributions/i], { key1: true }), m("roth", "Roth IRA contributions", "10", [/roth ira contributions/i], { key1: true })] },
  "k-1": { name: "Schedule K-1", what: "Partnership, S corp or trust income", match: [[/schedule k-? ?1\b/i]], fields: [], outside: "K-1 income isn’t supported yet." },
  "1095-a": { name: "1095-A", what: "Marketplace health insurance", match: [[/1095-? ?a\b/i], [/health insurance marketplace statement/i]], fields: [], outside: "Marketplace insurance needs Form 8962, which can change your refund. This app doesn’t prepare it yet." },
  childcare: { name: "Child care statement", what: "What you paid for care", match: [[/(child ?care|day ?care|dependent care|preschool|after.?school)/i, /(paid|total|statement|receipt)/i]], fields: [t("payer", "Provider"), t("tin", "Provider’s tax number"), m("paid", "Paid in 2025", undefined, [/total (paid|payments)/i, /amount paid/i, /\btotal\b/i], { key1: true })] },
  charity: { name: "Charity receipt", what: "Gifts to charity", match: [[/(donation|contribution|charitable|501\(c\)\(3\))/i, /(thank|receipt|gift|goods or services)/i]], fields: [t("payer", "Charity"), m("cash", "Money given", undefined, [/(donation|contribution|gift) amount/i, /total (donation|contribution|gift)s?/i, /amount/i], { key1: true }), m("goods", "Value of goods given", undefined, [])] },
  "property-tax": { name: "Property tax bill", what: "Real estate or vehicle tax", match: [[/(property|real estate) tax/i, /(bill|statement|receipt|parcel|assess)/i]], fields: [t("payer", "Tax office"), m("realEstate", "Property tax paid in 2025", undefined, [/(total|amount) paid/i, /total tax/i, /amount due/i], { key1: true }), m("vehicle", "Vehicle tax based on value", undefined, [])] },
  estimated: { name: "Estimated tax payment", what: "Payments you sent the IRS", match: [[/1040-? ?es\b/i], [/estimated tax/i, /(confirmation|payment)/i]], fields: [m("paid", "Paid toward 2025", undefined, [/(payment|amount) (amount|paid|of)/i, /amount/i], { key1: true })] },
  "prior-1040": {
    name: "Last year’s return", what: "Your 2024 Form 1040", match: [[/u\.?s\.? individual income tax return/i]],
    fields: [m("agi", "Adjusted gross income", "11", [/adjusted gross income/i], { key1: true }), m("deduction", "Standard or itemized deduction", "12", [/standard deduction or itemized/i], { key1: true }), m("salt", "State and local taxes allowed (Schedule A)", "5e", []), m("saltBefore", "State and local taxes before the cap (Schedule A)", "5d", []), m("shortLoss", "Short-term loss to carry", undefined, []), m("longLoss", "Long-term loss to carry", undefined, [])],
  },
  unknown: { name: "Something else", what: "Not recognized", match: [], fields: [] },
};
export const kindName = (k: DocKind) => KINDS[k].name;
