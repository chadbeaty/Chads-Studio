// Small illustrations and glyphs drawn in code. No icon set.
import type { Mode } from "@/engine/types";

export function Wordmark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const big = { sm: "text-[1.35rem]", md: "text-[2rem]", lg: "text-[3.4rem] sm:text-[4.6rem]" }[size];
  return (
    <span className="inline-flex flex-col leading-none" aria-label="WorldSwerve">
      <span className={`display ${big} font-black tracking-[-0.03em]`} aria-hidden>
        World<span className="italic text-tally">Swerve</span>
      </span>
      {/* the course the world was on, and where it went instead */}
      <svg viewBox="0 0 120 10" className="mt-[0.12em] h-[0.28em] w-full" preserveAspectRatio="none" aria-hidden>
        <path d="M1 5 H52" stroke="#a89f8c" strokeWidth="1.4" strokeDasharray="3 3" fill="none" />
        <path d="M52 5 C68 5 70 9 84 8 S104 2 112 2" stroke="#ff3a2e" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M108 0 L117 2 L110 6" stroke="#ff3a2e" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function ModeArt({ mode, className = "" }: { mode: Mode; className?: string }) {
  if (mode === "whatif")
    return (
      <svg viewBox="0 0 160 120" className={className} aria-hidden>
        <path d="M10 92 C40 86 54 98 78 90 C96 84 110 92 150 88" stroke="#c2a15a" strokeWidth="1.5" fill="none" opacity="0.6" />
        <path d="M12 100 L150 100" stroke="#efe8d8" strokeOpacity="0.25" strokeDasharray="3 4" />
        <g transform="rotate(-38 100 50)">
          <path d="M70 46 L120 40 L132 50 L120 60 L70 54Z" fill="#1c1a17" stroke="#c2a15a" strokeWidth="1.5" />
          <path d="M120 40 L146 50 L120 60Z" fill="#c2a15a" />
          <path d="M126 50 L146 50" stroke="#0f0e0c" strokeWidth="1.2" />
          <circle cx="128" cy="50" r="2" fill="#0f0e0c" />
        </g>
        <circle cx="124" cy="90" r="5" fill="#c2a15a" />
        <circle cx="132" cy="94" r="2" fill="#c2a15a" />
      </svg>
    );
  if (mode === "conspiracy")
    return (
      <svg viewBox="0 0 160 120" className={className} aria-hidden>
        <rect x="18" y="22" width="78" height="62" rx="2" fill="#bfe1ec" opacity="0.18" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${24 + i * 24} 30)`}>
            <rect width="20" height="46" fill="#0f0e0c" stroke="#7fd3e8" strokeOpacity="0.7" />
            <rect x="3" y="6" width="14" height="14" fill="#7fd3e8" opacity={0.25 + i * 0.2} />
            <rect x="3" y="26" width="14" height="14" fill="#7fd3e8" opacity={0.6 - i * 0.15} />
          </g>
        ))}
        <path d="M40 54 C70 40 92 70 120 54" stroke="#ff3a2e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="118" cy="62" r="20" fill="none" stroke="#efe8d8" strokeWidth="3" />
        <path d="M132 76 L150 96" stroke="#efe8d8" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden>
      <g transform="rotate(28 80 60)">
        <rect x="64" y="20" width="32" height="46" rx="16" fill="#1c1a17" stroke="#ff3a2e" strokeWidth="2" />
        {[30, 38, 46, 54].map((y) => (
          <path key={y} d={`M68 ${y} L92 ${y}`} stroke="#ff3a2e" strokeOpacity="0.55" />
        ))}
        <path d="M58 52 C58 72 102 72 102 52" stroke="#efe8d8" strokeWidth="2" fill="none" />
        <path d="M80 70 L80 96 M66 96 L94 96" stroke="#efe8d8" strokeWidth="2" />
      </g>
      {[
        [20, 30],
        [30, 88],
        [140, 22],
        [146, 84],
        [118, 104],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 6} L${x + 2} ${y - 1} L${x + 7} ${y} L${x + 2} ${y + 1} L${x} ${y + 6} L${x - 2} ${y + 1} L${x - 7} ${y} L${x - 2} ${y - 1}Z`} fill="#ffb020" />
      ))}
    </svg>
  );
}

export function Glyph({ name, className = "h-6 w-6" }: { name: "home" | "play" | "create" | "community" | "profile"; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      {name === "home" && (
        <g {...p}>
          <rect x="3.5" y="4" width="17" height="16" rx="1" />
          <path d="M7 8h10M7 11.5h5M7 15h5M14.5 11.5h2.5v3.5h-2.5z" />
        </g>
      )}
      {name === "play" && (
        <g {...p}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
        </g>
      )}
      {name === "create" && (
        <g {...p}>
          <path d="M14.5 4.5l5 5L9 20H4v-5z" />
          <path d="M12.5 6.5l5 5" />
        </g>
      )}
      {name === "community" && (
        <g {...p}>
          <path d="M4 6h10v7H8l-3 3v-3H4z" />
          <path d="M14 10h6v7h-1v3l-3-3h-4v-2" />
        </g>
      )}
      {name === "profile" && (
        <g {...p}>
          <path d="M9 2.5v4M15 2.5v4" />
          <rect x="5" y="6" width="14" height="15" rx="1.5" />
          <circle cx="12" cy="12" r="2.6" />
          <path d="M8.5 18c.8-1.8 2-2.5 3.5-2.5s2.7.7 3.5 2.5" />
        </g>
      )}
    </svg>
  );
}
