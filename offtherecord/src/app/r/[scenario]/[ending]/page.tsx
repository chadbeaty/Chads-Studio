import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Button, MODE_NAME, Satire } from "@/components/ui";
import { FrontPage } from "@/components/FrontPage";
import type { Ending } from "@/engine/types";
import { sharedResult } from "./share";

type Props = { params: Promise<{ scenario: string; ending: string }>; searchParams: Promise<{ s?: string; c?: string; d?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const r = sharedResult((await params).scenario, (await params).ending, await searchParams);
  if (!r) return {};
  const title = `${r.ending.splash} (${r.score} points)`;
  return { title, description: `${r.scenario.title}: ${r.ending.title}. Can you do better? A satirical alternate-reality game.`, openGraph: { title, type: "website" }, twitter: { card: "summary_large_image", title } };
}

export default async function Shared({ params, searchParams }: Props) {
  const { scenario, ending } = await params;
  const r = sharedResult(scenario, ending, await searchParams);
  if (!r) notFound();
  const date = r.day ? new Date(`${r.day}T12:00:00Z`) : new Date();
  return (
    <Shell>
      <div className="pt-6 pb-10">
        <div className="kicker">SOMEONE SENT YOU THE FRONT PAGE</div>
        <div className="mt-4">
          <FrontPage
            card={{ scenario: r.scenario.id, ending: r.ending.id, title: r.scenario.title, splash: r.ending.splash, endingTitle: r.ending.title, tone: r.ending.tone as Ending["tone"], score: r.score, character: r.character, mode: r.scenario.mode, day: r.day }}
            dateLabel={date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          />
        </div>
        <h1 className="display mt-6 text-[1.8rem] leading-tight font-bold italic">Think you&apos;d have done better?</h1>
        <p className="mt-2 text-paper-2">
          {r.scenario.title} · {MODE_NAME[r.scenario.mode]}. {r.scenario.tagline}
        </p>
        <div className="mt-5 grid gap-2">
          <Button href={`/play/${r.scenario.id}`}>Play this scenario</Button>
          <Button href="/" tone="ghost">
            See today&apos;s crisis
          </Button>
        </div>
        <div className="mt-6">
          <Satire text={r.scenario.disclaimer ?? "Satire. Not real news."} />
        </div>
      </div>
    </Shell>
  );
}
