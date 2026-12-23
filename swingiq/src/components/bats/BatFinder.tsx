"use client";
import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { BAT_BRANDS, BAT_MODEL_COUNT, catalogBrand, findBats, type BatLoad, type CatalogHit } from "@/lib/batcatalog";
import { addBatHref } from "@/lib/batlink";
import { BatHandle, LoadBat, TaperRing } from "./BatShape";

const LOADS: { key: BatLoad; label: string }[] = [
  { key: "end-loaded", label: "End-loaded" },
  { key: "half-end", label: "Half-ounce" },
  { key: "balanced", label: "Balanced" },
];
const STAMPS = ["USSSA", "USA/ASA", "NSA", "ISA", "SSUSA (senior)"];
const PAGE = 40;

/** "Balanced or end-loaded": the most common load first, the same one the drawing shows. */
function loadWords(loads?: BatLoad[]) {
  if (!loads?.length) return "Load not on file";
  const words = loads.map((k) => LOADS.find((l) => l.key === k)!.label.toLowerCase());
  const last = words.pop()!;
  const said = words.length ? `${words.join(", ")} or ${last}` : last;
  return said.charAt(0).toUpperCase() + said.slice(1);
}

/**
 * Search and filter the slowpitch catalog in public, no hitter or account needed. On a brand page `brand` is fixed and
 * the whole brand is listed (and is in the page's HTML, so search engines see it). On the main page `children` (the
 * brand rack) shows until someone searches or filters. The search and filters live in the address, so a list can be
 * shared or bookmarked.
 */
