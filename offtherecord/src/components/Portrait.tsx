import type { Look } from "@/engine/types";

// Illustrated silhouette portraits, drawn in code. Newsprint halftone with a coloured rim light, like a
// press photo shot against a studio lamp. Deliberately not likenesses: hair, outfit and accessories only.

const HAIR: Record<Look["hair"], { d: string; fill: string }> = {
  swoop: { d: "M35 52 C30 30 50 18 72 22 C88 25 95 36 90 50 C86 42 78 37 64 37 C52 37 42 42 35 52Z M40 40 C52 28 76 26 92 38 C80 33 60 33 46 44Z", fill: "#e8c56f" },
  neat: { d: "M37 54 C34 30 52 24 62 24 C76 24 87 32 84 54 C80 42 72 37 62 37 C50 37 41 43 37 54Z", fill: "#1d1b18" },
  receding: { d: "M37 60 C35 46 38 40 44 38 L46 56 C42 54 39 56 37 60Z M83 60 C85 46 82 40 76 38 L74 56 C78 54 81 56 83 60Z", fill: "#b9ad97" },
  flattop: { d: "M36 52 L37 28 C50 22 70 22 83 28 L84 52 C78 42 70 40 60 40 C50 40 42 42 36 52Z", fill: "#141210" },
  short: { d: "M37 52 C36 32 50 26 61 26 C74 26 85 32 83 52 C78 42 70 38 60 38 C50 38 42 43 37 52Z", fill: "#2a2520" },
  "white-wave": { d: "M35 56 C30 34 46 22 62 23 C80 24 92 36 85 56 C84 46 77 38 66 36 C70 42 58 40 50 42 C42 44 38 50 35 56Z", fill: "#f1ede4" },
  "white-full": { d: "M34 60 C28 34 44 20 61 21 C80 22 94 36 86 60 C84 46 78 36 61 35 C46 35 37 46 34 60Z", fill: "#f4f1ea" },
  "side-part": { d: "M36 52 C33 32 48 24 60 24 C76 24 88 32 84 52 C80 40 70 34 54 38 L50 32 C44 38 40 44 36 52Z", fill: "#4a3a2a" },
  silver: { d: "M36 54 C33 32 48 22 62 23 C78 24 88 34 84 54 C80 42 72 34 60 34 C50 34 42 42 36 54Z", fill: "#c9c9c4" },
  crop: { d: "M38 50 C37 33 49 27 61 27 C74 27 84 33 82 50 C77 42 70 39 60 39 C50 39 43 43 38 50Z", fill: "#3b2f25" },
};

function Outfit({ outfit, tone }: { outfit: Look["outfit"]; tone: string }) {
  const body = "M8 150 C10 112 34 100 60 100 C86 100 110 112 112 150Z";
  switch (outfit) {
    case "suit-red-tie":
    case "suit-dark":
    case "suit-blue": {
      const jacket = outfit === "suit-blue" ? "#1f2a3a" : "#16181c";
      const tie = outfit === "suit-red-tie" ? "#d42a20" : outfit === "suit-blue" ? "#7fa3c8" : "#5b2a2a";
      return (
        <g>
          <path d={body} fill={jacket} />
          <path d="M48 100 L60 124 L72 100Z" fill="#f2efe8" />
          <path d={outfit === "suit-red-tie" ? "M57 104 L63 104 L66 146 L60 150 L54 146Z" : "M57 104 L63 104 L65 128 L60 132 L55 128Z"} fill={tie} />
          <path d="M48 100 L58 130 L40 112Z M72 100 L62 130 L80 112Z" fill="#0d0e10" opacity="0.6" />
        </g>
      );
    }
    case "mao":
      return (
        <g>
          <path d={body} fill="#1c1d1f" />
          <path d="M47 100 C52 108 68 108 73 100 L72 96 C66 101 54 101 48 96Z" fill="#2d2e31" />
          <path d="M60 106 L60 150" stroke="#0c0c0d" strokeWidth="1.5" />
          {[116, 128, 140].map((y) => (
            <circle key={y} cx="60" cy={y} r="1.6" fill={tone} />
          ))}
        </g>
      );
    case "fleece":
      return (
        <g>
          <path d={body} fill="#3f4630" />
          <path d="M48 98 L60 112 L72 98 L74 104 L60 118 L46 104Z" fill="#2f3524" />
          <path d="M60 112 L60 150" stroke="#23281a" strokeWidth="2" />
        </g>
      );
    case "vest":
      return (
        <g>
          <path d={body} fill="#efeadf" />
          <path d="M30 108 C40 102 50 100 54 104 L58 150 L22 150 C22 130 24 116 30 108Z M90 108 C80 102 70 100 66 104 L62 150 L98 150 C98 130 96 116 90 108Z" fill="#8a6a3a" />
        </g>
      );
    case "leather":
      return (
        <g>
          <path d={body} fill="#0b0b0b" />
          <path d="M50 100 L60 118 L70 100Z" fill="#1d1d1d" />
          <path d="M50 100 L42 128 L56 118Z M70 100 L78 128 L64 118Z" fill="#262626" />
          <path d="M30 120 C40 112 50 112 56 118" stroke="#3a3a3a" strokeWidth="1.2" fill="none" />
        </g>
      );
    case "tee":
      return (
        <g>
          <path d={body} fill="#121212" />
          <path d="M48 100 C52 108 68 108 72 100" stroke="#2a2a2a" strokeWidth="3" fill="none" />
        </g>
      );
  }
}

