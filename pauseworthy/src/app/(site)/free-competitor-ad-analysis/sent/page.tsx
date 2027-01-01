import type { Metadata } from "next";
import Link from "next/link";
import { AdPlayer } from "@/components/AdPlayer";
import { PROMISE } from "@/content/site";
import { adBySlug } from "@/content/work";

export const metadata: Metadata = { title: "We got it", robots: { index: false, follow: true } };

export default function Sent() {
  return (
    <section className="wrap trade-top sent">
      <div>
        <h1>Got it. Thank you.</h1>
        <p>A person is going to read that, look at your site, and check who you&apos;re up against. You&apos;ll hear from us within {PROMISE.reply}, either way. If it isn&apos;t there, check your spam folder.</p>
        <p>If it&apos;s a fit, your analysis lands in {PROMISE.analysis}, at a private link. Nobody else sees it unless you send it to them.</p>
        <p><Link href="/work" className="button line">See what one looks like</Link></p>
      </div>
      <div className="trade-ads" data-n={2}>
        {["daily-vitamins", "key-finder"].map((s) => <AdPlayer key={s} ad={adBySlug(s)!} sizes="(min-width: 900px) 24vw, 44vw" />)}
      </div>
    </section>
  );
}
