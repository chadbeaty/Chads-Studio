import type { Metadata } from "next";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui";

export const metadata: Metadata = { title: "About, satire policy and privacy" };

function Block({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-8 scroll-mt-20">
      <h2 className="display text-[1.5rem] leading-tight font-bold italic">{title}</h2>
      <div className="mt-2 space-y-3 text-[0.98rem] leading-relaxed text-paper-2">{children}</div>
    </section>
  );
}

export default function About() {
  return (
    <Shell>
      <article className="pt-6 pb-12">
        <div className="kicker">THE SMALL PRINT, IN LARGE PRINT</div>
        <h1 className="display mt-1 text-[2.5rem] leading-none font-extrabold italic">What this is</h1>
        <p className="mt-3 text-[1.05rem]">
          Off the Record is a satirical strategy game. You make the calls in alternate realities, chase invented conspiracies, and cause glorious chaos. Games take about three minutes. There&apos;s a new crisis every day.
        </p>

        <Block id="satire" title="Satire policy">
          <p>
            <b className="text-paper">It&apos;s fiction.</b> Public figures appear as exaggerated, fictionalised characters. Nothing they &ldquo;say&rdquo; in the game is a real quote, and no scenario describes real events, real private conversations or real documents. Nothing here is a prediction.
          </p>
          <p>
            <b className="text-paper">Conspiracy cases use invented people only.</b> Every suspect, company, document and piece of evidence in Conspiracy mode is made up, and every document is stamped as fictional. Real people are never accused of anything.
          </p>
          <p>
            <b className="text-paper">The game rewards good evidence.</b> In Conspiracy mode, planted and misleading evidence costs you. Swallowing the juiciest rumour is how you lose.
          </p>
          <p>Character art is original illustration (silhouettes and styling), not photos.</p>
        </Block>

        <Block id="fair" title="How scores work">
          <p>Every outcome comes from a fixed set of rules written into the game, not from an AI. The same choices with the same luck always give the same result.</p>
          <p>When the online features are on, the server replays your game from your choices before it counts your score, so leaderboards can&apos;t be faked from a phone.</p>
          <p>Character numbers (Influence, Negotiation and the rest) are invented for the game. They aren&apos;t ratings of real people.</p>
        </Block>

        <Block id="community" title="Player scenarios and reports">
          <p>Anyone with an account can write a scenario. Each one is checked automatically and then approved by a human moderator before it goes public. Threats, slurs, sexual content, links, contact details and anything presented as real evidence aren&apos;t allowed.</p>
          <p>See something that breaks the rules? Use the Report button on it. Moderators can remove content and suspend accounts.</p>
        </Block>

        <Block id="privacy" title="Privacy">
          <p>
            <b className="text-paper">As a guest,</b> your games are saved on your phone only. We count a few anonymous events (game started, finished, shared and the like) against a random device id so we can see whether the game works. No name, no email, no location, no ads, no tracking pixels.
          </p>
          <p>
            <b className="text-paper">With an account,</b> we keep your email (to sign in), your leaderboard name, your finished games, your votes and any scenarios you send. You can erase this phone&apos;s data from your profile at any time.
          </p>
          <p>We don&apos;t sell data, and we don&apos;t share it with advertisers.</p>
        </Block>

        <div className="mt-10">
          <Button href="/">Back to the game</Button>
        </div>
      </article>
    </Shell>
  );
}
