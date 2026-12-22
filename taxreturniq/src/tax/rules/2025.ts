import { usd } from "../money";
import type { Bracket, RulePack, RuleRecord } from "./types";

/**
 * Tax year 2025, keyed from the final IRS forms and instructions (irs.gov/pub/irs-prior/*--2025.pdf).
 * Numbers for another year go in another file. Nothing here falls back to a different year.
 */
const VERIFIED = "2026-12-22";
const url = (f: string) => `https://www.irs.gov/pub/irs-prior/${f}--2025.pdf`;
const I1040 = { name: "2025 Instructions for Form 1040", url: url("i1040gi") };

const b = (...rows: Array<[number, number]>): Bracket[] => rows.map(([over, pct]) => ({ over: usd(over), bps: pct * 100 }));
const single = b([0, 10], [11925, 12], [48475, 22], [103350, 24], [197300, 32], [250525, 35], [626350, 37]);
const mfj = b([0, 10], [23850, 12], [96950, 22], [206700, 24], [394600, 32], [501050, 35], [751600, 37]);
const mfs = b([0, 10], [11925, 12], [48475, 22], [103350, 24], [197300, 32], [250525, 35], [375800, 37]);
const hoh = b([0, 10], [17000, 12], [64850, 22], [103350, 24], [197300, 32], [250500, 35], [626350, 37]);

