"use client";
import { useId, useMemo, useState } from "react";
import { BAT_BRANDS, BAT_MODEL_COUNT, catalogBrand, catalogModel, searchCatalog, type CatalogModel } from "@/lib/batcatalog";

const OTHER = "__other__";
const MAX_RESULTS = 12;
const LABEL = "mb-1.5 block text-sm text-chalk-2";

/**
 * Pick a bat from Gapper's slowpitch catalog: search across every brand, or choose brand then model.
 * "Not listed" on either opens a text box, so a bat missing from the list can still be saved.
 */
export function BatPicker({
  brand,
  model,
  onChange,
  inputClass,
}: {
  brand: string;
  model: string;
  /** `hint` is the catalog entry when a listed model was picked (its loads and stamps). */
  onChange: (brand: string, model: string, hint: CatalogModel | null) => void;
  inputClass: string;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [customBrand, setCustomBrand] = useState(() => brand !== "" && !catalogBrand(brand));
  const [customModel, setCustomModel] = useState(() => model !== "" && !catalogModel(brand, model));
  const listed = customBrand ? null : catalogBrand(brand);
  const results = useMemo(() => (q.trim().length >= 2 ? searchCatalog(q, MAX_RESULTS) : []), [q]);
  // A licensed maker with no models on file goes straight to typing the model.
  const noModels = !!listed && listed.models.length === 0;
  const modelOther = customBrand || customModel || noModels;

  function pick(b: string, m: CatalogModel) {
    setCustomBrand(false);
    setCustomModel(false);
    setQ("");
    onChange(b, m.name, m);
  }

  return (
    <div className="col-span-2 grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <span className={LABEL}>Find your bat</span>
        <input
          type="search"
          aria-label="Search bats"
          aria-controls={`${id}-results`}
          placeholder={`Search ${BAT_MODEL_COUNT} slowpitch bats`}
          className={inputClass}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoComplete="off"
        />
        {q.trim().length >= 2 && (
          <ul id={`${id}-results`} aria-label="Matching bats" className="mt-2 max-h-72 divide-y divide-line overflow-y-auto rounded-xl border border-line-2 bg-night-2">
            {results.length === 0 ? (
              <li className="px-3 py-3 text-[14px] text-chalk-3">No match. Pick the brand below, then &ldquo;Not listed&rdquo;.</li>
            ) : (
              results.map((r) => (
                <li key={`${r.brand}|${r.model.name}`}>
                  <button type="button" onClick={() => pick(r.brand, r.model)} className="press flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-[15px] hover:bg-night-3">
                    <span>
                      <span className="text-chalk-3">{r.brand}</span> <span className="text-chalk">{r.model.name}</span>
                    </span>
                    {r.model.certs?.length ? <span className="shrink-0 text-[11px] text-chalk-3">{r.model.certs.join(" · ")}</span> : null}
                  </button>
                </li>
              ))
            )}
            {results.length === MAX_RESULTS && <li className="px-3 py-3 text-[14px] text-chalk-3">Keep typing to narrow it down.</li>}
          </ul>
        )}
      </div>

      <label className="col-span-2 block">
        <span className={LABEL}>Brand</span>
        <select
          aria-label="Brand"
          className={inputClass}
          value={customBrand ? OTHER : listed ? listed.brand : ""}
          onChange={(e) => {
            const v = e.target.value;
            setCustomModel(false);
            if (v === OTHER) {
              setCustomBrand(true);
              onChange("", "", null);
            } else {
              setCustomBrand(false);
              onChange(v, "", null);
            }
          }}
        >
          <option value="" disabled>
            Pick a brand
          </option>
          {BAT_BRANDS.map((b) => (
            <option key={b.brand} value={b.brand}>
              {b.brand}
            </option>
          ))}
          <option value={OTHER}>Other brand (type it)</option>
        </select>
      </label>
      {customBrand && (
        <input aria-label="Brand name" placeholder="Brand name" className={`${inputClass} col-span-2`} value={brand} onChange={(e) => onChange(e.target.value, model, null)} />
      )}

      {!customBrand && !noModels && (
        <label className="col-span-2 block">
          <span className={LABEL}>Model</span>
          <select
            aria-label="Model"
            className={inputClass}
            disabled={!listed}
            value={customModel ? OTHER : listed && catalogModel(listed.brand, model) ? model : ""}
            onChange={(e) => {
              const v = e.target.value;
              if (!listed) return;
              if (v === OTHER) {
                setCustomModel(true);
                onChange(listed.brand, "", null);
              } else {
                setCustomModel(false);
                const m = catalogModel(listed.brand, v);
                onChange(listed.brand, v, m);
              }
            }}
          >
            <option value="" disabled>
              {listed ? `Pick from ${listed.models.length} ${listed.brand} ${listed.models.length === 1 ? "bat" : "bats"}` : "Pick a brand first"}
            </option>
            {listed?.models.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}
              </option>
            ))}
            {listed && <option value={OTHER}>Not listed (type it)</option>}
          </select>
        </label>
      )}
      {modelOther && (
        <input aria-label="Model name" placeholder="Model name" className={`${inputClass} col-span-2`} value={model} onChange={(e) => onChange(customBrand ? brand : listed?.brand ?? brand, e.target.value, null)} />
      )}
    </div>
  );
}
