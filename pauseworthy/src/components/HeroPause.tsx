"use client";

import { useEffect, useState } from "react";
import type { Ad } from "@/content/work";
import { Player } from "./Player";

/** The pause sign made of two ads. Either button stops both, because together they are one pause button. */
export function HeroPause({ ads }: { ads: Ad[] }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setPlaying(true), 900);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="hero-pause">
      {ads.map((ad) => (
        <Player key={ad.slug} title={ad.title} alt={ad.alt} shots={ad.beats.map((line) => ({ line, image: ad.image }))} tag={ad.kind === "concept" ? "Concept" : "Client work"} aiActor={ad.aiActor} video={ad.video} sizes="(min-width: 1360px) 290px, (min-width: 720px) 21vw, 44vw" eager playing={playing} onToggle={setPlaying} />
      ))}
    </div>
  );
}
