"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { KINDS, type DocKind, type FieldSpec, type TaxDoc } from "@/docs/types";
import { OWNED } from "@/questions/assemble";
import { married } from "@/questions/groups";
import { parseMoney } from "@/tax/money";
import { Back, Paper } from "@/ui/bits";
import { recheck, shaky, useStore, YEAR } from "@/ui/store";

export default function Page() { return <Suspense><Pick /></Suspense>; }
function Pick() {
  const id = useSearchParams().get("id"), s = useStore(), d = s.data.docs.find((x) => x.id === id);
  if (!d) return <div className="wrap"><Back href="/app/documents">Papers</Back><p>That paper isn’t here anymore.</p></div>;
  return <Review key={d.id + d.kind} saved={d} />;
}
function Review({ saved }: { saved: TaxDoc }) {
  const s = useStore(), router = useRouter(), [d, setD] = useState(saved), [spot, setSpot] = useState<string | null>(null), [tried, setTried] = useState(false), [drop, setDrop] = useState(false);
  const spec = KINDS[d.kind], blank = d.how === "typed", joint = married(s.ctx) && OWNED.has(d.kind), wrongYear = !!d.year && d.year !== YEAR && d.kind !== "prior-1040";
  // Decided once, so a box doesn't jump while someone types in it.
  const [shown] = useState(() => new Set(spec.fields.filter((f) => f.key1 || saved.fields[f.key]?.value || blank || (f.type === "text" && f.key !== "tin")).map((f) => f.key)));
  const main = spec.fields.filter((f) => shown.has(f.key)), extra = spec.fields.filter((f) => !main.includes(f));
  const set = (k: string, value: string) => setD((x) => { const fields = { ...x.fields }; if (value === "") delete fields[k]; else fields[k] = { ...fields[k], value, confidence: 1, by: "typed", note: undefined }; return recheck({ ...x, fields }); });
  const wrong = (f: FieldSpec): string | null => { const v = d.fields[f.key]?.value; if (!v) return f.key1 ? (f.type === "yes" ? null : f.type === "money" ? "Enter 0 if this box is blank" : "Needed") : null; if (f.type === "money" && parseMoney(v) === null) return "Enter a dollar amount"; if (shaky(d.fields[f.key])) return "Check this one"; return null; };
  const open = spec.fields.filter((f) => wrong(f)), ok = !open.length && d.kind !== "unknown" && (!joint || d.ownerKnown) && !wrongYear;
  const point = spot && d.fields[spot]?.at ? d.fields[spot] : null, page = point?.page ?? d.pages[0] ?? 1;
  const confirm = () => { setTried(true); if (!ok) { setTimeout(() => document.querySelector(".box.look, .box .bad, fieldset .bad, .note")?.scrollIntoView({ block: "center", behavior: "smooth" })); return; } s.confirmDoc(d); router.push("/app"); };
  const row = (f: FieldSpec) => {
    const v = d.fields[f.key], look = shaky(v), bad = tried || look ? wrong(f) : null, id = "f-" + f.key;
    return (
      <div className={"box" + (look ? " look" : "")} key={f.key} onFocusCapture={() => setSpot(f.key)}>
        <label htmlFor={id} className="font-semibold">{f.box && <span className="soft font-normal">Box {f.box} </span>}{f.label}</label>{f.help && <p className="help">{f.help}</p>}
        {f.type === "yes" ? <label className="pick"><input id={id} type="checkbox" checked={v?.value === "yes"} onChange={(e) => set(f.key, e.target.checked ? "yes" : "")} />{v?.value === "yes" ? "Checked" : "Not checked"}</label>
          : f.type === "money" ? <div className="money"><input id={id} inputMode="decimal" autoComplete="off" value={v?.value ?? ""} onChange={(e) => set(f.key, e.target.value)} aria-invalid={!!bad} /></div>
          : <input id={id} autoComplete="off" value={v?.value ?? ""} onChange={(e) => set(f.key, f.type === "code" ? e.target.value.toUpperCase().slice(0, 2) : e.target.value)} aria-invalid={!!bad} />}
        {look ? <div className="flex flex-wrap items-center justify-between gap-2"><p className="small">{v?.note ?? "We’re not sure we read this right."}</p><button className="btn small plain" onClick={() => set(f.key, v!.value)}>It’s right</button></div> : bad && <p className="bad">{bad}</p>}
      </div>
    );
  };
  return (
    <div className="wide">
      <Back href="/app/documents">Papers</Back>
      <h1>{d.kind === "unknown" ? "What is this?" : `Check your ${spec.name}`}</h1>
      <p className="mt-2 mb-5">{d.kind === "unknown" ? "We couldn’t tell. Pick what it is, then fill in the boxes." : blank ? "Copy the boxes from your paper." : "Make sure each number matches the paper. Tap one to see where it came from."}</p>
      <div className="split">
        {d.fileId ? <div className="stick mb-5"><Paper doc={d} page={page} spot={point?.at} /></div> : <div className="hidden" />}
        <div className="grid gap-5">
          {d.problems.map((p) => <p className="note" key={p}>{p}</p>)}
          {wrongYear && <div className="note"><h3>This looks like a {d.year} form</h3><p>This return only uses 2025 papers.</p><button className="link" onClick={() => setD({ ...d, year: YEAR })}>It really says 2025</button></div>}
          {spec.outside && <div className="note"><h3>We can’t do this one yet</h3><p>{spec.outside}</p></div>}
          {joint && <fieldset className="field"><legend className="font-semibold mb-2">Whose is it?</legend><div className="picks two !max-w-none">{(["you", "spouse"] as const).map((o) => <label className="pick" key={o}><input type="radio" name="owner" checked={!!d.ownerKnown && d.owner === o} onChange={() => setD({ ...d, owner: o, ownerKnown: true })} />{s.data.answers[o + ".first"] || (o === "you" ? "You" : "Spouse")}</label>)}</div>{tried && !d.ownerKnown && <p className="bad">Pick one</p>}</fieldset>}
          <div>{main.map(row)}</div>
          {extra.length > 0 && <details><summary>Show {extra.length} blank {extra.length === 1 ? "box" : "boxes"}</summary><div>{extra.map(row)}</div></details>}
          <div className="grid gap-2">
            {tried && !ok && <p className="bad" role="alert">{wrongYear ? "Fix the year or set this aside." : d.kind === "unknown" ? "Pick what this is first." : `${open.length || 1} ${open.length > 1 ? "boxes still need" : "box still needs"} a look.`}</p>}
            {d.kind !== "unknown" && <button className="btn" onClick={confirm}>{d.status === "confirmed" ? "Save changes" : "These numbers are right"}</button>}
            {d.status !== "set-aside" ? <button className="link justify-self-start" onClick={() => { s.saveDoc({ ...d, status: "set-aside" }); router.push("/app/documents"); }}>Set aside and don’t count it</button> : <button className="link justify-self-start" onClick={() => { s.saveDoc({ ...d, status: "check" }); setD({ ...d, status: "check" }); }}>Count it again</button>}
          </div>
          <details open={d.kind === "unknown"}><summary>It’s a different form</summary><select aria-label="Kind of form" value={d.kind} onChange={(e) => { const next = { ...d, kind: e.target.value as DocKind, fields: {}, problems: [], status: "check" as const }; s.saveDoc(next); }}>{(Object.keys(KINDS) as DocKind[]).map((k) => <option key={k} value={k}>{KINDS[k].name}{k === "unknown" ? "" : `: ${KINDS[k].what}`}</option>)}</select></details>
          <details><summary>Delete</summary><div className="grid gap-2 justify-items-start">{d.fileId && <><p className="small">Delete just the picture and keep the numbers, or delete both.</p><button className="btn small plain" onClick={() => { s.dropFile(d); setD({ ...d, fileId: "" }); }}>Delete the picture</button></>}{drop ? <button className="btn small" onClick={() => { s.removeDoc(d.id); router.push("/app/documents"); }}>Yes, delete it all</button> : <button className="btn small plain" onClick={() => setDrop(true)}>Delete this paper</button>}</div></details>
        </div>
      </div>
    </div>
  );
}
