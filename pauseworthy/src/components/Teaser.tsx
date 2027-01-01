import Link from "next/link";
import type { Study } from "@/content/studies";
import { adBySlug } from "@/content/work";
import { TAGS } from "./AdPlayer";
import { Still } from "./Player";

/** One example as a single picture you can tap. No controls: the full ad and the thinking are on its own page. */
export function Teaser({ study }: { study: Study }) {
  const ad = adBySlug(study.slug)!;
  return (
    <Link href={`/work/${study.slug}`} className="teaser" data-track={`study-${study.slug}`}>
      <span className="player">
        <Still image={ad.image} alt={ad.alt} sizes="(min-width: 900px) 250px, 58vw" />
        <span className="player-line" data-on><span>{ad.beats[0]}</span></span>
        <span className="player-tag">{ad.aiActor ? `${TAGS[ad.kind]}. AI actor` : TAGS[ad.kind]}</span>
      </span>
      <strong>{study.category}</strong>
    </Link>
  );
}
