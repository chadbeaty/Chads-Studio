import Link from "next/link";
import { STUDIES } from "@/content/studies";
import { adBySlug } from "@/content/work";
import { AdPlayer } from "./AdPlayer";

/** The worked examples, side by side: what the market keeps doing, and what we'd do. */
export function Examples({ level: H = "h3", sizes, eager = 0, skip }: { level?: "h2" | "h3"; sizes: string; eager?: number; skip?: string }) {
  return STUDIES.filter((s) => s.slug !== skip).map((s, n) => {
    const ad = adBySlug(s.slug)!;
    return (
      <li key={s.slug}>
        <AdPlayer ad={ad} sizes={sizes} eager={n < eager} />
        <div>
          <H><Link href={`/work/${s.slug}`} data-track={`study-${s.slug}`}>{s.category}</Link></H>
          <dl className="versus">
            <div><dt>They</dt><dd>{s.they}</dd></div>
            <div><dt>We&apos;d</dt><dd>{s.us}</dd></div>
          </dl>
        </div>
      </li>
    );
  });
}
