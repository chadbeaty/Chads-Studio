"use client";
import { useState } from "react";
import { fieldFor, fillForms, formsIn, merge, type Filled } from "@/forms/fill";
import { KINDS } from "@/docs/types";
import { STAGE } from "@/questions/assemble";
import { GROUPS, openFields } from "@/questions/groups";
import { checklistReport, DRAFT, returnJson } from "@/reports";
import { fmt } from "@/tax/money";
import type { Line } from "@/tax/trace";
import { rule } from "@/tax/rules";
import { download, NeedPapers, outcome } from "@/ui/bits";
import { useStore } from "@/ui/store";

const MAIN = ["1040.1a", "1040.9", "1040.11a", "1040.12e", "1040.13b", "1040.15", "1040.16", "1040.19", "1040.24", "1040.25d", "1040.27a", "1040.28", "1040.29", "1040.33", "1040.34", "1040.37"];
export default function Forms() {
  const s = useStore(), o = s.result, [busy, setBusy] = useState(""), [err, setErr] = useState("");
  if (!o) return <div className="wrap"><h1>Your forms</h1><NeedPapers what="Your tax forms" /></div>;
  const r = o.best, L = r.ledger, list = formsIn(r), blocked = L.flags.some((f) => f.level === "block"), unfinished = s.stage !== "ready" && s.stage !== "finalized";
  const make = async (what: string, name: string, f: (all: Filled[]) => Promise<Uint8Array>) => {
    setBusy(what); setErr("");
    try { download(await f(await fillForms(r, async (file) => { const x = await fetch(`/irs/2025/${file}`); if (!x.ok) throw new Error(file); return x.arrayBuffer(); }, unfinished ? "DRAFT, NOT FINISHED. Do not file. Made with TaxReturn IQ." : DRAFT)), name); }
    catch { setErr("The forms didn’t come together. Check your connection and try again."); }
    setBusy("");
  };
  return (
    <div className="wrap grid gap-8">
      <div><h1>Your forms</h1><p className="mt-2">These are the real 2025 IRS forms, filled in with your numbers. You only need the ones listed here.</p></div>
      {blocked ? <div className="note"><h3>Don’t file these</h3><p>Part of your return needs a form we can’t do yet. Take these to a professional as a starting point.</p></div> : unfinished ? <div className="note"><h3>{STAGE[s.stage]}</h3><p>Some things are still open, so these numbers can change.</p></div> : <div className="note calm"><p>{DRAFT}</p></div>}
      <div className="grid gap-3 sm:grid-cols-2">
        <button className="btn" disabled={!!busy} onClick={() => make("all", "2025-federal-return.pdf", (a) => merge(a, "2025 federal return"))}>{busy === "all" ? "Filling them in…" : "Download the whole return"}</button>
        {list.length > 1 && <button className="btn plain" disabled={!!busy} onClick={() => make("sup", "2025-supporting-schedules.pdf", (a) => merge(a.slice(1), "2025 supporting schedules"))}>{busy === "sup" ? "Filling them in…" : "Just the extra schedules"}</button>}
      </div>
      {err && <p className="bad" role="alert">{err}</p>}
      <section><h2>What’s in it</h2><div className="rows mt-3">{list.map((f) => <div className="row" key={f.id}><span><b>{f.name}</b><br /><span className="small soft">{f.title}</span></span><button className="link small" disabled={!!busy} onClick={() => make(f.id, `2025-${f.id}.pdf`, async (a) => a.find((x) => x.id === f.id)!.bytes)}>{busy === f.id ? "Working…" : "Download"}</button></div>)}</div></section>
      <section><h2>The numbers that matter</h2><p className="small soft mt-1">Tap any line to see how we got it.</p><div className="rows mt-3">{MAIN.map((id) => L.lines.get(id)).filter((l): l is Line => !!l && (l.value !== 0 || ["1040.15", "1040.24"].includes(l.id))).map((l) => <Trace key={l.id} l={l} />)}</div><p className="mt-3"><b>{outcome(r.net)}</b></p></section>
      <section className="grid gap-3 justify-items-start"><h2>Other downloads</h2><button className="btn plain small" onClick={async () => download(await checklistReport(s.ctx, o), "2025-document-checklist.pdf")}>Document checklist</button><button className="btn plain small" onClick={() => download(returnJson(s.ctx, o, s.stage), "2025-return-data.json", "application/json")}>Return data for a professional</button></section>
    </div>
  );
}

function name(id: string) { const f = fieldFor(id); return f ? `${f.form.name}, line ${id.slice(f.form.prefix.length)}` : "Worksheet"; }
function Trace({ l, deep = 0 }: { l: Line; deep?: number }) {
  const s = useStore(), L = s.result!.best.ledger, src = l.rule ? rule(s.ctx.year, l.rule) : null;
  const label = (from: string) => {
    if (from.startsWith("doc:")) { const [id, box] = [from.slice(4).split(".")[0], from.slice(4).split(".").slice(1).join(".")], d = s.data.docs.find((x) => x.id === id), f = d && KINDS[d.kind].fields.find((x) => x.key === box); return d ? `${KINDS[d.kind].name}, ${d.fields.employer?.value || d.fields.payer?.value || d.fileName}${f?.box ? `, box ${f.box}` : ""}${f && d.fields[f.key] ? `: ${d.fields[f.key].value}` : ""}` : "One of your papers"; }
    const k = from.replace("answer:", ""), g = GROUPS.find((g) => g.show(s.ctx) && openFields(g, s.ctx).some((q) => q.key === k || q.key.startsWith(k) || k.endsWith(q.key))); return `Your answer${g ? `: ${g.title}` : ""}`;
  };
  return (
    <details>
      <summary className="!no-underline !font-normal"><span className="row w-full"><span><b>{l.label}</b><br /><span className="small soft">{name(l.id)}</span></span><span className="amt">{fmt(l.value)}</span></span></summary>
      <div className="pl-3 border-l-2 border-[var(--line)] grid gap-1 mt-1">
        {l.how && <p className="small">{l.how}</p>}
        {l.from.map((f) => { const x = L.lines.get(f); return x ? (x.value !== 0 ? (deep < 4 ? <Trace key={f} l={x} deep={deep + 1} /> : <p className="small" key={f}>{x.label}: {fmt(x.value)}</p>) : null) : <p className="small" key={f}>{label(f)}</p>; })}
        {src && <p className="small soft">{src.what} <a className="underline" href={src.source.url} target="_blank" rel="noreferrer">{src.source.name}</a></p>}
      </div>
    </details>
  );
}
