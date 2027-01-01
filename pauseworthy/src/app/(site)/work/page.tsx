import type { Metadata } from "next";
import { Closer } from "@/components/Closer";
import { WorkList } from "@/components/WorkList";

export const metadata: Metadata = {
  title: "UGC-style video ad examples",
  description: "Concept ads for skincare, fitness, food, home, software and local businesses. See the opening line, the format and the angle behind each one.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>The work</h1>
        <p>All concept work for now, for businesses we made up, so you&apos;re judging the idea and not the logo. Each one plays the opening, the middle and the ask.</p>
      </section>
      <section className="wrap"><WorkList /></section>
      <Closer title="Want one of these with your name on it?" />
    </>
  );
}
