import type { Motif } from "@/content/types";

/*
  Activity illustrations: single-weight pencil line drawings, drawn in code (no image files, no stock icons).
  Each sits on a little square of plaster with the child's pencil colour as the accent.
*/

const P: Record<Motif, React.ReactNode> = {
  book: (
    <>
      <path d="M8 15c6-2 11-2 16 1v25c-5-3-10-3-16-1z" />
      <path d="M40 15c-6-2-11-2-16 1v25c5-3 10-3 16-1z" />
      <path d="M12 22c3-.6 5.6-.5 8 .4M12 27c3-.6 5.6-.5 8 .4M28 22.4c2.4-.9 5-1 8-.4" className="accent" />
    </>
  ),
  ball: (
    <>
      <circle cx="24" cy="25" r="13" />
      <path d="M12 21c7 2 17 2 24 0M13.5 31c7-2 14-2 21 0M24 12c-4 8-4 18 0 26" className="accent" />
    </>
  ),
  blocks: (
    <>
      <rect x="9" y="27" width="13" height="13" rx="1" />
      <rect x="23" y="27" width="13" height="13" rx="1" />
      <rect x="16" y="13" width="13" height="13" rx="1" className="accent" />
    </>
  ),
  note: (
    <>
      <path d="M18 35V13l18-4v22" />
      <ellipse cx="14" cy="35" rx="4.5" ry="3.5" className="accent" />
      <ellipse cx="32" cy="31" rx="4.5" ry="3.5" className="accent" />
    </>
  ),
  bowl: (
    <>
      <path d="M8 24h32c-1 9-7 15-16 15S9 33 8 24z" />
      <path d="M30 9l-6 15" />
      <path d="M15 20c2-3 5-3 7 0M25 19c2-2 4-2 6 0" className="accent" />
    </>
  ),
  leaf: (
    <>
      <path d="M11 37C11 21 21 11 38 10c0 17-10 27-27 27z" />
      <path d="M11 37L30 18M18 30h7M23 25v-6" className="accent" />
    </>
  ),
  crayon: (
    <>
      <path d="M12 36l20-20 5 5-20 20h-5z" />
      <path d="M32 16l3-3 5 5-3 3" />
      <path d="M8 41c4-1 8-5 12-4s5 3 10 1" className="accent" />
    </>
  ),
  face: (
    <>
      <circle cx="24" cy="24" r="14" />
      <path d="M18 21v1M30 21v1" />
      <path d="M17 28c4 4 10 4 14 0" className="accent" />
    </>
  ),
  hands: (
    <>
      <path d="M9 30c3-6 7-9 11-8l6 2c2 1 2 3 0 4l-5-1" />
      <path d="M39 22c-3 6-7 10-12 10l-7-1c-2-1-1-3 1-3" className="accent" />
    </>
  ),
  dice: (
    <>
      <rect x="11" y="11" width="26" height="26" rx="5" />
      <circle cx="18" cy="18" r="1.6" className="dot" />
      <circle cx="24" cy="24" r="1.6" className="dot accentfill" />
      <circle cx="30" cy="30" r="1.6" className="dot" />
    </>
  ),
  cup: (
    <>
      <path d="M13 16h20l-2 22H15z" />
      <path d="M33 20h3c2 0 3 2 3 4s-1 4-3 4h-4" />
      <path d="M16 23c4 1 9 1 14 0" className="accent" />
    </>
  ),
  sock: (
    <>
      <path d="M18 9h11v16l6 6c3 3 1 8-3 8-2 0-3-1-5-3l-9-9z" />
      <path d="M18 14h11" className="accent" />
    </>
  ),
  coin: (
    <>
      <ellipse cx="24" cy="29" rx="13" ry="6" />
      <path d="M11 29v-6c0-3 6-6 13-6s13 3 13 6v6" />
      <path d="M17 22c4 2 10 2 14 0" className="accent" />
    </>
  ),
  glass: (
    <>
      <circle cx="21" cy="21" r="10" />
      <path d="M28.5 28.5L38 38" />
      <path d="M16 18c1.5-2.5 4-3.5 6.5-3" className="accent" />
    </>
  ),
  puzzle: (
    <>
      <path d="M11 13h10c-1 3 0 5 3 5s4-2 3-5h10v10c-3-1-5 0-5 3s2 4 5 3v10H11z" />
      <path d="M11 26h10c-1-3 0-5 3-5" className="accent" />
    </>
  ),
  moon: (
    <>
      <path d="M30 10a14 14 0 1 0 8 23A12 12 0 0 1 30 10z" />
      <path d="M13 12l1 2.5 2.5 1-2.5 1L13 19l-1-2.5-2.5-1 2.5-1z" className="accent" />
    </>
  ),
  chat: (
    <>
      <path d="M8 13h22v14H17l-6 5v-5H8z" />
      <path d="M34 19h6v13h-3v4l-5-4h-9v-2" className="accent" />
    </>
  ),
  paw: (
    <>
      <path d="M15 31c0-6 4-10 9-10s9 4 9 10c0 4-3 6-6 6-1.5 0-2-1-3-1s-1.5 1-3 1c-3 0-6-2-6-6z" />
      <ellipse cx="13" cy="20" rx="3" ry="4" className="accent" />
      <ellipse cx="20" cy="13" rx="3" ry="4" className="accent" />
      <ellipse cx="28" cy="13" rx="3" ry="4" className="accent" />
      <ellipse cx="35" cy="20" rx="3" ry="4" className="accent" />
    </>
  ),
  heart: (
    <>
      <path d="M24 38C14 31 9 25 9 19c0-4 3-8 7.5-8 3.5 0 6 2 7.5 5 1.5-3 4-5 7.5-5 4.5 0 7.5 4 7.5 8 0 6-5 12-15 19z" />
      <path d="M15 19c0-2 1.5-3.5 3-3.5" className="accent" />
    </>
  ),
  balloon: (
    <>
      <path d="M24 8c7 0 11 6 11 12 0 8-6 13-11 13s-11-5-11-13c0-6 4-12 11-12z" />
      <path d="M22.5 33h3l-1.5 3z" />
      <path d="M24 36c-2 3 2 5 0 8" className="accent" />
      <path d="M18 17c1-3 3-4 5-4.5" className="accent" />
    </>
  ),
  star: (
    <>
      <path d="M24 8l4.7 10 10.8 1.3-8 7.4 2.2 10.7L24 32l-9.7 5.4 2.2-10.7-8-7.4L19.3 18z" />
      <path d="M38 34l1 2.5 2.5 1-2.5 1L38 41l-1-2.5-2.5-1 2.5-1z" className="accent" />
    </>
  ),
  sun: (
    <>
      <circle cx="24" cy="21" r="8" />
      <path d="M24 6v3M24 33v3M9 21h3M36 21h3M13.4 10.4l2.1 2.1M32.5 29.5l2.1 2.1M13.4 31.6l2.1-2.1M32.5 12.5l2.1-2.1" className="accent" />
      <path d="M6 41c6-3 12-3 18 0s12 3 18 0" />
    </>
  ),
  box: (
    <>
      <path d="M10 19l14-6 14 6v15l-14 6-14-6z" />
      <path d="M10 19l14 6 14-6M24 25v15" />
      <path d="M10 19l-3 5 14 6 3-5M38 19l3 5-14 6-3-5" className="accent" />
    </>
  ),
  plant: (
    <>
      <path d="M15 30h18l-3 10H18z" />
      <path d="M24 30V16" />
      <path d="M24 22c-6 0-9-4-9-9 5 0 9 3 9 9zM24 18c0-6 4-9 9-9 0 5-3 9-9 9z" className="accent" />
    </>
  ),
};

