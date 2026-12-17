import type { Verb } from "@/engine/types";

// What each kind of move looks like on its action tile. Icons are drawn here (no icon set).

export const VERB: Record<Verb | "move", { label: string; color: string }> = {
  negotiate: { label: "Negotiate", color: "#7cf5b4" },
  ally: { label: "Build alliance", color: "#7cf5b4" },
  threaten: { label: "Threaten", color: "#ff3a2e" },
  strike: { label: "Show force", color: "#ff3a2e" },
  sanction: { label: "Squeeze", color: "#ffb020" },
  bluff: { label: "Bluff", color: "#7fd3e8" },
  gamble: { label: "Gamble", color: "#7fd3e8" },
  leak: { label: "Leak", color: "#c2a15a" },
  conceal: { label: "Keep it quiet", color: "#a89f8c" },
  statement: { label: "Go public", color: "#efe8d8" },
  invest: { label: "Spend", color: "#ffb020" },
  stall: { label: "Stall", color: "#a89f8c" },
  reshuffle: { label: "Shake-up", color: "#c2a15a" },
  move: { label: "Make a move", color: "#c2a15a" },
};

export function VerbIcon({ verb, size = 22 }: { verb: Verb | "move"; size?: number }) {
  const c = VERB[verb].color;
  const p = { fill: "none", stroke: c, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const icon = (() => {
    switch (verb) {
      case "negotiate":
        return <path {...p} d="M3 13l4-4 3 2 3-3 4 4 4-1M7 9l-2-2M17 8l2-2M8 15l2 2M11 14l2 2M14 13l2 2" />;
      case "ally":
        return (
          <g {...p}>
            <circle cx="8" cy="8" r="3" />
            <circle cx="16" cy="8" r="3" />
            <path d="M3 19c1-3 3-5 5-5s4 2 4 2 2-2 4-2 4 2 5 5" />
          </g>
        );
      case "threaten":
        return <path {...p} d="M12 3l9 16H3L12 3zM12 9v5M12 16.5v.5" />;
      case "strike":
        return <path {...p} d="M4 20l7-7M9 6l9 9M14 3l7 7-3 1-5-5 1-3zM6 18l-2 2" />;
      case "sanction":
        return (
          <g {...p}>
            <rect x="4" y="10" width="16" height="10" rx="1.5" />
            <path d="M8 10V7a4 4 0 018 0v3M12 14v2" />
          </g>
        );
      case "bluff":
        return (
          <g {...p}>
            <rect x="4" y="4" width="11" height="15" rx="1.5" transform="rotate(-8 9 11)" />
            <rect x="9" y="5" width="11" height="15" rx="1.5" transform="rotate(8 14 12)" />
            <path d="M14 10l1.5 3-1.5 3-1.5-3z" />
          </g>
        );
      case "gamble":
        return (
          <g {...p}>
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <circle cx="9" cy="9" r=".8" fill={c} />
            <circle cx="15" cy="15" r=".8" fill={c} />
            <circle cx="15" cy="9" r=".8" fill={c} />
            <circle cx="9" cy="15" r=".8" fill={c} />
          </g>
        );
      case "leak":
        return <path {...p} d="M12 3c3 4 6 7.5 6 11a6 6 0 01-12 0c0-3.5 3-7 6-11zM9 15a3 3 0 003 3" />;
      case "conceal":
        return <path {...p} d="M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6zM4 4l16 16" />;
      case "statement":
        return <path {...p} d="M4 10v4h3l6 4V6L7 10H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" />;
      case "invest":
        return <path {...p} d="M4 18l5-5 4 3 7-8M15 8h5v5" />;
      case "stall":
        return (
          <g {...p}>
            <circle cx="12" cy="13" r="7" />
            <path d="M12 9v4l2.5 2M9 3h6" />
          </g>
        );
      case "reshuffle":
        return <path {...p} d="M4 7h11l-3-3M20 17H9l3 3M4 7l3 3M20 17l-3-3" />;
      default:
        return <path {...p} d="M5 12h14M13 6l6 6-6 6" />;
    }
  })();
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      {icon}
    </svg>
  );
}

export function FlameIcon({ size = 16, color = "#ffb020" }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill={color} />
      <path d="M12 13c1 1.5 2.5 2.5 2.5 4.2A2.5 2.5 0 0112 19.7a2.5 2.5 0 01-2.5-2.5c0-1.4 1.6-2.4 2.5-4.2z" fill="#0f0e0c" opacity=".55" />
    </svg>
  );
}

export function EyeIcon({ size = 16, color = "#7fd3e8" }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke={color} strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.2" fill={color} />
    </svg>
  );
}

export function LockIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="inline-block shrink-0 align-[-2px]">
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  );
}
