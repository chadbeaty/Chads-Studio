import { mul, nonNeg, toDollar, usd, type Cents } from "../money";
import type { Bracket, EicParams, FilingStatus, RulePack } from "../rules";

const byBracket = (income: Cents, brackets: Bracket[]): Cents => {
  let t = 0;
  brackets.forEach((b, i) => {
    const top = brackets[i + 1]?.over ?? Infinity;
    if (income > b.over) t += mul(Math.min(income, top) - b.over, b.bps, 10000);
  });
  return t;
};

/** Tax Table under $100,000 (tax at the middle of the row), Tax Computation Worksheet from there up. */
export function incomeTax(taxable: Cents, status: FilingStatus, r: RulePack): Cents {
  if (taxable <= 0) return 0;
  const br = r.brackets[status];
  if (taxable >= usd(100000)) return toDollar(byBracket(taxable, br));
  if (taxable < usd(5)) return 0;
  const [lo, step] = taxable < usd(25) ? [usd(5), usd(10)] : taxable < usd(3000) ? [0, usd(25)] : [0, usd(50)];
  const start = lo + Math.floor((taxable - lo) / step) * step;
  return toDollar(byBracket(start + step / 2, br));
}

export interface GainTax { tax: Cents; at0: Cents; at15: Cents; at20: Cents; ordinary: Cents }

/** Qualified Dividends and Capital Gain Tax Worksheet, lines 1–25. */
export function gainTax(taxable: Cents, qualified: Cents, netGain: Cents, status: FilingStatus, r: RulePack): GainTax {
  const l4 = qualified + netGain;
  const l5 = nonNeg(taxable - l4);
  const l7 = Math.min(taxable, r.capGain.zeroTo[status]);
  const l8 = Math.min(l5, l7);
  const l9 = l7 - l8;
  const l10 = Math.min(taxable, l4);
  const l12 = l10 - l9;
  const l14 = Math.min(taxable, r.capGain.fifteenTo[status]);
  const l16 = nonNeg(l14 - (l5 + l9));
  const l17 = Math.min(l12, l16);
  const l20 = l10 - (l9 + l17);
  const l23 = toDollar(mul(l17, 15, 100)) + toDollar(mul(l20, 20, 100)) + incomeTax(l5, status, r);
  return { tax: Math.min(l23, incomeTax(taxable, status, r)), at0: l9, at15: l17, at20: l20, ordinary: l5 };
}

/** The EIC Table: credit at the middle of each $50 row. */
export function eicTable(income: Cents, kids: number, joint: boolean, r: RulePack): Cents {
  const p: EicParams = r.eic.byChildren[Math.min(kids, 3) as 0 | 1 | 2 | 3];
  const limit = joint ? p.limit.mfj : p.limit.other;
  if (income < usd(1) || income >= limit) return 0;
  const lo = Math.floor(income / usd(50)) * usd(50);
  // The last row stops at the income limit instead of a full $50.
  const mid = (lo + Math.min(lo + usd(50), limit)) / 2;
  // Exact integers (cents × 10,000), rounded once at the end.
  // A row that contains a turning point gets the full credit, as the printed table does.
  const start = joint ? p.phaseout.mfj : p.phaseout.other;
  const grow = lo + usd(50) > p.earnedForMax ? p.max * 10000 : Math.min(mid * p.inBps, p.max * 10000);
  const over = lo < start ? 0 : mid - start;
  const exact = nonNeg(Math.min(grow, p.max * 10000 - over * p.outBps));
  return Math.floor((exact + 500000) / 1000000) * 100;
}

/** Social Security Benefits Worksheet. `other` is line 5 minus line 6 except for half the benefits. */
export function taxableBenefits(benefits: Cents, other: Cents, status: FilingStatus, livedApart: boolean, r: RulePack): Cents {
  if (benefits <= 0) return 0;
  const half = toDollar(mul(benefits, 1, 2));
  const l7 = nonNeg(other + half);
  const cap = toDollar(mul(benefits, 85, 100));
  if (status === "mfs" && !livedApart) return Math.min(toDollar(mul(l7, 85, 100)), cap);
  const joint = status === "mfj";
  const l9 = l7 - (joint ? r.socialSecurity.base.mfj : r.socialSecurity.base.other);
  if (l9 <= 0) return 0;
  const l10 = joint ? r.socialSecurity.second.mfj : r.socialSecurity.second.other;
  const l11 = nonNeg(l9 - l10);
  const l14 = Math.min(half, toDollar(mul(Math.min(l9, l10), 1, 2)));
  return Math.min(l14 + toDollar(mul(l11, 85, 100)), cap);
}
