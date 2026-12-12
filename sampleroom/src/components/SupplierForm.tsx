"use client";

import { useState } from "react";
import type { Capability, Supplier, SupplierPlatform } from "@/lib/types";
import { Field } from "./ui";

export const PLATFORM_LABEL: Record<SupplierPlatform, string> = {
  aliexpress: "AliExpress", alibaba: "Alibaba", "1688": "1688", cj: "CJ / dropship agent", factory: "Factory direct", local: "Local maker / printer", other: "Other",
};

export const CAP_LABEL: Record<Capability, string> = {
  "logo-print": "Prints logos", "custom-color": "Custom colours", "custom-packaging": "Custom packaging", "custom-insert": "Adds inserts / foam",
  "new-mold": "Makes moulds", "low-moq": "Low MOQ", "white-label": "White label", "dropship-fulfilment": "Ships single orders",
};

export default function SupplierForm({ initial, onSave, onCancel, saveLabel = "Save supplier" }: { initial: Supplier; onSave: (s: Supplier) => void; onCancel?: () => void; saveLabel?: string }) {
  const [f, setF] = useState(initial);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (f.name.trim()) onSave({ ...f, name: f.name.trim() }); }}>
      <div className="grid-2">
        <Field label="Supplier name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></Field>
        <Field label="Where">
          <select value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value as SupplierPlatform })}>
            {Object.entries(PLATFORM_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Store / company link"><input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://…" /></Field>
        <Field label="How to reach them"><input value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} placeholder="Store chat, WhatsApp, email…" /></Field>
      </div>
      <p className="small" style={{ margin: "12px 0 6px" }}><b>What they can do</b></p>
      <div className="pills">
        {(Object.keys(CAP_LABEL) as Capability[]).map((c) => (
          <button key={c} type="button" className="pill" aria-pressed={f.capabilities.includes(c)} onClick={() => setF({ ...f, capabilities: f.capabilities.includes(c) ? f.capabilities.filter((x) => x !== c) : [...f.capabilities, c] })}>
            {CAP_LABEL[c]}
          </button>
        ))}
      </div>
      <div className="grid-2" style={{ marginTop: 12 }}>
        <Field label="How responsive (your rating)">
          <select value={f.responsiveness ?? ""} onChange={(e) => setF({ ...f, responsiveness: e.target.value ? (Number(e.target.value) as Supplier["responsiveness"]) : null })}>
            <option value="">Not rated</option>
            <option value="5">5: replies fast, clear answers</option>
            <option value="4">4</option>
            <option value="3">3</option>
            <option value="2">2</option>
            <option value="1">1: slow or vague</option>
          </select>
        </Field>
        <Field label="Notes"><input value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
      <div className="btns" style={{ marginTop: 12 }}>
        <button className="btn" type="submit">{saveLabel}</button>
        {onCancel && <button className="btn line" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
