import Link from "next/link";
import { STUDIES } from "@/content/studies";
import { adBySlug } from "@/content/work";
import { AdPlayer } from "./AdPlayer";

/** The worked examples, side by side: what the market keeps doing, and what we'd do. */
export function Examples() {
  return STUDIES.map((s, n) => (
    <li key={s.slug}>
      <AdPlayer ad={adBySlug(s.slug)!} sizes="(min-width: 1000px) 260px, 44vw" eager={n < 2} />
      <div>
        <h2><Link href={`/work/${s.slug}`} data-track={`study-${s.slug}`}>{s.category}</Link></h2>
        <dl className="versus">
          <div><dt>They</dt><dd>{s.they}</dd></div>
          <div><dt>We&apos;d</dt><dd>{s.us}</dd></div>
        </dl>
      </div>
    </li>
  ));
}
