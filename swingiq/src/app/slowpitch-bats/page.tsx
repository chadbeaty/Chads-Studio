import { BatFinder } from "@/components/bats/BatFinder";
import { BatDnaCall, BatNotes } from "@/components/bats/BatNotes";
import { BatRack } from "@/components/bats/BatRack";
import { BAT_MODEL_COUNT, BAT_PAGE_BRANDS } from "@/lib/batcatalog";
import { batPageMeta } from "./meta";

const title = `Slowpitch softball bats: search ${BAT_MODEL_COUNT} by brand, load and stamp`;
const description = `Look up ${BAT_MODEL_COUNT} slowpitch softball bats from ${BAT_PAGE_BRANDS.length} brands. See which are end-loaded, half-ounce or balanced, and which carry a USSSA, USA/ASA or senior stamp. Free, no account.`;

export const metadata = batPageMeta("/slowpitch-bats", title, description);

export default function SlowpitchBatsPage() {
  return (
    <>
      <div className="mx-auto max-w-[77.5rem] px-4 pb-16 pt-8 md:px-8 md:pb-24 md:pt-14 xl:px-14">
        <h1 className="display max-w-[12ch] text-[2.9rem] leading-[0.88] sm:max-w-none md:text-[4.5rem]">Find your slowpitch bat</h1>
        <p className="mb-7 mt-4 max-w-[52ch] text-pretty text-[17px] leading-relaxed text-chalk-2 md:mb-9">
          {BAT_MODEL_COUNT} bats from {BAT_PAGE_BRANDS.length} brands. See how each one is loaded and what stamp it carries.
        </p>
        <BatFinder>
          <section aria-labelledby="rack-title" className="mt-12">
            <h2 id="rack-title" className="display mb-5 text-[1.7rem] md:text-[2.1rem]">Or grab a brand</h2>
            <BatRack />
          </section>
        </BatFinder>
        <div className="mt-16 md:mt-24">
          <BatNotes />
        </div>
      </div>
      <BatDnaCall />
    </>
  );
}
