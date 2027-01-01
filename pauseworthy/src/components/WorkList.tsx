"use client";

import { useState } from "react";
import { ADS, CATEGORIES, type Category } from "@/content/work";
import { AdPlayer } from "./AdPlayer";

export function WorkList() {
  const [only, setOnly] = useState<Category | null>(null);
  const shown = ADS.filter((a) => !only || a.category === only).length;
  return (
    <>
      <div className="filter" role="group" aria-label="Show one kind of business">
        {[null, ...CATEGORIES].map((c) => (
          <button key={c ?? "all"} type="button" aria-pressed={only === c} onClick={() => setOnly(c)}>
            {c ?? "Everything"}
          </button>
        ))}
      </div>
      <p className="sr" role="status">{`${shown} ${shown === 1 ? "ad" : "ads"} showing`}</p>
      <ul className="work">
        {ADS.map((ad, i) => (
          <li key={ad.slug} id={ad.slug} hidden={Boolean(only) && ad.category !== only}>
            <AdPlayer ad={ad} sizes="(min-width: 1100px) 280px, (min-width: 640px) 30vw, 44vw" eager={i < 2} />
            <div className="work-about">
              <h2>{ad.title}</h2>
              <p>{ad.summary}</p>
              <dl>
                <div><dt>Industry</dt><dd><a href={`/industries/${ad.industrySlug}`}>{ad.industry}</a></dd></div>
                <div><dt>Format</dt><dd>{ad.format}</dd></div>
                <div><dt>Angle</dt><dd>{ad.angle}</dd></div>
              </dl>
              <a className="link" href={`/free-ad-concepts?like=${ad.slug}`} data-track={`like-${ad.slug}`}>Get ideas like this one</a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
