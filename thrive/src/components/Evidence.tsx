import type { EvidenceClass } from "@/content/types";
import { EVIDENCE_LABEL, SEAL_NAME } from "@/lib/evidence";

/** Evidence strength as ruler notches (4 = strong ... 1 = expert-informed) with a plain label. Not a colour badge. */
export function EvidenceMark({ cls, size = "sm" }: { cls: EvidenceClass; size?: "sm" | "md" }) {
  const l = EVIDENCE_LABEL[cls];
  const h = size === "md" ? 14 : 11;
  return (
    <span className={`inline-flex items-center gap-1.5 ${size === "md" ? "text-[0.95rem]" : "text-[0.8rem]"} text-lead`} title={l.explain}>
      <svg width={4 * 5} height={h} viewBox={`0 0 20 ${h}`} aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 5 + 0.5} y={h - (h * (i + 1.5)) / 5.5} width="2.2" height={(h * (i + 1.5)) / 5.5} rx="1" fill={i < l.notches ? "var(--color-graphite)" : "var(--color-rule)"} />
        ))}
      </svg>
      <span>{l.name}</span>
    </span>
  );
}

/** The THRIVE EVIDENCE REVIEWED seal. Only rendered when sealCheck() passes. */
export function Seal() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-graphite px-2 py-0.5 text-[0.72rem] font-semibold tracking-wide uppercase">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
        <path d="M2 6.5l2.5 2.5L10 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      {SEAL_NAME}
    </span>
  );
}
