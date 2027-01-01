import type { Metadata } from "next";
import { SITE } from "@/content/site";

export const metadata: Metadata = { title: "Privacy", description: `What ${SITE.name} keeps when you visit or send the form, where it's kept, and how to have it deleted.`, alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <section className="wrap page-top prose">
      <h1>Privacy</h1>
      <p>Short version: we keep what you type into the form, so we can reply. We don&apos;t sell it, and there are no ad trackers on this site.</p>
      <h2>When you send the form</h2>
      <p>We keep what you typed, any files you added, the date, and which page or link brought you here. It sits in private storage at Vercel, the company that hosts this site. Only we can open it.</p>
      <p>We use it to write your ad ideas and talk to you about the work. That&apos;s it.</p>
      <h2>When you just look around</h2>
      <p>We count visits and a few taps, like how many people opened the form, started it, or pressed a button. The count doesn&apos;t use cookies and doesn&apos;t know who you are. If you start the form and leave, we only see which box you stopped at, never what you wrote.</p>
      <p>While the tab is open, your browser remembers how you got here, so we can see which post or ad led to an enquiry. It&apos;s gone when you close the tab.</p>
      <h2>Getting your information deleted</h2>
      <p>Reply to any email from us, or send the form again with &ldquo;delete my information&rdquo; in the box about what you want to advertise. We&apos;ll remove everything we have from you.</p>
    </section>
  );
}