export function Art({ motif, size = 56, className = "" }: { motif: Motif; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-[12px] border border-rule bg-plaster ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 48 48" width={size * 0.82} height={size * 0.82} fill="none" strokeLinecap="round" strokeLinejoin="round" className="art">
        <g stroke="var(--color-graphite)" strokeWidth="1.7">
          {P[motif]}
        </g>
      </svg>
      <style>{`.art .accent{stroke:var(--pencil);stroke-width:2.1}.art .dot{fill:var(--color-graphite);stroke:none}.art .accentfill{fill:var(--pencil)}`}</style>
    </span>
  );
}

/**
 * The big picture for an activity: its drawing large on a strip of plaster, with the doorframe's painted trim down
 * the left edge and a couple of pencil height marks in the child's colour. Used for Today's pick and the activity page.
 */
export function ArtPanel({ motif, className = "", height = 176 }: { motif: Motif; className?: string; height?: number }) {
  const s = Math.round(height * 0.78);
  return (
    <div aria-hidden className={`relative flex items-center justify-center overflow-hidden rounded-[14px] border border-rule bg-plaster ${className}`} style={{ height }}>
      <span className="trim absolute inset-y-0 left-0 w-[9px]" />
      <span className="absolute left-[9px] h-[2px] w-7 rounded-full bg-pencil opacity-80" style={{ top: "30%" }} />
      <span className="absolute left-[9px] h-[2px] w-4 rounded-full bg-graphite/35" style={{ top: "58%" }} />
      <svg viewBox="0 0 48 48" width={s} height={s} fill="none" strokeLinecap="round" strokeLinejoin="round" className="art">
        <g stroke="var(--color-graphite)" strokeWidth="1.25">
          {P[motif]}
        </g>
      </svg>
      <style>{`.art .accent{stroke:var(--pencil);stroke-width:1.7}.art .dot{fill:var(--color-graphite);stroke:none}.art .accentfill{fill:var(--pencil)}`}</style>
    </div>
  );
}