export type Mood = "calm" | "pleased" | "angry" | "worried" | "smug";

/** Expression marks: brows, eyes and mouth in ink. Generic shapes, not anyone's features. */
const FACE: Record<Mood, string> = {
  calm: "M47 54 h8 M65 54 h8 M49 60.5 h5 M66 60.5 h5 M54 75.5 h12",
  pleased: "M47 52.5 q4 -2 8 0 M65 52.5 q4 -2 8 0 M48.5 61 q2.75 -2.6 5.5 0 M66 61 q2.75 -2.6 5.5 0 M52 72.5 q8 7 16 0",
  angry: "M46 51.5 l9.5 3.8 M74 51.5 l-9.5 3.8 M49 60.5 h5 M66 60.5 h5 M53 77.5 q7 -5 14 0",
  worried: "M47 55.5 l8.5 -3.2 M73 55.5 l-8.5 -3.2 M49.5 60.5 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 M67 60.5 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 M53 76.5 q3.5 -2.4 7 0 q3.5 2.4 7 0",
  smug: "M47 54 h8 M65 51.5 q4 -1.5 8 1 M49 60.5 h5 M66 60.5 h5 M53 75 q8 2.5 14 -3",
};

export function Portrait({ look, size = 120, label, className = "", mood }: { look: Look; size?: number; label: string; className?: string; mood?: Mood }) {
  const id = `p-${look.hair}-${look.outfit}-${look.tone.slice(1)}`;
  return (
    <svg viewBox="0 0 120 150" width={size} height={(size * 150) / 120} role="img" aria-label={label} className={className}>
      <defs>
        <radialGradient id={`${id}-bg`} cx="70%" cy="20%" r="85%">
          <stop offset="0" stopColor={look.tone} stopOpacity="0.55" />
          <stop offset="0.55" stopColor={look.tone} stopOpacity="0.08" />
          <stop offset="1" stopColor="#0f0e0c" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-dots`} width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.05" fill="#17140f" />
        </pattern>
        <linearGradient id={`${id}-shade`} x1="1" x2="0">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={`${id}-m`}>
          <rect width="120" height="150" fill={`url(#${id}-shade)`} />
        </mask>
      </defs>
      <rect width="120" height="150" fill={`url(#${id}-bg)`} />
      <Outfit outfit={look.outfit} tone={look.tone} />
      <rect x="52" y="82" width="16" height="22" fill="#cfc4ad" />
      <ellipse cx="37.5" cy="62" rx="4" ry="7" fill="#d8ccb3" />
      <ellipse cx="82.5" cy="62" rx="4" ry="7" fill="#d8ccb3" />
      <ellipse cx="60" cy="60" rx="22.5" ry="28" fill="#e6dcc6" />
      {/* halftone shadow on the side away from the lamp */}
      <ellipse cx="60" cy="60" rx="22.5" ry="28" fill={`url(#${id}-dots)`} mask={`url(#${id}-m)`} opacity="0.55" />
      {look.beard === "full-white" && <path d="M40 66 C42 92 52 96 60 96 C68 96 78 92 80 66 C74 78 68 80 60 80 C52 80 46 78 40 66Z" fill="#f4f1ea" />}
      {look.beard === "stubble" && <path d="M41 70 C44 88 52 92 60 92 C68 92 76 88 79 70 C74 80 68 82 60 82 C52 82 46 80 41 70Z" fill={`url(#${id}-dots)`} opacity="0.9" />}
      <path d={HAIR[look.hair].d} fill={HAIR[look.hair].fill} />
      {mood && <path key={mood} d={FACE[mood]} fill="none" stroke="#17140f" strokeWidth="1.9" strokeLinecap="round" className="face" />}
      {look.glasses && (
        <g fill="none" stroke="#17140f" strokeWidth="1.6">
          <rect x="45" y="56" width="12" height="8" rx="2" />
          <rect x="63" y="56" width="12" height="8" rx="2" />
          <path d="M57 60 L63 60" />
        </g>
      )}
      {/* rim light */}
      <path d="M80 40 C86 52 86 70 78 84" stroke={look.tone} strokeWidth="2.2" fill="none" opacity="0.9" strokeLinecap="round" />
      <path d="M104 128 C108 136 110 142 111 150" stroke={look.tone} strokeWidth="2" fill="none" opacity="0.7" strokeLinecap="round" />
    </svg>
  );
}
