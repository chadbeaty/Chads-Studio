import Link from "next/link";
import { BAT_PAGE_BRANDS, brandSlug } from "@/lib/batcatalog";
import { BatHandle, TaperRing } from "./BatShape";

/** Every brand as a bat hanging in the rack, its name on the barrel. Each one opens that brand's page. */
export function BatRack() {
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {BAT_PAGE_BRANDS.map((b) => (
        <li key={b.brand}>
          <Link href={`/slowpitch-bats/${brandSlug(b.brand)}`} prefetch={false} className="press group flex h-12 items-stretch rounded-r-[14px]">
            <BatHandle length={92} className="h-12" />
            <TaperRing />
            <span className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-r-[14px] border border-l-0 border-[#4a5158] bg-night-4 pl-3 pr-4 transition-colors group-hover:border-clay">
              <span className="brandline text-pretty text-[17px] leading-none text-chalk">{b.brand}</span>
              <span className="num shrink-0 text-[14px] text-chalk-3">
                {b.models.length}
                <span className="sr-only"> bats</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
