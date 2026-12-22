import type { Metadata } from "next";
import Link from "next/link";
import { rulesFor, SUPPORTED_YEARS } from "@/tax/rules";
import { Rosette } from "@/ui/Guilloche";
export const metadata: Metadata = { title: "The rules we use" };
export default function Rules() {
  return (
    <>
      <header className="bar"><div className="wide"><Link className="brand" href="/"><Rosette />TaxReturn IQ</Link><Link className="link" href="/app">Open my return</Link></div></header>
      <main className="in"><div className="wrap">
        <h1>The rules we use</h1>
        <p className="mt-3">Every number in a return comes from a rule on this page, and every rule links to the IRS document it came from. If a year isn’t here, the app won’t do it. It never borrows another year’s numbers.</p>
        {SUPPORTED_YEARS.map((y) => { const p = rulesFor(y); return (
          <section key={y} className="mt-8"><h2>Tax year {y}</h2><p className="small soft mt-1">Rule set {p.version}. Checked against IRS documents on {p.verified}. No outside professional has reviewed it.</p>
            <div className="rows mt-4">{p.rules.map((r) => <details key={r.id} id={r.id}><summary>{r.title}</summary><div className="grid gap-2"><p>{r.what}</p><ul className="list-disc pl-5">{r.numbers.map((n) => <li key={n}>{n}</li>)}</ul><p className="small soft">Used on {r.form}. Source: <a className="underline" href={r.source.url} target="_blank" rel="noreferrer">{r.source.name}</a>. Version {r.version}, checked {r.verified}.</p></div></details>)}</div>
          </section>); })}
        <p className="mt-8 small">2026 isn’t ready. The IRS is still finishing those forms and instructions, so we haven’t loaded them.</p>
      </div></main>
    </>
  );
}
