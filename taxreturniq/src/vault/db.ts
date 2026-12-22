import type { Header, Sealed } from "./crypto";

/** The only place anything is saved: this browser's own database. Every value here is already encrypted. */
const NAME = "taxreturniq";
function connect(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("meta"); r.result.createObjectStore("sealed"); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
async function run<T>(mode: IDBTransactionMode, work: (t: IDBTransaction) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await connect();
  try {
    return await new Promise<T | undefined>((ok, no) => {
      const t = db.transaction(["meta", "sealed"], mode), r = work(t);
      t.oncomplete = () => ok(r?.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally { db.close(); }
}
export const db = {
  header: () => run<Header>("readonly", (t) => t.objectStore("meta").get("header")),
  setHeader: (h: Header) => run("readwrite", (t) => { t.objectStore("meta").put(h, "header"); }),
  get: (k: string) => run<Sealed>("readonly", (t) => t.objectStore("sealed").get(k)),
  put: (k: string, s: Sealed) => run("readwrite", (t) => { t.objectStore("sealed").put(s, k); }),
  remove: (k: string) => run("readwrite", (t) => { t.objectStore("sealed").delete(k); }),
  async all(): Promise<Record<string, Sealed>> {
    const keys = (await run<IDBValidKey[]>("readonly", (t) => t.objectStore("sealed").getAllKeys())) ?? [], out: Record<string, Sealed> = {};
    for (const k of keys) { const s = await db.get(String(k)); if (s) out[String(k)] = s; }
    return out;
  },
  replace: (h: Header, sealed: Record<string, Sealed>) => run("readwrite", (t) => {
    t.objectStore("meta").clear(); t.objectStore("sealed").clear(); t.objectStore("meta").put(h, "header");
    for (const [k, s] of Object.entries(sealed)) t.objectStore("sealed").put(s, k);
  }),
  wipe: () => run("readwrite", (t) => { t.objectStore("meta").clear(); t.objectStore("sealed").clear(); }),
};
