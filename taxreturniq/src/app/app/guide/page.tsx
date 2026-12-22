"use client";
import { useMemo, useState } from "react";
import { buildGuide, entryKey, GUIDE_BASIS } from "@/guide/taxslayer";
import { STAGE } from "@/questions/assemble";
import { guideReport } from "@/reports";
import { download, NeedPapers } from "@/ui/bits";
import { useStore } from "@/ui/store";

export default function Guide() {
  const s = useStore(), o = s.result, sections = useMemo(() => (o ? buildGuide(s.ctx, o.best) : []), [o, s.ctx]), [copied, setCopied] = useState("");
  if (!o) return <div className="wrap"><h1>Move it to TaxSlayer</h1><NeedPapers what="Your step-by-step guide" /></div>;
  const all = sections.flatMap((x) => x.entries.map((e) => entryKey(x, e))), done = all.filter((k) => s.data.marks[k]).length, open = s.stage !== "ready" && s.stage !== "finalized", firstOpen = sections.find((x) => x.entries.some((e) => !s.data.marks[entryKey(x, e)]))?.id;
  return (
    <div className="wrap grid gap-7">
      <div><h1>Move it to TaxSlayer</h1><p className="mt-2">Open TaxSlayer next to this page. Go down the list, tap a number to copy it, paste it in, and tick it off.</p></div>
      {open && <div className="note"><h3>{STAGE[s.stage]}</h3><p>{s.stage === "needs-review" ? "Part of this return needs a professional. This guide leaves that part out." : "Finish the open items first. Numbers here can still change."}</p></div>}
      <div className="sticky top-0 bg-[var(--paper)] py-2 z-10"><div className="meter" role="progressbar" aria-label="Entered in TaxSlayer" aria-valuenow={done} aria-valuemin={0} aria-valuemax={all.length}><i style={{ width: `${(done / Math.max(1, all.length)) * 100}%` }} /></div><p className="small soft mt-1">{done} of {all.length} entered</p></div>
      {sections.map((x) => {
        const left = x.entries.filter((e) => !s.data.marks[entryKey(x, e)]).length;
        return (
          <details key={x.id} open={x.id === firstOpen || undefined} className="border-t-2 border-[var(--ink)] pt-2">
            <summary className="!no-underline"><span className="row w-full"><h2>{x.title}</h2><span className="small soft font-normal">{left ? `${left} left` : "Done"}</span></span></summary>
            <p className="small mt-1">{x.path}{x.keyword && <> <span className="soft">or type <b>{x.keyword}</b> in the search box</span></>}</p>
            {x.note && <p className="note calm small mt-2">{x.note}</p>}
            <div className="rows mt-3">{x.entries.map((e) => { const k = entryKey(x, e), on = !!s.data.marks[k]; return (
              <div key={k} className="grid grid-cols-[auto_1fr_auto] gap-x-3 items-center">
                <input type="checkbox" className="size-6 accent-[var(--ink)]" checked={on} aria-label={`${e.field} entered`} onChange={(ev) => s.mark(k, ev.target.checked)} />
                <div><b>{e.field}</b>{e.why && <p className="small">{e.why}</p>}<p className="small soft">{e.source}. {e.status === "confirmed" ? "Confirmed by you." : e.status === "check" ? "Not confirmed yet." : ""}</p></div>
                <button className="btn small plain max-w-44 break-words" onClick={async () => { await navigator.clipboard?.writeText(e.value).catch(() => {}); setCopied(k); setTimeout(() => setCopied(""), 1400); }} aria-label={`Copy ${e.field}`}>{copied === k ? "Copied" : e.shown ?? e.value}</button>
              </div>); })}</div>
          </details>
        );
      })}
      <div className="small soft grid gap-2"><p>{GUIDE_BASIS}</p><p>We’re not connected to TaxSlayer, and they don’t endorse this app. There’s no supported way to send your return there for you.</p></div>
      <button className="btn plain justify-self-start" onClick={async () => download(await guideReport(s.ctx, sections), "2025-taxslayer-guide.pdf")}>Download the guide</button>
    </div>
  );
}
