"use client";

import { useState } from "react";
import type { Stage } from "@/lib/types";
import type { VerdictKind } from "@/lib/verdict";

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}

export const toNum = (v: string): number | null => {
  if (v.trim() === "") return null;
  const n = Number(v.replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : null;
};

export const STAGE_LABEL: Record<Stage, string> = {
  idea: "Idea",
  sourcing: "Sourcing",
  sampling: "Sampling",
  listing: "Listing & warm-up",
  live: "Live: testing",
  scaling: "Scaling",
  killed: "Stopped",
};

export function StageDot({ stage }: { stage: Stage }) {
  return <i className={`dot stage-${stage}`} aria-hidden="true" />;
}

export function Stamp({ kind, children }: { kind: VerdictKind | "pass" | "blue" | "grey" | "red"; children: React.ReactNode }) {
  const cls =
    kind === "scale" || kind === "pass" ? "pass" : kind === "testing" || kind === "setup" || kind === "blue" ? "blue" : kind === "killed" || kind === "grey" ? "grey" : "";
  return <span className={`stamp ${cls}`}>{children}</span>;
}

export function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn line small"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          /* clipboard blocked: user can select the text */
        }
      }}
    >
      {done ? "Copied" : label}
    </button>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
