import { BAT_CATALOG_UPDATED } from "@/lib/batcatalog";
import { MIN_SWINGS_TO_COMPARE } from "@/lib/batdna";
import { ButtonLink } from "@/components/ui";
import { LoadBat } from "./BatShape";

const updated = new Date(`${BAT_CATALOG_UPDATED}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

const link = "font-bold text-chalk underline decoration-line-2 underline-offset-4 hover:decoration-clay";

/**
 * What the loads and stamps mean. Facts checked 2026-12-23: USSSA 1.20 BPF (usssa.com licensed list), USA Softball
 * 98 mph (usasoftball.com certified equipment), NSA 1.20 and SSUSA 1.21 (Axe Bat's certification guides), SSUSA logo
 * rule and over-40 play (seniorsoftball.com).
 */
export function BatNotes() {
  return (
    <section aria-labelledby="read-title" className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
      <div>
        <h2 id="read-title" className="display text-[1.7rem] md:text-[2.1rem]">How it&apos;s loaded</h2>
        <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-chalk-2">Load is where the weight sits. The silver on each drawing is the extra weight out at the end.</p>
        <dl className="mt-5 border-t border-line">
          {(
            [
              ["end-loaded", "End-loaded", "An ounce or more extra at the end. More behind the ball, slower to get around."],
              ["half-end", "Half-ounce", "A little extra at the end. In between the other two."],
              ["balanced", "Balanced", "No extra at the end. The easiest one to get through the zone."],
              [null, "Dashed line", "We couldn't find the load, so we left it open."],
            ] as const
          ).map(([k, t, d]) => (
            <div key={t} className="flex items-center gap-4 border-b border-line py-3">
              <LoadBat load={k} className="w-[92px] shrink-0" />
              <div>
                <dt className="text-[16px] font-bold text-chalk">{t}</dt>
                <dd className="text-[15px] leading-snug text-chalk-2">{d}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h2 className="display text-[1.7rem] md:text-[2.1rem]">Which stamp you need</h2>
        <p className="mt-3 max-w-[56ch] text-[16px] leading-relaxed text-chalk-2">Your league picks the stamp, not the bat maker. One stamp doesn&apos;t get you in everywhere, so ask before you buy.</p>
        <dl className="mt-5 border-t border-line text-[15px] leading-snug">
          <div className="border-b border-line py-3">
            <dt className="text-[16px] font-bold text-chalk">USSSA</dt>
            <dd className="text-chalk-2">
              The 1.20 BPF standard. <a className={link} href="https://usssa.com/slowpitch/slowpitch-licensed-softball-bat-ball-manufacturers" rel="noopener">USSSA&apos;s licensed makers</a>
            </dd>
          </div>
          <div className="border-b border-line py-3">
            <dt className="text-[16px] font-bold text-chalk">USA/ASA</dt>
            <dd className="text-chalk-2">
              USA Softball, which used to be ASA. The ball can come off at 98 mph, tops. <a className={link} href="https://www.usasoftball.com/certified-equipment/" rel="noopener">USA Softball&apos;s certified list</a>
            </dd>
          </div>
          <div className="border-b border-line py-3">
            <dt className="text-[16px] font-bold text-chalk">SSUSA (senior)</dt>
            <dd className="text-chalk-2">
              Senior Softball USA, for players over 40. A hotter bat, at 1.21 BPF. <a className={link} href="https://seniorsoftball.com/?page=37" rel="noopener">Senior Softball&apos;s approved list</a>
            </dd>
          </div>
          <div className="border-b border-line py-3">
            <dt className="text-[16px] font-bold text-chalk">NSA and ISA</dt>
            <dd className="text-chalk-2">Two more associations. You&apos;ll usually see these next to a USSSA stamp.</dd>
          </div>
        </dl>
      </div>
      <p className="max-w-[78ch] text-[14px] leading-relaxed text-chalk-3 lg:col-span-2">
        Last updated {updated}. Loads and stamps come from store, maker and resale listings, and some bats were made more than one way. Go by the stamp on the bat in your hands and your league&apos;s list. Gapper doesn&apos;t sell bats and isn&apos;t
        connected to any of these brands. New bats come out all the time, so this isn&apos;t every bat ever made.
      </p>
    </section>
  );
}

/** Why a bat page belongs to Gapper: Bat DNA tells you which one you swing best. */
export function BatDnaCall() {
  return (
    <section aria-labelledby="dna-title" className="carbon border-y border-white/[0.07]">
      <div className="mx-auto flex max-w-[77.5rem] flex-col gap-6 px-4 py-12 md:flex-row md:items-end md:justify-between md:px-8 md:py-16 xl:px-14">
        <div>
          <h2 id="dna-title" className="display max-w-[16ch] text-[2.1rem] md:text-[3rem]">Which one do you swing best?</h2>
          <p className="mt-4 max-w-[54ch] text-[16px] leading-relaxed text-chalk-2">
            Add your bats to Gapper and film your swings on your phone. After {MIN_SWINGS_TO_COMPARE} swings with each, you can put two bats side by side and see which one you&apos;re more consistent with. Free, no account.
          </p>
        </div>
        <ButtonLink href="/start" size="lg" className="shrink-0">Analyze your swing</ButtonLink>
      </div>
    </section>
  );
}
