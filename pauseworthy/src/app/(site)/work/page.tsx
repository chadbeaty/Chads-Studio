import type { Metadata } from "next";
import { Closer } from "@/components/Closer";
import { Examples } from "@/components/Examples";

export const metadata: Metadata = {
  title: "Video ad examples, with the research behind them",
  description: "Six worked examples in skincare, wellness, food, fitness, home and consumer tech: what the market keeps running, the gap, our idea, and the ad.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <>
      <section className="page-top wrap split">
        <h1>The work, and the reasons</h1>
        <p>These are concepts, for companies we made up. So are the competitors. We did it that way so nothing&apos;s hidden: you get the research, the gap, the idea and the ad.</p>
      </section>
      <section className="wrap"><ul className="work"><Examples level="h2" sizes="(min-width: 1000px) 260px, 44vw" eager={2} /></ul></section>
      <Closer title="Want to see one with your name on it?" />
    </>
  );
}
