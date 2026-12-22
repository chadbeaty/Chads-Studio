"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { checks, duplicateOf } from "@/docs/extract";
import { SURE, type Field, type TaxDoc } from "@/docs/types";
import { assemble, seed, stageOf, todos, type Stage, type Todo } from "@/questions/assemble";
import { ids, used, type Answers, type Ctx } from "@/questions/groups";
import { optimize, type Optimized } from "@/tax/optimize";
import { changePass, createHeader, newRecoveryKey, open, pack, seal, toBytes, toText, unlock, unpack, type Header, type Sealed } from "@/vault/crypto";
import { db } from "@/vault/db";

export const YEAR = 2025;
const IDLE = 15 * 60_000;
interface Data { v: 1; answers: Answers; docs: TaxDoc[]; marks: Record<string, true>; finalizedAt?: string; backedUp?: string }
const EMPTY: Data = { v: 1, answers: {}, docs: [], marks: {} };
type Phase = "loading" | "new" | "locked" | "open" | "busy";
interface Backup { format: "taxreturniq-backup/1"; header: Header; sealed: Record<string, Sealed> }

interface Store {
  phase: Phase; sample: boolean; data: Data; ctx: Ctx; result: Optimized | null; todos: Todo[]; stage: Stage; reading: string | null; problem: string | null; wasLocked: boolean;
  create(pass: string, recovery: string): Promise<void>; unlock(secret: string, how: "pass" | "recovery", next?: string): Promise<boolean>; lock(): void; startSample(): Promise<void>;
  answer(patch: Answers, drop?: string[]): void; addFiles(files: File[]): Promise<TaxDoc[]>; addTyped(kind: TaxDoc["kind"]): TaxDoc; saveDoc(d: TaxDoc): void; confirmDoc(d: TaxDoc): void; removeDoc(id: string): void; file(id: string): Promise<Blob | null>; dropFile(d: TaxDoc): void;
  mark(key: string, on: boolean): void; finalize(on: boolean): void; backup(): Promise<Blob>; restore(f: File): Promise<string | null>; setPass(old: string, next: string): Promise<boolean>; wipe(): Promise<void>; clearProblem(): void;
}
const Context = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Context); if (!s) throw new Error("Store missing"); return s; };
export const newId = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(36).padStart(2, "0")).join("");

