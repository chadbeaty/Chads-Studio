"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COUNTRIES, MAP_H, MAP_W } from "@/content/world-map";
import type { Actor } from "@/engine/types";

// The live world: Natural Earth outlines drawn as a halftone light table. Actors' countries take the colour of
// their stance toward the player, flash when it moves, and can be tapped to inspect. Nothing here is decoration:
// every colour is a number from the engine.

export type Stance = "ally" | "friendly" | "neutral" | "wary" | "hostile";

export function stanceOf(v: number): Stance {
  if (v >= 70) return "ally";
  if (v >= 55) return "friendly";
  if (v >= 40) return "neutral";
  if (v >= 25) return "wary";
  return "hostile";
}

export const STANCE: Record<Stance, { label: string; color: string }> = {
  ally: { label: "Ally", color: "#7cf5b4" },
  friendly: { label: "Friendly", color: "#b8e8a0" },
  neutral: { label: "Neutral", color: "#b9ab86" },
  wary: { label: "Wary", color: "#ffb020" },
  hostile: { label: "Hostile", color: "#ff3a2e" },
};

const HOME = "#c2a15a";
/** Offsets (in label units) for markers sharing a country: a small ring around the centre. */
const ring = (n = 0): [number, number] => (n === 0 ? [0, 0] : [Math.cos(((n - 1) * 72 - 90) * (Math.PI / 180)) * 20, Math.sin(((n - 1) * 72 - 90) * (Math.PI / 180)) * 20]);
const BY_ID = new Map(COUNTRIES.map((c) => [c.id, c]));

export interface Hotspot {
  id: string;
  /** World-map country the marker sits on. */
  country: string;
  kind: "fire" | "event" | "you";
  label?: string;
  /** Several markers on one country stack upwards. */
  stack?: number;
}

