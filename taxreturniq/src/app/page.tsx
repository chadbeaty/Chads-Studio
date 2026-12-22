import Link from "next/link";
import type { TaxDoc } from "@/docs/types";
import { assemble } from "@/questions/assemble";
import { fmt, usd } from "@/tax/money";
import { optimize } from "@/tax/optimize";
import { Check } from "@/ui/Check";
import { Rosette } from "@/ui/Guilloche";
import { SAMPLE } from "@/ui/sample";

const W2: Record<string, string> = { employer: "Sample Machine Works", wages: "44218.92", fedTax: "2604.11", ssWages: "46218.92", ssTax: "2865.57", medWages: "46218.92", medTax: "670.17", "12a.code": "D", "12a.amount": "2000.00", stateTax: "1311.05" };
/** The front page's numbers come from the same engine as everyone else's. */
function example() {
  const doc: TaxDoc = { id: "w", fileId: "", fileName: "", kind: "w2", year: 2025, owner: "you", pages: [], fields: Object.fromEntries(Object.entries(W2).map(([k, value]) => [k, { value, confidence: 1, by: "typed" as const }])), status: "confirmed", problems: [], how: "typed", addedAt: "" };
  const { input, statuses } = assemble({ a: { ...SAMPLE, ot: "yes", "w2.w.ot": "1860", "w2.w.otHow": "half", tips: "no" }, docs: [doc], year: 2025 });
  return optimize(input, statuses);
}
const YES = ["Any number of W-2s, for one person or a couple", "Interest, dividends and stock sales", "Pensions, IRAs, 401(k)s and Social Security", "Unemployment, gambling and jury pay", "Kids, college, child care and student loans", "HSAs, IRAs and the saver’s credit", "Homes, charity and medical costs", "2025’s new overtime, tips, car loan and senior deductions"];
const NO = ["Freelance, gig or business income", "Rental property and royalties", "K-1s from partnerships, trusts or S corporations", "HealthCare.gov insurance (Form 1095-A)", "State tax returns", "Sending anything to the IRS for you"];

export default function Front() {
  const o = example(), L = o.best.ledger, worth = (id: string) => o.findings.find((f) => f.id === id)?.worth ?? 0;
  return (
    <>
      <div className="front">
        <header className="wide flex items-center justify-between py-3"><span className="brand"><Rosette />TaxReturn IQ</span><Link className="link" href="/app">Open my return</Link></header>
        <div className="wide front-in">
          <div className="lead"><h1>Load your <span className="keep">W-2.</span> Watch the check fill in.</h1><div className="grid gap-4 justify-items-start pb-1"><p className="text-lg">We work your 2025 federal return every way the rules allow, keep the one that pays you the most, and show you where every number came from.</p><Link className="btn" href="/app">Start with my W-2</Link></div></div>
          <div className="hang mt-9"><Check live name="Dana Q Sample" net={o.best.net} memo="2025 federal, head of household" status="A made-up person" /></div>
        </div>
      </div>
      <main className="pt-32">
        <section className="wide cols items-start">
          <div><h2 className="!text-[clamp(1.7rem,4.5vw,2.5rem)]">Dana makes {fmt(usd(44219))} at a machine shop. Here’s how that check got so big.</h2><p className="mt-4">Dana isn’t real, but the math is. It’s the same engine that does yours. Each amount is what the whole return loses if you take that one thing away.</p></div>
          <ol className="trail">
            <li><b>One W-2</b><span className="amt">{fmt(L.get("1040.25a"))}</span><p className="small soft">Federal tax already taken out of the paychecks.</p></li>
            <li><b>A seven-year-old at home</b><span className="amt">{fmt(worth("children"))}</span><p className="small soft">The child tax credit. Part of it is paid out even with no tax left to cut.</p></li>
            <li><b>Paying the rent alone</b><span className="amt">{fmt(worth("hoh"))}</span><p className="small soft">Head of household instead of single.</p></li>
            <li><b>Pay under the limit</b><span className="amt">{fmt(worth("eic"))}</span><p className="small soft">The earned income credit. The IRS says about one in five people who could get it don’t claim it.</p></li>
            <li><b>Overtime on the shop floor</b><span className="amt">{fmt(worth("overtime"))}</span><p className="small soft">New for 2025. It was sitting in box 14.</p></li>
            <li><b>Refund</b><span className="amt text-xl">{fmt(o.best.net)}</span><p className="small soft">These overlap, so they don’t add up in a straight line. That’s why we run the full return each time.</p></li>
          </ol>
        </section>
        <hr className="perf my-16" />
        <section className="wide cols">
          <div><h2>What it can do</h2><ul className="rows mt-4">{YES.map((x) => <li key={x} className="!py-2.5">{x}</li>)}</ul></div>
          <div><h2>What it can’t</h2><ul className="rows mt-4">{NO.map((x) => <li key={x} className="!py-2.5">{x}</li>)}</ul><p className="mt-4 small">If your year has one of these, we’ll say so and stop. A wrong return is worse than no return.</p></div>
        </section>
        <section className="bg-[var(--ink)] text-[var(--paper)] mt-16 py-14"><div className="wide cols items-center"><h2 className="!text-[clamp(1.7rem,4.5vw,2.5rem)]">Your <span className="keep">W-2</span> never leaves your phone.</h2><div className="grid gap-3"><p>We read it right in your browser. It’s saved there too, locked with a passphrase only you know. There’s no account and no copy on our side, so there’s nothing here for anyone to steal.</p><Link className="link" href="/privacy">How that works, and what to watch for</Link></div></div></section>
        <section className="wide py-16 cols items-end"><div><h2>When you’re done, you get</h2><p className="mt-3">The real IRS forms filled in, a line-by-line guide for typing it into TaxSlayer, and a report on what you saved and why. You read it, you decide, you file.</p></div><div className="flex flex-wrap gap-3"><Link className="btn" href="/app">Start with my W-2</Link></div></section>
      </main>
      <footer className="border-t border-[var(--line)]"><div className="wide py-8 small soft grid gap-3"><p>TaxReturn IQ helps you prepare your own return. It isn’t a tax preparer, a law firm or part of the IRS, and it isn’t connected to TaxSlayer. No tax professional has reviewed it. You’re responsible for what you file.</p><p className="flex gap-6"><Link className="link" href="/rules">The rules we use</Link><Link className="link" href="/privacy">Privacy</Link></p></div></footer>
    </>
  );
}
