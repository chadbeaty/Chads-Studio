"use client";
import Link from "next/link";
import { savingsReport } from "@/reports";
import { done, visible } from "@/questions/groups";
import { fmt } from "@/tax/money";
import { rule } from "@/tax/rules";
import type { Finding } from "@/tax/optimize";
import { download, NeedPapers, outcome } from "@/ui/bits";
import { useStore } from "@/ui/store";

const EFFECT = { "lower-tax": "Lowers your tax", "bigger-refund": "Adds to your refund", planning: "For next year" };
export default function Savings() {
  const s = useStore(), o = s.result;
  if (!o) return <div className="wrap"><h1>Your savings</h1><NeedPapers what="What you’re saving" /></div>;
  const got = o.findings.filter((f) => f.status === "verified"), look = o.findings.filter((f) => f.status === "needs-review"), ask = visible(s.ctx).filter((g) => g.unlocks && !done(g, s.ctx)), notes = o.best.ledger.flags.filter((f) => !look.some((l) => l.id === f.id)), a = s.data.answers;
  const One = ({ f }: { f: Finding }) => { const r = f.rule ? rule(s.ctx.year, f.rule) : null; return <div><div className="row"><h3>{f.title}</h3><span className="amt text-lg">{f.worth ? fmt(f.worth) : ""}</span></div><p>{f.what}</p><p className="small soft">{f.worth ? EFFECT[f.effect] + ". " : ""}{f.next ?? f.forms.join(", ")}{r && <> <a className="underline" href={r.source.url} target="_blank" rel="noreferrer">See the rule</a></>}</p></div>; };
  const joint = o.best.input.status === "mfj", plans: Array<[string, string]> = [];
  // These are for the 2026 return, so they only show things a person can still act on. No amounts: the 2026 rules aren't loaded.
  if (o.best.input.w2.length && !o.best.input.ira.you.traditional) plans.push(["Think about an IRA for 2026", "You have until April 15, 2027 to put money in for 2026. A traditional IRA may lower that tax bill. Either kind may earn the saver’s credit if your income is low enough."]);
  if (o.best.net > 300000 * (joint ? 2 : 1)) plans.push(["Get your money during the year", "A big refund means a lot came out of each paycheck. A new W-4 at work can put more in your pocket now. The IRS has a free estimator at irs.gov/w4app."]);
  if (o.best.net < -100000) plans.push(["Avoid owing next year", "A new W-4 at work can take a little more out of each check. The IRS has a free estimator at irs.gov/w4app."]);
  if (a.paid?.includes("hsa")) plans.push(["Use payroll for your HSA", "Money that goes in through your paycheck also skips Social Security and Medicare tax."]);
  if (a.ot === "yes") plans.push(["Keep your last pay stub of 2026", "It shows your overtime. Make sure your 2026 W-2 lists it too."]);
  return (
    <div className="wrap grid gap-8">
      <div><h1>Your savings</h1><p className="mt-2">We worked your whole return <b>{o.runs}</b> ways. This is the best one your answers allow: <b>{outcome(o.best.net)}</b>.</p></div>
      <section><h2>Working for you</h2><p className="small soft mt-1">Each number is what you’d lose without it. They overlap, so they don’t add up to your refund.</p>{got.length ? <div className="rows mt-3">{got.map((f) => <One key={f.id} f={f} />)}</div> : <p className="mt-3">Just the standard deduction so far. It takes {fmt(o.best.ledger.get("ws.standard"))} off your income.</p>}</section>
      {ask.length > 0 && <section><h2>Could be more here</h2><p className="small soft mt-1">Answer these and we’ll know.</p><div className="rows mt-3">{ask.map((g) => <Link className="go" key={g.id} href={`/app/questions?g=${g.id}`}><b>{g.unlocks}</b><span className="small soft">{g.title}</span></Link>)}</div></section>}
      {look.length > 0 && <section><h2>Worth a second look</h2><div className="rows mt-3">{look.map((f) => <One key={f.id} f={f} />)}</div></section>}
      <section><h2>What we compared</h2><div className="rows mt-3">{o.scenarios.map((x) => <div key={x.id} className={x.chosen ? "bg-[var(--celadon)] px-3" : "px-3"}><div className="row"><b>{x.title}{x.chosen ? " (used)" : ""}</b><span className="amt">{x.allowed ? outcome(x.net) : "Not compared"}</span></div><p className="small soft">{x.why}</p></div>)}</div>{o.perThousand > 0 && <p className="mt-3">Right now, every extra $1,000 of deductions would be worth about {fmt(o.perThousand)} to you.</p>}</section>
      {notes.length > 0 && <section><h2>Good to know</h2><div className="rows mt-3">{notes.map((f) => <div key={f.id}><h3>{f.title}</h3><p>{f.detail}</p></div>)}</div></section>}
      {plans.length > 0 && <section><h2>For next year</h2><p className="small soft mt-1">None of this changes your 2025 return.</p><div className="rows mt-3">{plans.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></section>}
      <button className="btn plain justify-self-start" onClick={async () => download(await savingsReport(s.ctx, o, s.stage), "2025-savings-report.pdf")}>Download this report</button>
    </div>
  );
}
