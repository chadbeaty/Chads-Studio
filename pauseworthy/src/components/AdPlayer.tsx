import type { Ad } from "@/content/work";
import { Player } from "./Player";

export const TAGS = { concept: "Concept", client: "Client work" } as const;

export function AdPlayer({ ad, ...rest }: { ad: Ad; sizes: string; eager?: boolean; autoPlay?: boolean }) {
  return <Player title={ad.title} alt={ad.alt} shots={ad.beats.map((line) => ({ line, image: ad.image }))} tag={TAGS[ad.kind]} aiActor={ad.aiActor} video={ad.video} {...rest} />;
}
