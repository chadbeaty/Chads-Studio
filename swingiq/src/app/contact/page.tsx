import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contact and support" };

// TODO(owner): a real support address (Apple also requires one before App Store submission; see
// native-ios/APP-STORE.md). Don't put an address here until the inbox exists.
export default function Contact() {
  return (
    <div className="animate-rise max-w-2xl pb-12">
      <h1 className="display mt-3 text-[2.15rem] leading-[1.02] md:text-[2.6rem]">Contact and support</h1>
      <div className="mt-5 space-y-5 text-[15px] leading-relaxed text-chalk-2">
        <p className="rounded-xl border border-amber/40 bg-amber-wash px-4 py-3 text-chalk">
          A support inbox is being set up. There&apos;s no contact address on this site yet; this page will have it soon.
        </p>
        <p>Most questions are answered here:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li><Link href="/guide" className="text-optic underline">Camera setup guide</Link>: where to put the phone and how to film for speed.</li>
          <li><Link href="/how-it-works" className="text-optic underline">How Gapper measures</Link>: what each number means and how sure it is.</li>
          <li><Link href="/privacy" className="text-optic underline">Privacy</Link>: where your swings and video live.</li>
        </ul>
      </div>
    </div>
  );
}