export function StoreProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("loading"), [data, setData] = useState<Data>(EMPTY), [sample, setSample] = useState(false), [reading, setReading] = useState<string | null>(null), [problem, setProblem] = useState<string | null>(null), [wasLocked, setWasLocked] = useState(false);
  const key = useRef<CryptoKey | null>(null), header = useRef<Header | null>(null), memory = useRef(new Map<string, Blob>()), queue = useRef<Promise<unknown>>(Promise.resolve()), latest = useRef<Data>(EMPTY), release = useRef<(() => void) | null>(null);

  useEffect(() => { db.header().then((h) => { header.current = h ?? null; setPhase(h ? "locked" : "new"); }, () => { setProblem("This browser won’t let the app save anything. Private windows sometimes do that. Try a normal window."); setPhase("new"); }); }, []);

  /** Only one tab may hold the return open, so two tabs can't overwrite each other. */
  const claim = useCallback(async () => {
    if (!navigator.locks) return true;
    return new Promise<boolean>((ok) => { void navigator.locks.request("taxreturniq", { ifAvailable: true }, (l) => { if (!l) { ok(false); return; } ok(true); return new Promise<void>((r) => { release.current = r; }); }); });
  }, []);

  const save = useCallback((next: Data) => {
    latest.current = next; setData(next);
    const k = key.current;
    if (!k) return;
    queue.current = queue.current.then(async () => { if (latest.current === next) await db.put("return", await seal(k, "return", toBytes(JSON.stringify(next)))); }).catch(() => setProblem("Your last change didn’t save. Free up space on this device, then try again."));
  }, []);
  const change = useCallback((f: (d: Data) => Data) => { const d = latest.current, n = f(d); save({ ...n, finalizedAt: undefined }); }, [save]);

  const close = useCallback((idle: boolean) => {
    void queue.current.finally(() => {
      key.current = null; memory.current.clear(); latest.current = EMPTY; setData(EMPTY); setSample(false); release.current?.(); release.current = null; setWasLocked(idle); setPhase(header.current ? "locked" : "new");
      void import("@/docs/read-file").then((m) => m.closeReader());
    });
  }, []);
  useEffect(() => {
    if (phase !== "open" || sample) return;
    let last = Date.now();
    const touch = () => { last = Date.now(); }, look = () => { if (Date.now() - last > IDLE) close(true); }, t = setInterval(look, 20_000), events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => addEventListener(e, touch, { passive: true })); document.addEventListener("visibilitychange", look);
    return () => { clearInterval(t); events.forEach((e) => removeEventListener(e, touch)); document.removeEventListener("visibilitychange", look); };
  }, [phase, sample, close]);

  const ctx = useMemo<Ctx>(() => ({ a: data.answers, docs: data.docs, year: YEAR }), [data.answers, data.docs]);
  const result = useMemo(() => {
    if (phase !== "open" || !used(ctx).length) return null;
    try { const { input, statuses } = assemble(ctx); return optimize(input, statuses); } catch { return null; }
  }, [ctx, phase]);
  const list = useMemo(() => todos(ctx), [ctx]), stage = stageOf(ctx, result?.best.ledger.flags ?? [], data.finalizedAt);

  const putFile = async (id: string, b: Blob) => { if (sample || !key.current) memory.current.set(id, b); else await db.put("file:" + id, await seal(key.current, "file:" + id, new Uint8Array(await b.arrayBuffer()))); };
  const ready = (d: Data, k: CryptoKey | null, isSample: boolean) => { key.current = k; latest.current = d; setData(d); setSample(isSample); setPhase("open"); if (k) void navigator.storage?.persist?.(); };

  const addFiles: Store["addFiles"] = async (files) => {
    const made: TaxDoc[] = [];
    const { readFile, CantRead } = await import("@/docs/read-file");
    setProblem(null);
    for (const f of files) {
      try {
        if (f.size > 25 * 1024 * 1024) throw new CantRead(`${f.name} is over 25 MB. Send just the pages with the forms.`);
        setReading("Opening " + f.name);
        const r = await readFile(f, setReading), fileId = newId(), blob = new Blob([await f.arrayBuffer()], { type: f.type });
        await putFile(fileId, blob);
        const base = { fileId, fileName: f.name, owner: "you" as const, status: "check" as const, how: r.how, sizes: r.sizes, turn: r.turn, addedAt: new Date().toISOString() };
        const docs: TaxDoc[] = r.reads.length ? r.reads.map((x) => ({ ...base, id: newId(), kind: x.kind, year: x.year, pages: x.pages, fields: x.fields, problems: x.problems, ...guessOwner(x.names, latest.current.answers) })) : [{ ...base, id: newId(), kind: "unknown", pages: [1], fields: {}, problems: [] }];
        for (const d of docs) { const twin = duplicateOf(d, [...latest.current.docs, ...made]); if (twin) d.problems.push(`This looks the same as a form you already added (${twin.fields.employer?.value || twin.fields.payer?.value || twin.fileName}). Set one aside so it isn’t counted twice.`); made.push(d); }
      } catch (e) { setProblem(e instanceof CantRead ? e.message : `We couldn’t read ${f.name}. You can type the numbers in instead.`); }
    }
    setReading(null);
    if (made.length) change((d) => ({ ...d, docs: [...d.docs, ...made] }));
    return made;
  };
  const putDoc = (d: TaxDoc) => change((x) => ({ ...x, docs: x.docs.map((o) => (o.id === d.id ? d : o)) }));

  const store: Store = {
    phase, sample, data, ctx, result, todos: list, stage, reading, problem, wasLocked, clearProblem: () => setProblem(null),
    async create(pass, recovery) { if (!(await claim())) { setProblem("Your return is open in another tab. Close that one first."); return; } const { header: h, key: k } = await createHeader(pass, recovery); await db.replace(h, { return: await seal(k, "return", toBytes(JSON.stringify(EMPTY))) }); header.current = h; ready(EMPTY, k, false); },
    async unlock(secret, how, next) {
      let h = header.current; if (!h) return false;
      const k = await unlock(h, secret, how); if (!k) return false;
      if (!(await claim())) { setProblem("Your return is open in another tab. Close that one first."); return true; }
      if (next) { h = (await changePass(h, secret, how, next)) ?? h; await db.setHeader(h); header.current = h; }
      const s = await db.get("return");
      ready(s ? (JSON.parse(toText(await open(k, "return", s))) as Data) : EMPTY, k, false); return true;
    },
    lock: () => close(false),
    async startSample() {
      const { SAMPLE } = await import("./sample");
      ready({ ...EMPTY, answers: SAMPLE }, null, true);
      const b = await (await fetch("/sample/w2.pdf")).blob();
      await addFiles([new File([b], "made-up-w2.pdf", { type: "application/pdf" })]);
    },
    answer: (patch, drop = []) => change((d) => ({ ...d, answers: { ...Object.fromEntries(Object.entries(d.answers).filter(([k]) => !drop.some((p) => k.startsWith(p)))), ...patch } })),
    addFiles,
    addTyped(kind) { const d: TaxDoc = { id: newId(), fileId: "", fileName: "", kind, year: YEAR, owner: "you", pages: [], fields: {}, status: "check", problems: [], how: "typed", addedAt: new Date().toISOString() }; change((x) => ({ ...x, docs: [...x.docs, d] })); return d; },
    saveDoc: putDoc,
    confirmDoc(d) { change((x) => ({ ...x, answers: { ...x.answers, ...seed(d, x.answers) }, docs: x.docs.map((o) => (o.id === d.id ? { ...d, status: "confirmed" } : o)) })); },
    removeDoc(id) {
      const d = latest.current.docs.find((x) => x.id === id), last = d?.fileId && latest.current.docs.filter((x) => x.fileId === d.fileId).length === 1;
      if (last) { memory.current.delete(d.fileId); if (key.current) void db.remove("file:" + d.fileId); }
      change((x) => { const answers = { ...x.answers }; for (const k of ["students", "providers"]) if (ids(answers, k).includes(id)) { const left = ids(answers, k).filter((i) => i !== id).join(","); if (left) answers[k] = left; else delete answers[k]; } for (const k of Object.keys(answers)) if (k.split(".")[1] === id) delete answers[k]; return { ...x, answers, docs: x.docs.filter((o) => o.id !== id) }; });
    },
    async file(id) { const m = memory.current.get(id); if (m) return m; if (!key.current) return null; const s = await db.get("file:" + id); return s ? new Blob([await open(key.current, "file:" + id, s)]) : null; },
    dropFile(d) { memory.current.delete(d.fileId); if (key.current) void db.remove("file:" + d.fileId); save({ ...latest.current, docs: latest.current.docs.map((o) => (o.fileId === d.fileId ? { ...o, fileId: "" } : o)) }); },
    mark: (k, on) => save({ ...latest.current, marks: on ? { ...latest.current.marks, [k]: true } : Object.fromEntries(Object.entries(latest.current.marks).filter(([x]) => x !== k)) }),
    finalize: (on) => save({ ...latest.current, finalizedAt: on ? new Date().toISOString() : undefined }),
    async backup() { save({ ...latest.current, backedUp: new Date().toISOString() }); await queue.current; const h = header.current; if (!h) throw new Error("Nothing to back up"); return new Blob([pack({ format: "taxreturniq-backup/1", header: h, sealed: await db.all() } satisfies Backup)], { type: "application/json" }); },
    async restore(f) {
      try { const b = unpack<Backup>(await f.text()); if (b.format !== "taxreturniq-backup/1" || !b.header?.byPass || !b.sealed?.return) throw 0; await db.replace(b.header, b.sealed); header.current = b.header; setPhase("locked"); return null; }
      catch { return "That isn’t a TaxReturn IQ backup file."; }
    },
    async setPass(old, next) { const h = header.current && (await changePass(header.current, old, "pass", next)); if (!h) return false; await db.setHeader(h); header.current = h; return true; },
    async wipe() { await queue.current; await db.wipe(); header.current = null; close(false); },
  };
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

function guessOwner(names: string, a: Answers): Partial<TaxDoc> {
  if (a.marital !== "married") return {};
  const on = (o: string) => { const f = a[o + ".first"]?.toLowerCase().split(" ")[0]; return !!f && f.length > 1 && names.includes(f); };
  return on("you") !== on("spouse") ? { owner: on("you") ? "you" : "spouse", ownerKnown: true } : {};
}
export const recheck = (d: TaxDoc): TaxDoc => { const fields = Object.fromEntries(Object.entries(d.fields).map(([k, f]) => [k, { ...f }])); return { ...d, fields, problems: [...d.problems.filter((p) => /same as a form/.test(p)), ...checks(d.kind, fields)] }; };
export const shaky = (f?: Field) => !!f && f.by === "read" && f.confidence < SURE;
export { newRecoveryKey };
