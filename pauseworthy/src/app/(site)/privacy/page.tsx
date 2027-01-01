import type { Metadata } from "next";
import { SITE } from "@/content/site";

export const metadata: Metadata = { title: "Privacy", description: `What ${SITE.name} keeps when you visit, send the form or open a private report, where it's kept, and how to have it deleted.`, alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <section className="wrap page-top prose">
      <h1>Privacy</h1>
      <p>Short version: we keep what you tell us, so we can do the work and write back. We don&apos;t sell it, and there are no ad trackers on this site.</p>
      <h2>When you send the form</h2>
      <p>We keep what you typed, the date, and which page or link brought you here. It sits in private storage at Vercel, the company that hosts this site. Only we can open it.</p>
      <p>We use it to decide if we&apos;re a fit, research your competitors, and talk to you about the work. That&apos;s it.</p>
      <h2>If we wrote to you first</h2>
      <p>Sometimes we research a company we&apos;d like to work with before we&apos;ve met. Then we keep the company&apos;s name and website, a work contact, and our notes, all from public places. Tell us to stop and we&apos;ll delete it and won&apos;t write again.</p>
      <h2>When you open a private report</h2>
      <p>Your report has its own address that isn&apos;t listed anywhere. Anyone with the link can open it, so share it with care. We count how many times it&apos;s been opened and when. We don&apos;t know who opened it. If you tap the button to talk, we&apos;ll see that too.</p>
      <h2>When you just look around</h2>
      <p>We count visits and a few taps, like how many people opened the form, started it, or pressed a button. The count doesn&apos;t use cookies and doesn&apos;t know who you are. If you start the form and leave, we only see which box you stopped at, never what you wrote.</p>
      <p>While the tab is open, your browser remembers how you got here, so we can see which post or ad led to a request. It&apos;s gone when you close the tab.</p>
      <h2>Getting your information deleted</h2>
      <p>Reply to any email from us, or send the form again with &ldquo;delete my information&rdquo; in the last box. We&apos;ll remove everything we have about you, and your report if there is one.</p>
    </section>
  );
}
