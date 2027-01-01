import type { Metadata } from "next";
import { Closer } from "@/components/Closer";

export const metadata: Metadata = {
  title: "Our standards on research, rights and AI",
  description: "How we research competitors without scraping or copying, when we use AI and how we label it, and the claims we won't make in an ad or about one.",
  alternates: { canonical: "/standards" },
};

const RULES: [string, [string, string][]][] = [
  ["On research", [
    ["Public sources, read by a person", "We use ad libraries the platforms publish, and we go through them by hand. No scraping, no fake accounts, no leaked data."],
    ["Long-running isn't the same as profitable", "How long an ad has been up is a fact. Why it's still up is a guess. We always tell you which one you're reading."],
    ["We study ads. We don't copy them", "No lifted scripts, footage, music or design. We look for the idea underneath, then write something that could only be yours."],
  ]],
  ["On AI", [
    ["AI actors get a label", "If someone in the ad was made with AI, the ad says so where people can see it. New York already requires it. We do it everywhere."],
    ["No fake customers", "An AI actor can explain your product. It can't say it bought it, used it, or got results from it. Reviews and customer stories come from real customers who said yes."],
    ["A person signs off", "People pick the ideas, write the scripts and check the cut. Nothing goes to you until somebody here has watched it all the way through."],
  ]],
  ["On rights and claims", [
    ["No borrowed faces or voices", "No celebrities, no lookalikes, no copying a real person without their written permission."],
    ["Everything's licensed", "Music, footage, fonts and creators. We keep the paperwork, and you can have it."],
    ["Your product stays your product", "We work from your real photos and check the color, the shape and the label. What's in the ad should match what shows up at the door."],
    ["Claims you can back up", "If a line needs proof, we ask for the proof. If there isn't any, we write a better line."],
  ]],
];

export default function Standards() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>Our standards</h1>
        <p>Your legal team is going to ask, so here it is up front. Where we get our research, what AI does and doesn&apos;t do, and what we won&apos;t put in an ad.</p>
      </section>
      {RULES.map(([name, rules]) => (
        <section className="make" key={name}>
          <div className="wrap side">
            <h2>{name}</h2>
            <dl>{rules.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          </div>
        </section>
      ))}
      <Closer />
    </>
  );
}