export function BatFinder({ brand, children }: { brand?: string; children?: React.ReactNode }) {
  const id = useId();
  const [q, setQ] = useState("");
  const [cert, setCert] = useState("");
  const [load, setLoad] = useState<BatLoad | "">("");
  const [shown, setShown] = useState(PAGE);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const l = LOADS.find((x) => x.key === p.get("load"))?.key ?? "";
    const c = STAMPS.find((x) => x === p.get("stamp")) ?? "";
    /* eslint-disable react-hooks/set-state-in-effect -- the page is static, so the address can only be read here */
    setQ((p.get("q") ?? "").slice(0, 60));
    setLoad(l);
    setCert(c);
    setSynced(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!synced) return;
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (cert) p.set("stamp", cert);
    if (load) p.set("load", load);
    const next = `${window.location.pathname}${p.size ? `?${p}` : ""}`;
    if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next);
  }, [q, cert, load, synced]);

  const active = q.trim() !== "" || cert !== "" || load !== "";
  const hits = useMemo(() => findBats({ q, brand, cert: cert || null, load: load || null }), [q, brand, cert, load]);
  const listing = active || !!brand;
  const visible = active ? hits.slice(0, shown) : hits;
  const counts = useMemo(() => {
    const models = (brand ? [catalogBrand(brand)!] : BAT_BRANDS).flatMap((b) => b.models);
    return {
      cert: Object.fromEntries(STAMPS.map((s) => [s, models.filter((m) => m.certs?.includes(s)).length])),
      load: Object.fromEntries(LOADS.map((l) => [l.key, models.filter((m) => m.loads?.includes(l.key)).length])),
    };
  }, [brand]);

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setShown(PAGE);
  };
  const clear = () => {
    setQ("");
    setCert("");
    setLoad("");
    setShown(PAGE);
  };

  const select = "min-h-12 w-full min-w-0 rounded-lg border border-line-2 bg-night-3 px-3 text-[16px] text-chalk";

  return (
    <>
      <search className="block">
        <label htmlFor={`${id}-q`} className="mb-2 block text-[15px] text-chalk-2">
          {brand ? `Search ${brand} bats` : "Type a bat or a brand"}
        </label>
        {/* The search field is a bat: you type on the barrel. */}
        <div className="lg:flex lg:items-center lg:gap-6">
          <div className="group flex h-14 items-stretch lg:flex-1">
            <BatHandle length={84} className="h-14 sm:hidden" />
            <BatHandle length={150} className="hidden h-14 sm:block" />
            <TaperRing />
            <input
              id={`${id}-q`}
              type="search"
              value={q}
              onChange={(e) => change(setQ)(e.target.value)}
              placeholder={brand ? "Bat name" : "freak, kp23, torch"}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              maxLength={60}
              className="min-w-0 flex-1 rounded-r-[16px] border border-l-0 border-[#4a5158] bg-night-4 px-4 text-[18px] text-chalk placeholder:text-chalk-2/75 group-hover:border-clay"
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:mt-0 lg:w-[24rem]">
            <label className="block">
              <span className="sr-only">Stamp</span>
              <select className={select} value={cert} onChange={(e) => change(setCert)(e.target.value)}>
                <option value="">Any stamp</option>
                {STAMPS.map((s) => (
                  <option key={s} value={s} disabled={counts.cert[s] === 0}>
                    {s}: {counts.cert[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Load</span>
              <select className={select} value={load} onChange={(e) => change(setLoad)(e.target.value as BatLoad | "")}>
                <option value="">Any load</option>
                {LOADS.map((l) => (
                  <option key={l.key} value={l.key} disabled={counts.load[l.key] === 0}>
                    {l.label}: {counts.load[l.key]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </search>

      {listing ? (
        <section aria-label="Bats" className="mt-8">
          <div className="flex min-h-11 items-center justify-between gap-4">
            <p aria-live="polite" className="text-[15px] text-chalk-2">
              <span className="num text-chalk">{hits.length}</span> {hits.length === 1 ? "bat" : "bats"}
              {active && !brand && hits.length > 0 ? ` of ${BAT_MODEL_COUNT}` : ""}
            </p>
            {active && (
              <button type="button" onClick={clear} className="press min-h-11 px-2 text-[15px] font-bold text-chalk underline decoration-line-2 underline-offset-4 hover:decoration-clay">
                Clear search
              </button>
            )}
          </div>
          {hits.length === 0 ? (
            <div className="border-t border-line py-6 text-[16px] leading-relaxed text-chalk-2">
              <p className="text-chalk">No bat on the list fits that.</p>
              <p className="mt-1 max-w-[56ch]">Try part of the name, or set stamp and load back to any. New bats come out all the time, so if yours is missing you can still type it in when you add it to Gapper.</p>
            </div>
          ) : (
            <ul className="border-t border-line md:grid md:grid-cols-2 md:gap-x-12" aria-label="Matching bats">
              {visible.map((h) => (
                <BatRow key={`${h.brand}|${h.model.name}`} hit={h} showBrand={!brand} />
              ))}
            </ul>
          )}
          {visible.length < hits.length && (
            <button type="button" onClick={() => setShown((n) => n + PAGE)} className="press mt-5 min-h-12 w-full rounded-lg border border-line-2 px-6 text-[16px] font-bold text-chalk hover:border-clay/60 sm:w-auto">
              Show {Math.min(PAGE, hits.length - visible.length)} more
            </button>
          )}
          {(cert || load) && <p className="mt-5 max-w-[60ch] text-[14px] leading-relaxed text-chalk-3">Bats with no {cert && load ? "stamp or load" : cert ? "stamp" : "load"} on file don&apos;t show up when you filter by it.</p>}
        </section>
      ) : (
        children
      )}
    </>
  );
}

function BatRow({ hit, showBrand }: { hit: CatalogHit; showBrand: boolean }) {
  const { brand, model } = hit;
  return (
    <li className="flex items-center gap-4 border-b border-line py-2.5">
      <LoadBat load={model.loads?.[0] ?? null} className="w-[68px] shrink-0 sm:w-[92px]" />
      <div className="min-w-0 flex-1">
        <h3 className="text-[16px] font-bold leading-snug text-chalk">
          {showBrand && <span className="font-normal text-chalk-2">{brand} </span>}
          {model.name}
        </h3>
        <p className="text-[14px] leading-snug text-chalk-3">
          {loadWords(model.loads)}, {model.certs?.length ? model.certs.join(", ") : "stamp not on file"}
        </p>
      </div>
      <Link
        href={addBatHref({ brand, model: model.name })}
        prefetch={false}
        rel="nofollow"
        aria-label={`Add ${brand} ${model.name} to my bats`}
        className="press inline-flex min-h-11 min-w-14 shrink-0 items-center justify-center rounded-lg border border-line-2 px-3 text-[14px] font-bold text-chalk hover:border-clay/60"
      >
        Add
      </Link>
    </li>
  );
}
