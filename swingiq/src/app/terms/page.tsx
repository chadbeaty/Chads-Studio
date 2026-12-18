import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms" };

// TODO(owner): real terms of use. Nothing here is a legal document yet; have a lawyer write the terms before launch
// marketing, then replace this page.
export default function Terms() {
  return (
    <div className="animate-rise max-w-2xl pb-12">
      <h1 className="display mt-3 text-[2.15rem] leading-[1.02] md:text-[2.6rem]">Terms</h1>
      <div className="mt-5 space-y-5 text-[15px] leading-relaxed text-chalk-2">
        <p className="rounded-xl border border-amber/40 bg-amber-wash px-4 py-3 text-chalk">
          Gapper&apos;s terms of use are still being written. This page will hold them once they&apos;re ready.
        </p>
        <p>
          Until then, here&apos;s how Gapper handles your data: <Link href="/privacy" className="text-optic underline">Privacy</Link>.
        </p>
      </div>
    </div>
  );
}
