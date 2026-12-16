"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { quality } from "@/engine/sim";
import type { Mode, StatDef } from "@/engine/types";

export const MODE_NAME: Record<Mode, string> = { whatif: "What If?", conspiracy: "Conspiracy", chaos: "Chaos" };
export const MODE_LINE: Record<Mode, string> = {
  whatif: "Change one decision. Watch the world bend.",
  conspiracy: "Follow the evidence. Don't take the bait.",
  chaos: "Put powerful people in absurd situations.",
};

export function Tally({ on, label }: { on: boolean; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label={label ?? (on ? "On air" : "Off air")}>
      <span className="tally" data-on={on} />
      {label !== "" && <span className="text-[0.7rem] font-semibold tracking-[0.18em] whitespace-nowrap text-dim">{label ?? (on ? "ON AIR" : "OFF AIR")}</span>}
    </span>
  );
}

/** World variable as an audio level meter. Colour follows whether the reading is good for you. */
export function Meter({ def, value, delta, compact }: { def: StatDef; value: number; delta?: number; compact?: boolean }) {
  const q = quality(def, value);
  const tone = q >= 60 ? "good" : q >= 30 ? "mid" : "bad";
  const lit = Math.round(value / 5);
  return (
    <div className={compact ? "min-w-0" : ""} title={def.hint}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="truncate text-[0.78rem] text-paper-2">{def.label}</span>
        <span className="flex items-baseline gap-1.5 tabular-nums">
          {delta ? (
            <span key={`${def.key}${value}`} className={`rise text-xs font-bold ${quality(def, value) - quality(def, value - delta) >= 0 ? "text-phosphor" : "text-tally"}`}>
              {delta > 0 ? `+${delta}` : delta}
            </span>
          ) : null}
          <span className="text-sm font-semibold text-paper">{value}</span>
        </span>
      </div>
      <div className="leds" aria-hidden>
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} className="led" data-lit={i < lit ? tone : undefined} />
        ))}
      </div>
    </div>
  );
}

/** Text that arrives from behind a redaction bar. */
export function Redacted({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`redact ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </span>
  );
}

export function Button({ children, href, onClick, tone = "tally", disabled, className = "", type = "button" }: { children: ReactNode; href?: string; onClick?: () => void; tone?: "tally" | "paper" | "ghost" | "brass"; disabled?: boolean; className?: string; type?: "button" | "submit" }) {
  const styles = {
    tally: "bg-tally text-[#1a0503] hover:brightness-110 shadow-[0_0_0_1px_rgb(255_255_255/0.08)_inset,0_10px_30px_-12px_rgb(255_58_46/0.7)]",
    paper: "paper hover:brightness-105",
    brass: "bg-brass text-ink hover:brightness-110",
    ghost: "border border-line text-paper hover:border-paper-2",
  }[tone];
  const cls = `inline-flex min-h-12 items-center justify-center gap-2 rounded-[6px] px-5 text-[0.98rem] font-bold tracking-wide transition active:scale-[0.98] disabled:opacity-40 ${styles} ${className}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type={type} onClick={onClick} disabled={disabled} className={cls}>{children}</button>;
}

export function Satire({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-2 text-[0.72rem] leading-snug text-dim">
      <span className="mt-[3px] inline-block rounded-[2px] border border-dim px-1 text-[0.6rem] font-bold tracking-widest">SATIRE</span>
      <span>{text}</span>
    </p>
  );
}

export function Rule({ className = "" }: { className?: string }) {
  return <div className={`h-px w-full bg-gradient-to-r from-transparent via-line to-transparent ${className}`} />;
}

/** Splits "\n\n"-separated copy into paragraphs. */
export function Paras({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {text.split(/\n\n+/).map((p, i) => (
        <p key={i} className={className}>
          {p}
        </p>
      ))}
    </>
  );
}
