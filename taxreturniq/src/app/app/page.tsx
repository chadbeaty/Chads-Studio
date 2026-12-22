"use client";
import Link from "next/link";
import { useState } from "react";
import { missingDocs, STAGE } from "@/questions/assemble";
import { visible, used } from "@/questions/groups";
import { fmt } from "@/tax/money";
import { STATUS_NAME } from "@/tax/rules";
import { Check } from "@/ui/Check";
import { useStore } from "@/ui/store";

export default function Home() {
  const { ctx, result, todos, stage, data, finalize, reading } = useStore(), [read, setRead] = useState(false), next = todos[0], rest = todos.slice(1), a = data.answers;
  const steps = visible(ctx).length + data.docs.length + (used(ctx).length ? 0 : 1), left = todos.length, r = result?.best, blocks = r?.ledger.flags.filter((f) => f.level === "block") ?? [], miss = missingDocs(ctx);
  return (
    <div className="wrap grid gap-7">
      <h1>{a["you.first"] ? `${a["you.first"].split(" ")[0]}’s 2025 return` : "Your 2025 return"}</h1>
      <Check live name={[a["you.first"], a["you.last"]].filter(Boolean).join(" ")} net={r ? r.net : null} memo={r ? `2025 federal, ${STATUS_NAME[r.input.status].toLowerCase()}` : "2025 federal return"} status={r && left ? "Early estimate" : STAGE[stage]} />
      {blocks.length > 0 && <div className="note"><h3>This one needs a professional</h3><p>The number above leaves something out, so don’t file from it.</p><ul className="list-disc pl-5 mt-1">{blocks.map((b) => <li key={b.id}><b>{b.title}.</b> {b.detail}</li>)}</ul></div>}
      {reading ? <section className="next" role="status"><h2>{reading}</h2><p>One moment.</p></section> : next ? <section className="next"><p className="small">Next</p><h2>{next.title}</h2><p>{next.detail}</p><Link className="btn" href={next.href} data-testid="next">{next.id === "add" ? "Add it" : next.id.startsWith("q-") ? "Answer this" : "Check it"}</Link></section>
        : stage === "finalized" ? <section className="next"><h2>You’ve signed off on these numbers</h2><p>It still isn’t filed. Next, copy it into TaxSlayer.</p><Link className="btn" href="/app/guide">Open the guide</Link></section>
        : stage === "ready" ? <section className="next"><h2>Read it over</h2><p>Every question is answered. Look through the forms and make sure everything’s right.</p><Link className="btn" href="/app/forms">See the forms</Link></section> : null}
      <div><div className="meter" role="progressbar" aria-label="Progress" aria-valuenow={Math.round(((steps - left) / Math.max(1, steps)) * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${Math.max(3, ((steps - left) / Math.max(1, steps)) * 100)}%` }} /></div><p className="small soft mt-2">{left ? `${left} ${left === 1 ? "thing" : "things"} left` : "Everything’s answered"}</p></div>
      {rest.length > 0 && <section><h2>After that</h2><div className="rows mt-3">{rest.slice(0, 6).map((t) => <Link className="go" key={t.id} href={t.href}><b>{t.title}</b></Link>)}</div>{rest.length > 6 && <p className="small soft mt-2">And {rest.length - 6} more.</p>}</section>}
      {miss.length > 0 && used(ctx).length > 0 && <section><h2>Papers to look for</h2><div className="rows mt-3">{miss.map((m) => <div key={m.kind}><b>{m.kind}</b><p className="small soft">{m.why}</p></div>)}</div></section>}
      {r && a.filed && <Late filed={a.filed === "yes"} net={r.net} />}
      {(stage === "ready" || stage === "finalized") && r && <section className="grid gap-3"><h2>Sign off</h2><p className="small">Signing off marks these numbers as yours. It doesn’t file anything. If you change an answer, you’ll be asked again.</p><label className="pick"><input type="checkbox" checked={stage === "finalized" || read} disabled={stage === "finalized"} onChange={(e) => setRead(e.target.checked)} />I read the forms and they’re right as far as I know</label>{stage === "finalized" ? <button className="link justify-self-start" onClick={() => finalize(false)}>Take it back</button> : <button className="btn justify-self-start" disabled={!read} onClick={() => finalize(true)}>Mark as final</button>}</section>}
      {used(ctx).length > 0 && <section><h2>Change an answer</h2><div className="rows mt-3">{visible(ctx).filter((g) => !todos.some((t) => t.id === "q-" + g.id)).map((g) => <Link className="go" key={g.id} href={`/app/questions?g=${g.id}&edit=1`}><b>{g.title}</b></Link>)}</div></section>}
    </div>
  );
}
function Late({ filed, net }: { filed: boolean; net: number }) {
  return (
    <div className="note calm">
      {filed ? <><h3>You already filed for 2025</h3><p>Compare this with the return you sent, line by line. If yours paid less, an amended return (Form 1040-X) may get you the difference. Have someone check it first. Don’t file a second original return.</p></>
        : net >= 0 ? <><h3>The deadline has passed, but you’re owed money</h3><p>The IRS doesn’t charge a late penalty when you’re due a refund. You usually have three years from the due date to claim it. E-filing normally shuts down from late November until January, so you may have to mail it or wait.</p></>
        : <><h3>File and pay soon</h3><p>Payment was due April 15, 2026. The {fmt(-net)} here doesn’t include penalties or interest. The IRS will bill you for those, and they grow each month.</p></>}
      <p className="small mt-1"><a className="underline" href="https://www.irs.gov/filing/past-due-tax-returns" target="_blank" rel="noreferrer">IRS page on past-due returns</a></p>
    </div>
  );
}
