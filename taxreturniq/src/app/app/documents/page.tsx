"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { KINDS, type DocKind } from "@/docs/types";
import { unsure } from "@/questions/assemble";
import { useStore } from "@/ui/store";

export default function Papers() {
  const s = useStore(), router = useRouter(), [over, setOver] = useState(false), [kind, setKind] = useState<DocKind | "">("");
  const add = async (l: FileList | null) => { const files = l ? [...l] : []; if (!files.length) return; const made = await s.addFiles(files); if (made.length === 1) router.push(`/app/documents/check?id=${made[0].id}`); };
  return (
    <div className="wrap grid gap-7">
      <div><h1>Your papers</h1><p className="mt-2">Add every tax form you got for 2025. PDFs read best. Clear photos work too.</p></div>
      {s.reading ? <div className="drop busy" role="status"><b>{s.reading}</b><span className="small">Photos can take up to a minute.</span></div> : (
        <div className="grid gap-3">
          <label className={"drop" + (over ? " over" : "")} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void add(e.dataTransfer.files); }}>
            <b className="text-lg">Choose a PDF or photo</b><span className="small soft">W-2, 1099, 1098 and more. PDF, JPG or PNG.</span>
            <input className="vh" type="file" multiple accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" onChange={(e) => { void add(e.target.files).finally(() => { e.target.value = ""; }); }} data-testid="files" />
          </label>
          <label className="btn plain sm:hidden">Take a photo<input className="vh" type="file" accept="image/*" capture="environment" onChange={(e) => { void add(e.target.files).finally(() => { e.target.value = ""; }); }} /></label>
          <p className="small soft">They’re read right here on your device. Nothing gets uploaded.</p>
        </div>
      )}
      {s.data.docs.length > 0 && <div className="rows">{s.data.docs.map((d) => { const n = unsure(d); return <Link className="go" key={d.id} href={`/app/documents/check?id=${d.id}`}><b>{KINDS[d.kind].name}{d.fields.employer?.value || d.fields.payer?.value ? `, ${d.fields.employer?.value || d.fields.payer?.value}` : ""}</b><span className="small" style={{ color: d.status === "check" ? "var(--serial)" : "var(--soft)" }}>{d.status === "confirmed" ? (d.year && d.year !== 2025 && d.kind !== "prior-1040" ? `From ${d.year}. Not used.` : "Confirmed") : d.status === "set-aside" ? "Set aside. Not counted." : n ? `${n} to look at closely` : "Ready to confirm"}</span></Link>; })}</div>}
      <details><summary>Type one in instead</summary><div className="flex flex-wrap gap-3 mt-2"><select aria-label="Kind of form" className="!w-auto grow" value={kind} onChange={(e) => setKind(e.target.value as DocKind)}><option value="">Which form is it?</option>{(Object.keys(KINDS) as DocKind[]).filter((k) => k !== "unknown").map((k) => <option key={k} value={k}>{KINDS[k].name}: {KINDS[k].what}</option>)}</select><button className="btn" disabled={!kind} onClick={() => router.push(`/app/documents/check?id=${s.addTyped(kind as DocKind).id}`)}>Start</button></div></details>
    </div>
  );
}
