import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE } from "@/brand/site";
import { BatFinder } from "@/components/bats/BatFinder";
import { BatDnaCall, BatNotes } from "@/components/bats/BatNotes";
import { BatRack } from "@/components/bats/BatRack";
import { BAT_PAGE_BRANDS, brandFromSlug, brandSlug } from "@/lib/batcatalog";
import { batPageMeta } from "../meta";

type Props = { params: Promise<{ brand: string }> };

/** One page per brand, all built ahead of time. Anything else is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => BAT_PAGE_BRANDS.map((b) => ({ brand: brandSlug(b.brand) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = brandFromSlug((await params).brand);
  if (!b) return {};
  const few = b.models.slice(0, 5).map((m) => m.name).join(", ");
  return batPageMeta(
    `/slowpitch-bats/${brandSlug(b.brand)}`,
    `${b.brand} slowpitch bats: all ${b.models.length} we know, with load and stamp`,
    `${b.models.length} ${b.brand} slowpitch softball bats, A to Z: ${few}${b.models.length > 5 ? " and more" : ""}. See how each is loaded and which stamp it carries.`,
  );
}

export default async function BrandBatsPage({ params }: Props) {
  const b = brandFromSlug((await params).brand);
  if (!b) notFound();
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Slowpitch bats", item: `${SITE.url}/slowpitch-bats` },
      { "@type": "ListItem", position: 2, name: b.brand, item: `${SITE.url}/slowpitch-bats/${brandSlug(b.brand)}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <div className="mx-auto max-w-[77.5rem] px-4 pb-16 pt-5 md:px-8 md:pb-24 md:pt-8 xl:px-14">
        <Link href="/slowpitch-bats" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-bold text-chalk-2 hover:text-chalk">
          <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
            <path d="M15 6H2M7 1L2 6l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          All brands
        </Link>
        <h1 className="display mt-3 text-[2.6rem] leading-[0.88] md:text-[4.5rem]">{b.brand} slowpitch bats</h1>
        <p className="mb-7 mt-4 max-w-[52ch] text-pretty text-[17px] leading-relaxed text-chalk-2">
          {b.models.length} {b.models.length === 1 ? "bat" : "bats"}, A to Z, with how each one is loaded and what stamp it carries.
        </p>
        <BatFinder brand={b.brand} />
        <div className="mt-16 md:mt-24">
          <BatNotes />
        </div>
        <section aria-labelledby="rack-title" className="mt-16 md:mt-24">
          <h2 id="rack-title" className="display mb-5 text-[1.7rem] md:text-[2.1rem]">Grab another brand</h2>
          <BatRack />
        </section>
      </div>
      <BatDnaCall />
    </>
  );
}
