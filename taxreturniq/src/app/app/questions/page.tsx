"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { GROUPS, ids, invalid, nextGroup, openFields, type Answers, type Group, type Q } from "@/questions/groups";
import { rule } from "@/tax/rules";
import { Ask, Back } from "@/ui/bits";
import { newId, useStore } from "@/ui/store";

export default function Page() { return <Suspense><Pick /></Suspense>; }
function Pick() {
  const q = useSearchParams(), s = useStore(), g = GROUPS.find((x) => x.id === q.get("g")) ?? nextGroup(s.ctx);
  return g ? <Form key={g.id} g={g} edit={q.get("edit") === "1"} /> : <div className="wrap"><Back href="/app">Your return</Back><h1>No questions left</h1></div>;
}
const PREFIX: Record<string, string> = { deps: "dep", providers: "prov", students: "st", cars: "car", others: "oth" };
function Form({ g, edit }: { g: Group; edit: boolean }) {
  const s = useStore(), router = useRouter(), [draft, setDraft] = useState<Answers>({}), [tried, setTried] = useState(false), [gone, setGone] = useState<string[]>([]), top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { top.current?.focus(); scrollTo(0, 0); }, []);
  const merged: Answers = { ...s.data.answers, ...draft }, ctx = { ...s.ctx, a: merged }, src = g.rule ? rule(ctx.year, g.rule) : null;
  const val = (q: Q) => draft[q.key] ?? s.data.answers[q.key] ?? q.start ?? "", put = (k: string, v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const final = (q: Q) => (q.type === "checks" ? val(q) || "none" : val(q).trim()), err = (q: Q) => (tried ? invalid(q, final(q)) : null), items = g.list ? ids(merged, g.list.key) : [];
  const add = () => { const id = newId(), last = g.id === "deps" ? merged["you.last"] ?? "" : ""; setDraft((d) => ({ ...d, [g.list!.key]: [...items, id].join(","), ...(last ? { [`dep.${id}.last`]: last } : {}) })); };
  const drop = (id: string) => { setGone((x) => [...x, `${PREFIX[g.list!.key]}.${id}.`]); put(g.list!.key, items.filter((x) => x !== id).join(",")); };
  const submit = (none = false) => {
    setTried(true);
    const fields = openFields(g, none ? { ...ctx, a: { ...merged, [g.list!.key]: "" } } : ctx);
    if (fields.some((q) => invalid(q, final(q)))) { setTimeout(() => document.querySelector(".bad")?.scrollIntoView({ block: "center", behavior: "smooth" })); return; }
    if (g.list && !items.length && !none) return;
    const out: Answers = Object.fromEntries(fields.map((q) => [q.key, final(q)]));
    if (g.list) out[g.list.key] = none ? "none" : items.join(",");
    const after = { ...s.ctx, a: { ...s.data.answers, ...out } };
    s.answer(out, gone);
    const next = edit ? undefined : nextGroup(after);
    router.push(next && !after.docs.some((d) => d.status === "check") ? `/app/questions?g=${next.id}` : "/app");
  };
  return (
    <div className="wrap">
      <Back href="/app">Your return</Back>
      <h1 ref={top} tabIndex={-1} className="outline-none">{g.title}</h1>
      <p className="mt-2 mb-1">{g.why}</p>
      {src && <details className="mb-5"><summary className="small">What’s the rule?</summary><p className="small">{src.what} <a className="underline" href={src.source.url} target="_blank" rel="noreferrer">{src.source.name}</a></p></details>}
      <form className="grid gap-7 mt-5" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
        {g.fields(ctx).map((q) => <Ask key={q.key} q={q} value={val(q)} set={(v) => put(q.key, v)} error={err(q)} />)}
        {g.list && items.map((id, n) => <fieldset key={id} className="grid gap-6 border-t-2 border-[var(--ink)] pt-4"><legend className="vh">{g.list!.one} {n + 1}</legend><div className="row"><h2>{g.list!.one} {n + 1}</h2><button type="button" className="link small" onClick={() => drop(id)}>Remove</button></div>{g.list!.fields(ctx, id).map((q) => <Ask key={q.key} q={q} value={val(q)} set={(v) => put(q.key, v)} error={err(q)} />)}</fieldset>)}
        {g.list && <button type="button" className="btn plain" onClick={add}>{items.length ? g.list.add.replace(/^Add an? /, "Add another ") : g.list.add}</button>}
        {g.list && !items.length ? <button type="button" className="btn" onClick={() => submit(true)}>{g.list.none ?? "None to add"}</button> : <button className="btn">Save and continue</button>}
      </form>
    </div>
  );
}
