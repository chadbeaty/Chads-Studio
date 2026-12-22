"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TaxDoc } from "@/docs/types";
import type { Q } from "@/questions/groups";
import { fmt, type Cents } from "@/tax/money";
import { useStore } from "./store";

export const outcome = (net: Cents) => (net >= 0 ? `${fmt(net)} refund` : `${fmt(-net)} owed`);
export function download(data: Uint8Array | Blob | string, name: string, type = "application/pdf") {
  const b = data instanceof Blob ? data : new Blob([data as BlobPart], { type }), url = URL.createObjectURL(b), a = document.createElement("a");
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function Ask({ q, value, set, error }: { q: Q; value: string; set: (v: string) => void; error?: string | null }) {
  const id = "q-" + q.key, [show, setShow] = useState(false), help = q.help && <p className="help" id={id + "-h"}>{q.help}</p>, err = error && <p className="bad" role="alert">{error}</p>;
  if (q.type === "yesno" || (q.type === "choice" && (q.options?.length ?? 0) <= 6)) {
    const opts: Array<[string, string]> = q.type === "yesno" ? [["yes", "Yes"], ["no", "No"]] : q.options!;
    return <fieldset className="field"><legend className="label font-semibold mb-2">{q.label}</legend>{help}<div className={"picks" + (q.type === "yesno" ? " two" : "")}>{opts.map(([v, l]) => <label className="pick" key={v}><input type="radio" name={id} checked={value === v} onChange={() => set(v)} />{l}</label>)}</div>{err}</fieldset>;
  }
  if (q.type === "checks") {
    const on = value.split(",").filter((x) => x && x !== "none");
    return <fieldset className="field"><legend className="label font-semibold mb-2">{q.label}</legend>{help}<div className="picks">{q.options!.map(([v, l]) => <label className="pick" key={v}><input type="checkbox" checked={on.includes(v)} onChange={(e) => set((e.target.checked ? [...on, v] : on.filter((x) => x !== v)).join(","))} />{l}</label>)}</div><p className="help">Leave them all blank if none fit.</p>{err}</fieldset>;
  }
  const common = { id, value, "aria-describedby": q.help ? id + "-h" : undefined, "aria-invalid": !!error, autoComplete: "off" };
  return (
    <div className="field">
      <label htmlFor={id}>{q.label}{q.optional && <span className="soft font-normal"> (optional)</span>}</label>{help}
      {q.type === "choice" ? <select {...common} onChange={(e) => set(e.target.value)}><option value="">Choose</option>{q.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        : q.type === "money" ? <div className="money"><input {...common} inputMode="decimal" onChange={(e) => set(e.target.value)} /></div>
        : q.type === "ssn" ? <div className="flex gap-2"><input {...common} type={show ? "text" : "password"} inputMode="numeric" maxLength={11} onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, 9))} /><button type="button" className="link small" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></div>
        : <input {...common} type={q.type === "date" ? "date" : "text"} inputMode={q.type === "number" ? "numeric" : undefined} onChange={(e) => set(e.target.value)} />}
      {err}
    </div>
  );
}

/** Shows the paper next to the numbers and points at the one being checked. */
export function Paper({ doc, page, spot }: { doc: TaxDoc; page: number; spot?: { x: number; y: number; w: number; h: number } | null }) {
  const { file } = useStore(), box = useRef<HTMLDivElement>(null), host = useRef<HTMLDivElement>(null), [state, setState] = useState<"wait" | "ok" | "none">("wait");
  const fileRef = useRef(file);
  useEffect(() => { fileRef.current = file; });
  useEffect(() => {
    let off = false;
    void (async () => {
      const b = await fileRef.current(doc.fileId).catch(() => null), m = await import("@/docs/read-file");
      if (!b) { if (!off) setState("none"); return; }
      try {
        const pdf = String.fromCharCode(...new Uint8Array(await b.slice(0, 5).arrayBuffer())) === "%PDF-";
        let c: HTMLCanvasElement;
        if (pdf) { const d = await m.openPdf(new Uint8Array(await b.arrayBuffer())), p = await d.getPage(page), v = p.getViewport({ scale: 1500 / p.getViewport({ scale: 1 }).width }); c = document.createElement("canvas"); c.width = v.width; c.height = v.height; await p.render({ canvas: c, viewport: v }).promise; await d.loadingTask.destroy(); }
        else c = await m.drawPhoto(b, doc.turn ?? 0, 1600);
        if (off) return;
        c.setAttribute("role", "img"); c.setAttribute("aria-label", `Page ${page} of ${doc.fileName}`);
        host.current?.replaceChildren(c); setState("ok");
      } catch { if (!off) setState("none"); }
    })();
    return () => { off = true; };
  }, [doc.fileId, doc.fileName, doc.turn, page]);
  const size = doc.sizes?.[page], at = spot && size ? { left: `${(spot.x / size[0]) * 100 - 0.6}%`, top: `${(spot.y / size[1]) * 100 - 0.5}%`, width: `${(spot.w / size[0]) * 100 + 1.2}%`, height: `${(spot.h / size[1]) * 100 + 1}%` } : null;
  useEffect(() => { const b = box.current; if (b && spot && size) b.scrollTo({ top: (spot.y / size[1]) * b.scrollHeight - b.clientHeight / 2, left: ((spot.x + spot.w / 2) / size[0]) * b.scrollWidth - b.clientWidth / 2, behavior: "smooth" }); }, [spot, size, state]);
  if (!doc.fileId) return null;
  return <div className="sheet" ref={box}>{state === "wait" && <p className="p-6 soft">Opening your paper…</p>}{state === "none" && <p className="p-6 soft">We can’t show this file.</p>}<div className="in"><div ref={host} />{at && state === "ok" && <div className="spot" style={at} />}</div></div>;
}
export const Back = ({ href, children }: { href: string; children: string }) => <Link href={href} className="link small mb-2">‹ {children}</Link>;
export function NeedPapers({ what }: { what: string }) {
  return <div className="mt-6 grid gap-4 justify-items-start"><p>{what} shows up once you’ve added and confirmed a W-2.</p><Link className="btn" href="/app/documents">Add your W-2</Link></div>;
}