const rules: RuleRecord[] = [
  { id: "tax-brackets", title: "Income tax brackets", form: "Form 1040, line 16", what: "Under $100,000 the tax comes from the IRS Tax Table (midpoint of each row). From $100,000 up it comes from the Tax Computation Worksheet.", numbers: ["10, 12, 22, 24, 32, 35 and 37%", "Single 22% starts over $48,475; joint over $96,950; head of household over $64,850"], source: I1040, verified: VERIFIED, version: 1, tests: "tables.test.ts checks every row of the published Tax Table" },
  { id: "cap-gain-rates", title: "Lower rates on long-term gains and qualified dividends", form: "Qualified Dividends and Capital Gain Tax Worksheet", what: "Long-term gains and qualified dividends are taxed at 0, 15 or 20% depending on taxable income.", numbers: ["0% up to $48,350 single, $96,700 joint, $64,750 head of household", "20% over $533,400 single, $600,050 joint, $566,700 head of household"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "standard-deduction", title: "Standard deduction", form: "Form 1040, line 12e", what: "The flat amount you can take off your income without listing anything. More if you are 65 or older, or blind. A different worksheet applies if someone else can claim you.", numbers: ["$15,750 single or married separate", "$31,500 joint or surviving spouse", "$23,625 head of household", "Extra $2,000 unmarried, $1,600 married, for each age or blindness box"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "salt", title: "State and local taxes", form: "Schedule A, line 5", what: "State income tax (or sales tax), property tax and vehicle property tax, up to a cap that shrinks at high income.", numbers: ["Cap $40,000 ($20,000 married separate)", "Shrinks by 30% of income over $500,000 ($250,000 separate), never under $10,000"], source: { name: "2025 Instructions for Schedule A", url: url("i1040sca") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "medical", title: "Medical expenses", form: "Schedule A, lines 1–4", what: "Only the part of your unreimbursed medical costs above 7.5% of adjusted gross income counts.", numbers: ["7.5% floor"], source: { name: "2025 Instructions for Schedule A", url: url("i1040sca") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "mortgage", title: "Mortgage interest", form: "Schedule A, line 8", what: "Interest on up to $750,000 of debt used to buy, build or improve your home ($1,000,000 for loans from before December 16, 2017).", numbers: ["$750,000 / $1,000,000", "Half those amounts if married filing separately"], source: { name: "2025 Instructions for Schedule A", url: url("i1040sca") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "charity", title: "Gifts to charity", form: "Schedule A, lines 11–14", what: "Cash and goods given to qualified charities. Cash gifts are limited to 60% of adjusted gross income.", numbers: ["Written receipt for any gift of $250 or more", "Form 8283 when non-cash gifts total over $500"], source: { name: "2025 Instructions for Schedule A", url: url("i1040sca") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "tips", title: "No tax on tips", form: "Schedule 1-A, Part II", what: "Deduct tips from an occupation on the IRS tipped list, even with the standard deduction. Married couples must file jointly.", numbers: ["Up to $25,000", "Shrinks $100 per $1,000 of income over $150,000 ($300,000 joint)"], source: { name: "2025 Schedule 1-A", url: url("f1040s1a") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "overtime", title: "No tax on overtime", form: "Schedule 1-A, Part III", what: "Deduct the extra “half” of time-and-a-half pay required by federal law. If your pay stub only shows total overtime pay at time-and-a-half, that is one third of it.", numbers: ["Up to $12,500 ($25,000 joint)", "Shrinks $100 per $1,000 of income over $150,000 ($300,000 joint)"], source: { name: "2025 Schedule 1-A", url: url("f1040s1a") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "car-loan", title: "No tax on car loan interest", form: "Schedule 1-A, Part IV", what: "Interest on a loan taken out after 2024 for a new, personal vehicle with final assembly in the United States. The VIN goes on the return.", numbers: ["Up to $10,000", "Shrinks $200 per $1,000 of income over $100,000 ($200,000 joint)"], source: { name: "2025 Schedule 1-A", url: url("f1040s1a") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "senior", title: "Extra deduction for seniors", form: "Schedule 1-A, Part V", what: "For each person born before January 2, 1961 with a valid Social Security number. Married couples must file jointly.", numbers: ["$6,000 each", "Shrinks by 6% of income over $75,000 ($150,000 joint)"], source: { name: "2025 Schedule 1-A", url: url("f1040s1a") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "child-tax-credit", title: "Child tax credit", form: "Schedule 8812", what: "For each child under 17 with a Social Security number valid for work. Part of it can be paid to you even if you owe no tax. Other dependents get a smaller credit.", numbers: ["$2,200 per child, up to $1,700 refundable", "$500 per other dependent", "Shrinks 5% of income over $200,000 ($400,000 joint)"], source: { name: "2025 Schedule 8812", url: url("f1040s8") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "eic", title: "Earned income credit", form: "Form 1040, line 27a", what: "A credit for lower and middle earners that is paid even if you owe no tax.", numbers: ["Up to $649, $4,328, $7,152 or $8,046 with 0, 1, 2 or 3+ children", "Investment income must be $11,950 or less"], source: I1040, verified: VERIFIED, version: 1, tests: "tables.test.ts checks every row of the published EIC Table" },
  { id: "care-credit", title: "Child and dependent care credit", form: "Form 2441", what: "A share of what you paid for care so you could work, for a child under 13 or a dependent who can’t care for themself.", numbers: ["20–35% of up to $3,000 (one person) or $6,000 (two or more)"], source: { name: "2025 Form 2441", url: url("f2441") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "education", title: "College credits", form: "Form 8863", what: "The American opportunity credit covers the first four years of a degree. The lifetime learning credit covers other courses. Each student can use only one.", numbers: ["American opportunity: up to $2,500 per student, 40% refundable", "Lifetime learning: 20% of up to $10,000", "Phases out from $80,000 to $90,000 ($160,000 to $180,000 joint)"], source: { name: "2025 Form 8863", url: url("f8863") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "saver", title: "Saver’s credit", form: "Form 8880", what: "A credit for putting money in a 401(k), IRA or similar plan when income is modest. Not for full-time students or dependents.", numbers: ["10, 20 or 50% of up to $2,000 each", "Income up to $39,500 single, $59,250 head of household, $79,000 joint"], source: { name: "2025 Form 8880", url: url("f8880") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "student-loan", title: "Student loan interest", form: "Schedule 1, line 21", what: "Interest you paid on a qualified student loan. Not for married filing separately.", numbers: ["Up to $2,500", "Phases out from $85,000 to $100,000 ($170,000 to $200,000 joint)"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "ira", title: "Traditional IRA deduction", form: "Schedule 1, line 20", what: "Contributions to a traditional IRA. Limited at higher income if you or your spouse has a plan at work.", numbers: ["Up to $7,000, or $8,000 at 50 and older", "With a plan at work: phases out $79,000–$89,000 single, $126,000–$146,000 joint", "Only your spouse has a plan: $236,000–$246,000"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "hsa", title: "Health savings account", form: "Form 8889", what: "Money you put in an HSA yourself while on a high-deductible plan. What went in through your paycheck is already tax-free and doesn’t count again.", numbers: ["$4,300 self-only, $8,550 family", "Extra $1,000 at 55 and older", "20% extra tax on money not spent on medical costs"], source: { name: "2025 Form 8889", url: url("f8889") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "educator", title: "Educator expenses", form: "Schedule 1, line 11", what: "K–12 teachers, aides, counselors and principals with 900+ hours can deduct what they spent on their classroom.", numbers: ["Up to $300 each"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "ss-benefits", title: "Taxable Social Security", form: "Form 1040, line 6", what: "Between none and 85% of benefits are taxable, depending on your other income.", numbers: ["First line: $25,000 ($32,000 joint)", "Second line: $9,000 more ($12,000 joint)"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "excess-ss", title: "Too much Social Security tax withheld", form: "Schedule 3, line 11", what: "If you had two or more jobs and together they withheld more than one person’s yearly maximum, you get the extra back.", numbers: ["Maximum $10,918.20 per person (6.2% of $176,100)"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "capital-loss", title: "Capital losses", form: "Schedule D", what: "Investment losses cancel gains, then up to $3,000 of other income. The rest carries to next year.", numbers: ["$3,000 ($1,500 married separate)"], source: { name: "2025 Schedule D", url: url("f1040sd") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "foreign-tax", title: "Foreign tax credit", form: "Schedule 3, line 1", what: "Tax that foreign countries took out of your fund dividends or interest. Small amounts need no extra form.", numbers: ["Up to $300 ($600 joint) without Form 1116"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "qbi-reit", title: "Section 199A dividends", form: "Form 8995", what: "Funds that own real estate trusts report these dividends in box 5 of Form 1099-DIV. A fifth of them is deductible.", numbers: ["20%", "Form 8995 up to $197,300 of taxable income ($394,600 joint)"], source: { name: "2025 Form 8995", url: url("f8995") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "qcd", title: "IRA gifts sent straight to charity", form: "Form 1040, line 4", what: "From age 70½, money sent directly from an IRA to a charity isn’t income. Form 1099-R doesn’t show it, so it is easy to miss.", numbers: ["Up to $108,000 per person"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "retirement-early", title: "Early withdrawals", form: "Schedule 2, line 8", what: "Money taken from a retirement plan before 59½ usually carries an extra 10% tax. Several exceptions exist.", numbers: ["10%"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "addl-medicare", title: "Additional Medicare tax", form: "Form 8959", what: "0.9% on wages above a threshold. What your employer already withheld is credited.", numbers: ["Over $200,000 ($250,000 joint, $125,000 separate)"], source: { name: "2025 Form 8959", url: url("f8959") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "niit", title: "Net investment income tax", form: "Form 8960", what: "3.8% on investment income when total income is high.", numbers: ["Over $200,000 ($250,000 joint, $125,000 separate)"], source: { name: "2025 Form 8960", url: url("f8960") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "amt", title: "Alternative minimum tax check", form: "Form 6251", what: "A second way of figuring tax that mostly affects high incomes. This app checks for it. If it applies, a professional should finish the return.", numbers: ["Exemption $88,100 ($137,000 joint, $68,500 separate)"], source: { name: "2025 Form 6251", url: url("f6251") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "state-refund", title: "Last year’s state refund", form: "Schedule 1, line 1", what: "A state refund is only taxable if you itemized last year and the deduction actually saved you tax.", numbers: ["2024 standard deduction $14,600 / $29,200 / $21,900"], source: I1040, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "filing-status", title: "Filing status", form: "Form 1040, page 1", what: "Your status sets your brackets and most limits. Unmarried people who keep a home for a child or relative may be head of household.", numbers: [], source: { name: "Publication 501 (2025)", url: url("p501") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
  { id: "dependents", title: "Who counts as your dependent", form: "Form 1040, page 1", what: "Tests on relationship, age, where they lived, who supported them and their own income.", numbers: ["Relatives must have income under $5,200"], source: { name: "Publication 501 (2025)", url: url("p501") }, verified: VERIFIED, version: 1, tests: "engine.test.ts" },
];

export const RULES_2025: RulePack = {
  taxYear: 2025,
  status: "active",
  version: "2025.1",
  verified: VERIFIED,
  dueDate: "2026-04-15",
  extendedDueDate: "2026-10-15",
  brackets: { single, mfj, qss: mfj, mfs, hoh },
  capGain: {
    zeroTo: { single: usd(48350), mfs: usd(48350), mfj: usd(96700), qss: usd(96700), hoh: usd(64750) },
    fifteenTo: { single: usd(533400), mfs: usd(300000), mfj: usd(600050), qss: usd(600050), hoh: usd(566700) },
  },
  standard: { single: usd(15750), mfs: usd(15750), mfj: usd(31500), qss: usd(31500), hoh: usd(23625) },
  standardExtra: { unmarried: usd(2000), married: usd(1600) },
  dependentStandard: { min: usd(1350), plus: usd(450), earnedOver: usd(900) },
  bornBefore65: "1961-01-02",
  capLoss: { usual: usd(3000), mfs: usd(1500) },
  socialSecurity: { base: { mfj: usd(32000), other: usd(25000) }, second: { mfj: usd(12000), other: usd(9000) } },
  ssWageBase: usd(176100),
  ssMaxTax: 1091820,
  ira: {
    limit: usd(7000),
    catchUp50: usd(1000),
    coveredEnd: { single: usd(89000), hoh: usd(89000), mfj: usd(146000), qss: usd(146000), mfs: usd(10000) },
    coveredRange: { single: usd(10000), hoh: usd(10000), mfj: usd(20000), qss: usd(20000), mfs: usd(10000) },
    spouseCoveredEnd: usd(246000),
    spouseCoveredRange: usd(10000),
  },
  studentLoan: { max: usd(2500), start: { mfj: usd(170000), other: usd(85000) }, range: { mfj: usd(30000), other: usd(15000) } },
  educator: usd(300),
  hsa: { self: usd(4300), family: usd(8550), catchUp55: usd(1000) },
  salt: { cap: usd(40000), floor: usd(10000), phaseStart: usd(500000), phaseStartMfs: usd(250000), phaseBps: 3000 },
  medicalFloorBps: 750,
  mortgageDebt: { now: usd(750000), before2017: usd(1000000) },
  tips: { max: usd(25000), start: { mfj: usd(300000), other: usd(150000) } },
  overtime: { max: { mfj: usd(25000), other: usd(12500) }, start: { mfj: usd(300000), other: usd(150000) } },
  carLoan: { max: usd(10000), start: { mfj: usd(200000), other: usd(100000) } },
  senior: { each: usd(6000), start: { mfj: usd(150000), other: usd(75000) }, bps: 600 },
  qbi: { limit: { mfj: usd(394600), other: usd(197300) } },
  ctc: { child: usd(2200), other: usd(500), refundable: usd(1700), start: { mfj: usd(400000), other: usd(200000) }, earnedOver: usd(2500) },
  eic: {
    investmentLimit: usd(11950),
    minAge: 25,
    maxAge: 64,
    byChildren: [
      { max: usd(649), inBps: 765, outBps: 765, earnedForMax: usd(8490), phaseout: { other: usd(10620), mfj: usd(17730) }, limit: { other: usd(19104), mfj: usd(26214) } },
      { max: usd(4328), inBps: 3400, outBps: 1598, earnedForMax: usd(12730), phaseout: { other: usd(23350), mfj: usd(30470) }, limit: { other: usd(50434), mfj: usd(57554) } },
      { max: usd(7152), inBps: 4000, outBps: 2106, earnedForMax: usd(17880), phaseout: { other: usd(23350), mfj: usd(30470) }, limit: { other: usd(57310), mfj: usd(64430) } },
      { max: usd(8046), inBps: 4500, outBps: 2106, earnedForMax: usd(17880), phaseout: { other: usd(23350), mfj: usd(30470) }, limit: { other: usd(61555), mfj: usd(68675) } },
    ],
  },
  care: {
    one: usd(3000),
    two: usd(6000),
    steps: [15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43].map((k, i) => ({ upTo: usd(k * 1000), pct: 35 - i })),
    benefitMax: usd(5000),
    deemed: { one: usd(250), two: usd(500) },
  },
  saver: {
    max: { mfj: usd(79000), hoh: usd(59250), other: usd(39500) },
    tiers: {
      mfj: [[usd(47500), 50], [usd(51000), 20], [usd(79000), 10]],
      hoh: [[usd(35625), 50], [usd(38250), 20], [usd(59250), 10]],
      other: [[usd(23750), 50], [usd(25500), 20], [usd(39500), 10]],
    },
    bornBy: "2008-01-01",
  },
  education: { end: { mfj: usd(180000), other: usd(90000) }, range: { mfj: usd(20000), other: usd(10000) } },
  amt: {
    exemption: { single: usd(88100), hoh: usd(88100), mfj: usd(137000), qss: usd(137000), mfs: usd(68500) },
    phaseStart: { single: usd(626350), hoh: usd(626350), mfj: usd(1252700), qss: usd(1252700), mfs: usd(626350) },
    twentyEightOver: { usual: usd(239100), mfs: usd(119550) },
  },
  addlMedicare: { single: usd(200000), hoh: usd(200000), qss: usd(200000), mfj: usd(250000), mfs: usd(125000) },
  niit: { single: usd(200000), hoh: usd(200000), qss: usd(250000), mfj: usd(250000), mfs: usd(125000) },
  dependentIncome: usd(5200),
  qcdMax: usd(108000),
  foreignTaxSimple: { mfj: usd(600), other: usd(300) },
  kiddie: usd(2700),
  priorYearStandard: {
    base: { single: usd(14600), mfs: usd(14600), mfj: usd(29200), qss: usd(29200), hoh: usd(21900) },
    extra: { unmarried: usd(1950), married: usd(1550) },
  },
  rules,
};
