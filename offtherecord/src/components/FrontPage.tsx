"use client";
import type { Character, Ending } from "@/engine/types";
import { Portrait } from "./Portrait";

export interface Card {
  scenario: string;
  ending: string; // ending id, for the share link
  title: string;
  splash: string;
  endingTitle: string;
  tone: Ending["tone"];
  score: number;
  character?: Character | null;
  mode: "whatif" | "conspiracy" | "chaos";
  day?: string;
}

const TONE: Record<Ending["tone"], string> = { triumph: "VICTORY", pyrrhic: "AT A COST", stalemate: "STALEMATE", disaster: "DISASTER", absurd: "ABSOLUTE CHAOS" };

/** The results screen's hero and the share card: a tabloid front page. */
export function FrontPage({ card, dateLabel }: { card: Card; dateLabel: string }) {
  return (
    <article className="paper roll relative overflow-hidden rounded-[3px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95)]">
      <header className="border-b-[3px] border-double border-ink px-4 pt-3 pb-2 text-center">
        <div className="flex items-center justify-between text-[0.62rem] font-bold tracking-[0.16em] text-ink/70">
          <span>{dateLabel}</span>
          <span>{card.day ? "DAILY CRISIS EDITION" : "SPECIAL EDITION"}</span>
        </div>
        <div className="display mt-1 text-[1.9rem] leading-none font-extrabold italic">The Morning Record</div>
      </header>
      <div className="grid grid-cols-[1fr_auto] gap-3 px-4 pt-4">
        <h1 className="display text-[2.15rem] leading-[0.98] font-extrabold uppercase sm:text-[2.6rem]">{card.splash}</h1>
        {card.character && (
          <div className="mt-1 w-[5.5rem] self-start bg-ink">
            <Portrait look={card.character.look} size={88} label={card.character.name} />
            <div className="bg-ink px-1 pb-1 text-center text-[0.6rem] font-bold tracking-wider text-paper">{card.character.short.toUpperCase()}</div>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-end justify-between gap-3 border-t border-ink/25 px-4 py-3">
        <div>
          <div className="text-[0.7rem] font-bold tracking-[0.16em] text-tally">{TONE[card.tone]}</div>
          <div className="display text-lg leading-tight font-bold italic">{card.endingTitle}</div>
          <div className="text-[0.78rem] text-ink/70">{card.title}</div>
        </div>
        <div className="stamp grid h-[4.6rem] w-[4.6rem] shrink-0 place-items-center rounded-full border-[3px] border-tally text-center text-tally" style={{ animationDelay: "700ms" }}>
          <div>
            <div className="text-[1.35rem] leading-none font-extrabold tabular-nums">{card.score}</div>
            <div className="text-[0.55rem] font-bold tracking-widest">SCORE</div>
          </div>
        </div>
      </div>
      <footer className="flex justify-between bg-ink px-4 py-1.5 text-[0.6rem] font-semibold tracking-[0.14em] text-paper/80">
        <span>OFF THE RECORD</span>
        <span>SATIRE · NOT REAL NEWS</span>
      </footer>
    </article>
  );
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the front page as a 1080×1350 PNG for sharing. */
export async function renderCard(card: Card, dateLabel: string, url: string): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d");
  if (!x) return null;
  await document.fonts?.ready;
  const css = getComputedStyle(document.documentElement);
  const serif = css.getPropertyValue("--font-bodoni").trim() || "serif";
  const sans = css.getPropertyValue("--font-rethink").trim() || "sans-serif";

  x.fillStyle = "#0f0e0c";
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#efe8d8";
  x.fillRect(40, 40, W - 80, H - 80);
  // halftone grain
  x.fillStyle = "rgba(23,20,15,0.06)";
  for (let yy = 44; yy < H - 44; yy += 8) for (let xx = 44; xx < W - 44; xx += 8) x.fillRect(xx, yy, 1.5, 1.5);

  x.fillStyle = "#17140f";
  x.font = `700 22px ${sans}`;
  x.textAlign = "left";
  x.fillText(dateLabel.toUpperCase(), 80, 100);
  x.textAlign = "right";
  x.fillText(card.day ? "DAILY CRISIS EDITION" : "SPECIAL EDITION", W - 80, 100);
  x.textAlign = "center";
  x.font = `italic 800 92px ${serif}`;
  x.fillText("The Morning Record", W / 2, 200);
  x.fillRect(80, 226, W - 160, 5);
  x.fillRect(80, 238, W - 160, 2);

  x.textAlign = "left";
  x.font = `800 104px ${serif}`;
  const lines = wrap(x, card.splash.toUpperCase(), W - 160);
  let y = 360;
  const size = lines.length > 5 ? 84 : 104;
  x.font = `800 ${size}px ${serif}`;
  for (const l of wrap(x, card.splash.toUpperCase(), W - 160)) {
    x.fillText(l, 80, y);
    y += size * 0.98;
  }

  y = Math.max(y + 30, 930);
  x.fillStyle = "rgba(23,20,15,0.3)";
  x.fillRect(80, y - 40, W - 160, 2);
  x.fillStyle = "#ff3a2e";
  x.font = `800 26px ${sans}`;
  x.fillText({ triumph: "VICTORY", pyrrhic: "AT A COST", stalemate: "STALEMATE", disaster: "DISASTER", absurd: "ABSOLUTE CHAOS" }[card.tone], 80, y);
  x.fillStyle = "#17140f";
  x.font = `italic 700 50px ${serif}`;
  x.fillText(card.endingTitle, 80, y + 60);
  x.font = `500 30px ${sans}`;
  x.fillText(`${card.title}${card.character ? ` · as ${card.character.name}` : ""}`, 80, y + 108);

  // score stamp
  x.save();
  x.translate(W - 200, y + 40);
  x.rotate(-0.07);
  x.strokeStyle = "#ff3a2e";
  x.lineWidth = 8;
  x.beginPath();
  x.arc(0, 0, 105, 0, Math.PI * 2);
  x.stroke();
  x.fillStyle = "#ff3a2e";
  x.textAlign = "center";
  x.font = `800 70px ${sans}`;
  x.fillText(String(card.score), 0, 20);
  x.font = `800 22px ${sans}`;
  x.fillText("SCORE", 0, 58);
  x.restore();

  x.fillStyle = "#17140f";
  x.fillRect(40, H - 130, W - 80, 90);
  x.fillStyle = "#efe8d8";
  x.textAlign = "left";
  x.font = `italic 800 40px ${serif}`;
  x.fillText("Off the Record", 80, H - 72);
  x.font = `600 22px ${sans}`;
  x.textAlign = "right";
  x.fillText(url.replace(/^https?:\/\//, ""), W - 80, H - 90);
  x.fillText("SATIRE · NOT REAL NEWS", W - 80, H - 60);

  return new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}
