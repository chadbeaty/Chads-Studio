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
        <p>A person is going to read that and write {PROMISE.freeConcepts} ad ideas for you. Look for an email from us within {PROMISE.reply}. If it isn&apos;t there, check your spam folder.</p>
        <p>Have your best product photos or a few phone clips handy. If you like an idea, that&apos;s the next thing we&apos;ll ask for.</p>
        <p><Link href="/work" className="button line">{"See more of our work"}</Link></p>
      </div>
      <div className="trade-ads" data-n={2}>
        {["lemon-soda", "ac-tune-up"].map((s) => <AdPlayer key={s} ad={adBySlug(s)!} sizes="(min-width: 900px) 24vw, 44vw" />)}
      </div>
    </section>
  );
}
