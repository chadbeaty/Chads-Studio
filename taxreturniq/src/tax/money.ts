/** Money is always an integer number of cents. No floating-point dollars anywhere in the engine. */
export type Cents = number;

export const usd = (dollars: number): Cents => Math.round(dollars * 100);

/** IRS whole-dollar rounding: drop under 50 cents, round 50–99 cents up. */
export function toDollar(c: Cents): Cents {
  const s = c < 0 ? -1 : 1;
  const r = Math.floor((Math.abs(c) + 50) / 100) * 100;
  return r === 0 ? 0 : s * r;
}

/** c × num/den, rounded half-up to the cent, using integers only. */
export function mul(c: Cents, num: number, den: number): Cents {
  const p = Math.abs(c) * num;
  if (!Number.isSafeInteger(p)) throw new Error("Amount too large to calculate safely");
  const q = Math.floor(p / den);
  const r = p - q * den;
  const v = r * 2 >= den ? q + 1 : q;
  return v === 0 ? 0 : c < 0 ? -v : v;
}

export const nonNeg = (c: Cents): Cents => (c > 0 ? c : 0);
export const sum = (xs: Array<Cents | undefined>): Cents => xs.reduce<number>((a, b) => a + (b ?? 0), 0);

/** "1,234.56", "$1,234", "(500)" or "-500.10" to cents. Null when it is not an amount. */
export function parseMoney(raw: string): Cents | null {
  let t = raw.trim().replace(/[$\s]/g, "");
  let neg = false;
  if (/^\(.*\)$/.test(t)) {
    neg = true;
    t = t.slice(1, -1);
  }
  if (/^[-−–]/.test(t)) {
    neg = true;
    t = t.slice(1);
  }
  if (!/^(\d{1,3}(,\d{3})+|\d+)?(\.\d{0,2})?$/.test(t) || !/\d/.test(t)) return null;
  const [d, f = ""] = t.replace(/,/g, "").split(".");
  const c = Number(d || "0") * 100 + Number((f + "00").slice(0, 2));
  if (!Number.isSafeInteger(c)) return null;
  return neg && c !== 0 ? -c : c;
}

export function fmt(c: Cents, opts: { cents?: boolean; plus?: boolean } = {}): string {
  const a = Math.abs(c);
  const showCents = opts.cents ?? a % 100 !== 0;
  const d = Math.floor(a / 100).toLocaleString("en-US");
  const body = "$" + d + (showCents ? "." + String(a % 100).padStart(2, "0") : "");
  return (c < 0 ? "−" : opts.plus && c > 0 ? "+" : "") + body;
}

/** Digits only, the way tax software wants it: "48210" or "48210.55". */
export function plain(c: Cents): string {
  const a = Math.abs(c);
  return (c < 0 ? "-" : "") + Math.floor(a / 100) + (a % 100 ? "." + String(a % 100).padStart(2, "0") : "");
}