export function WorldMap({
  view = [0, 0, MAP_W, MAP_H],
  actors = [],
  stance = {},
  home = [],
  hotspots = [],
  flash = {},
  selected,
  onSelect,
  labels = true,
  className = "",
}: {
  view?: [number, number, number, number];
  actors?: Actor[];
  stance?: Record<string, number>;
  home?: string[];
  hotspots?: Hotspot[];
  /** Actor id → a key that changes whenever its stance just moved (restarts the flash). */
  flash?: Record<string, string>;
  selected?: string | null;
  onSelect?: (actorId: string | null) => void;
  labels?: boolean;
  className?: string;
}) {
  const owner = useMemo(() => {
    const m = new Map<string, string>();
    for (const a of actors) for (const c of a.countries) m.set(c, a.id);
    return m;
  }, [actors]);
  const k = view[2] / MAP_W; // line and pattern scale
  // Labels and markers are sized in screen pixels, so they stay readable however the map is cropped.
  const ref = useRef<SVGSVGElement>(null);
  const [px, setPx] = useState(view[2] / 390);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setPx(1 / Math.max(r.width / view[2], r.height / view[3]));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);
  const u = px * 1.2; // one label unit ≈ 1.2 screen pixels
  const visible = useMemo(() => {
    const [x, y, w, h] = view;
    const pad = 60;
    return COUNTRIES.filter((c) => c.c[0] > x - pad * 4 && c.c[0] < x + w + pad * 4 && c.c[1] > y - pad * 3 && c.c[1] < y + h + pad * 3);
  }, [view]);

  return (
    <svg
      ref={ref}
      viewBox={view.join(" ")}
      className={`block w-full select-none ${className}`}
      role="img"
      aria-label="World map"
      preserveAspectRatio="xMidYMid slice"
      onClick={() => onSelect?.(null)}
    >
      <defs>
        <pattern id="wm-sea" width={8 * k} height={8 * k} patternUnits="userSpaceOnUse">
          <circle cx={4 * k} cy={4 * k} r={0.55 * k} fill="#2a2620" />
        </pattern>
        <pattern id="wm-land" width={3.2 * k} height={3.2 * k} patternUnits="userSpaceOnUse">
          <circle cx={1.6 * k} cy={1.6 * k} r={0.95 * k} fill="#4a4335" />
        </pattern>
        {[...Object.entries(STANCE).map(([s, v]) => [s, v.color] as const), ["home", HOME] as const].map(([s, color]) => (
          <pattern key={s} id={`wm-${s}`} width={3.2 * k} height={3.2 * k} patternUnits="userSpaceOnUse">
            <circle cx={1.6 * k} cy={1.6 * k} r={1.25 * k} fill={color} />
          </pattern>
        ))}
        <radialGradient id="wm-vignette" cx="50%" cy="45%" r="75%">
          <stop offset="0.55" stopColor="#0f0e0c" stopOpacity="0" />
          <stop offset="1" stopColor="#0f0e0c" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <rect x={view[0] - 200} y={view[1] - 200} width={view[2] + 400} height={view[3] + 400} fill="#13110e" />
      <rect x={view[0] - 200} y={view[1] - 200} width={view[2] + 400} height={view[3] + 400} fill="url(#wm-sea)" />

      {visible.map((c) => {
        const actorId = owner.get(c.id);
        const isHome = home.includes(c.id);
        if (actorId || isHome) return null;
        return <path key={c.id} d={c.d} fill="url(#wm-land)" stroke="#5a5141" strokeWidth={0.35 * k} />;
      })}

      {home.map((id) => {
        const c = BY_ID.get(id);
        if (!c || owner.has(id)) return null;
        return (
          <g key={`home-${id}`}>
            <path d={c.d} fill={HOME} fillOpacity={0.18} />
            <path d={c.d} fill="url(#wm-home)" stroke={HOME} strokeWidth={0.8 * k} />
          </g>
        );
      })}

      {actors.map((a) => {
        const st = stanceOf(stance[a.id] ?? a.start);
        const color = STANCE[st].color;
        const on = selected === a.id;
        return (
          <g
            key={`${a.id}-${flash[a.id] ?? ""}`}
            className={`cursor-pointer ${flash[a.id] ? "wm-flash" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(on ? null : a.id);
            }}
            role="button"
            aria-label={`${a.name}: ${STANCE[st].label}`}
          >
            {a.countries.map((id) => {
              const c = BY_ID.get(id);
              if (!c) return null;
              return (
                <g key={id}>
                  <path d={c.d} fill={color} fillOpacity={on ? 0.42 : 0.2} />
                  <path d={c.d} fill={`url(#wm-${st})`} stroke={color} strokeWidth={(on ? 1.6 : 0.9) * k} />
                </g>
              );
            })}
          </g>
        );
      })}

      <rect x={view[0] - 200} y={view[1] - 200} width={view[2] + 400} height={view[3] + 400} fill="url(#wm-vignette)" pointerEvents="none" />

      {hotspots.map((h) => {
        const c = BY_ID.get(h.country);
        if (!c) return null;
        const [x, y] = c.c;
        const color = h.kind === "fire" ? "#ffb020" : h.kind === "you" ? HOME : "#ff3a2e";
        return (
          <g key={h.id} pointerEvents="none" transform={`translate(${x + ring(h.stack)[0] * u} ${y + ring(h.stack)[1] * u})`}>
            <circle r={9 * u} fill="none" stroke={color} strokeWidth={1.4 * u} className="wm-ping" />
            <circle r={9 * u} fill="none" stroke={color} strokeWidth={1.4 * u} className="wm-ping" style={{ animationDelay: "0.9s" }} />
            <circle r={3.2 * u} fill={color} />
            {h.label && (
              <text y={-12 * u} textAnchor="middle" fontSize={9 * u} fontWeight={800} fill={color} letterSpacing={0.6 * u} style={{ paintOrder: "stroke" }} stroke="#0f0e0c" strokeWidth={3 * u}>
                {h.label.toUpperCase()}
              </text>
            )}
          </g>
        );
      })}

      {labels &&
        actors.map((a) => {
          const c = BY_ID.get(a.countries[0]);
          if (!c) return null;
          const v = stance[a.id] ?? a.start;
          const color = STANCE[stanceOf(v)].color;
          const w = Math.max(a.name.length * 6.4 + 14, 44) * u;
          return (
            <g
              key={`label-${a.id}`}
              transform={`translate(${c.c[0]} ${c.c[1] + 4 * u})`}
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(selected === a.id ? null : a.id);
              }}
            >
              <rect x={-w / 2} y={-8 * u} width={w} height={16 * u} rx={3 * u} fill="#0f0e0c" fillOpacity={0.88} stroke={color} strokeWidth={0.8 * u} />
              <text textAnchor="middle" y={1.2 * u} fontSize={8.4 * u} fontWeight={800} fill="#efe8d8" letterSpacing={0.4 * u}>
                {a.name.toUpperCase()}
              </text>
              <rect x={-w / 2 + 3 * u} y={4.6 * u} width={w - 6 * u} height={1.6 * u} fill="#2a2620" />
              <rect x={-w / 2 + 3 * u} y={4.6 * u} width={((w - 6 * u) * v) / 100} height={1.6 * u} fill={color} />
            </g>
          );
        })}
    </svg>
  );
}
