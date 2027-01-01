import type { Metadata } from "next";
import { Closer } from "@/components/Closer";

export const metadata: Metadata = {
  title: "How we use AI",
  description: "What AI does in our ads, what people do, and the lines we don't cross: labelled AI actors, no fake customers, no borrowed faces or voices.",
  alternates: { canonical: "/how-we-use-ai" },
};

export default function HowWeUseAi() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>How we use AI</h1>
        <p>We use AI to make footage and voices. People come up with the ideas, write the scripts, cut the ads and check them. Here&apos;s where we draw the lines.</p>
      </section>
      <section className="make">
        <div className="wrap side">
          <h2>Our rules</h2>
          <dl>
            <div><dt>AI actors get a label</dt><dd>If someone in the ad was made with AI, the ad says so where people can see it. New York already requires it. We do it everywhere.</dd></div>
            <div><dt>No fake customers</dt><dd>An AI actor can explain your product. It can&apos;t say it bought it, used it, or got results from it. Reviews and customer stories come from real customers who said yes.</dd></div>
            <div><dt>No borrowed faces or voices</dt><dd>No celebrities, no lookalikes, no copying a real person without their written permission.</dd></div>
            <div><dt>Your product stays your product</dt><dd>We work from your photos and check the color, the shape and the label. What&apos;s in the ad should match what shows up at the door.</dd></div>
            <div><dt>A person signs off</dt><dd>Nothing goes to you until somebody here has watched it all the way through.</dd></div>
          </dl>
        </div>
      </section>
      <Closer />
    </>
  );
}
