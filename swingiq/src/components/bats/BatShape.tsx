import type { BatLoad } from "@/lib/batcatalog";

/*
  The bat drawings on the public bat pages. A slow-pitch bat lying on its side: knob, thin handle and taper on the left,
  barrel on the right. The search field and the brand rack are built from the handle plus a barrel that stretches to fit
  whatever is written on it.
*/

/**
 * Knob, handle and taper, ending at full barrel height on the right edge so a barrel can butt up against it. `length` is
 * its width against a height of 56; the handle takes up the difference, so a short one still has its knob and taper.
 */
export function BatHandle({ length = 120, className = "" }: { length?: number; className?: string }) {
  const taper = length - 64;
  const tape = Array.from({ length: Math.floor((taper - 22) / 7) }, (_, i) => `M${17 + i * 7} 23.2l4 9.6`).join("");
  return (
    <svg viewBox={`0 0 ${length} 56`} className={`shrink-0 ${className}`} style={{ aspectRatio: `${length} / 56` }} aria-hidden="true">
      <path
        d={`M4 17.5q-3 10.5 0 21q1.2 1.5 3.6 1.5t3.4-2.4V33L${taper} 33.8C${taper + 24} 34.5 ${taper + 36} 55.5 ${length} 55.5V.5C${taper + 36} .5 ${taper + 24} 21.5 ${taper} 22.2L11 23V18.4q-1-2.4-3.4-2.4T4 17.5z`}
        className="fill-night-4 stroke-[#4a5158] transition-colors group-hover:stroke-clay"
        strokeWidth="1"
      />
      {/* Grip tape. */}
      <path d={tape} stroke="#4a5158" strokeWidth="1.6" />
    </svg>
  );
}

/** The brushed ring where the taper meets the barrel. It also hides the join. */
export const TaperRing = () => <span className="alloy -ml-px w-[3px] shrink-0 opacity-70" aria-hidden="true" />;

const LOAD_END: Record<BatLoad, number> = { "end-loaded": 26, "half-end": 13, balanced: 0 };

/**
 * A small bat with its extra end weight filled in silver: a long block for end-loaded, a short one for half-ounce, none
 * for balanced. When the load isn't on file the barrel end is dashed. Always shown next to the words.
 */
export function LoadBat({ load, className = "" }: { load: BatLoad | null; className?: string }) {
  const end = load ? LOAD_END[load] : 0;
  return (
    <svg viewBox="0 0 92 20" className={className} aria-hidden="true">
      <path d="M2 6.5v7M3.5 10h26" stroke="#5d646b" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M29 8.6C38 8.3 42 3.5 52 3.5H86a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4H52C42 16.5 38 11.7 29 11.4z" fill="var(--color-night-4)" stroke="#5d646b" strokeWidth="1" strokeDasharray={load ? undefined : "3 2.5"} />
      {end > 0 && <path d={`M${90 - end} 3.5H86a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4H${90 - end}z`} fill="var(--color-clay)" />}
    </svg>
  );
}
