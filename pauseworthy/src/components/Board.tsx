"use client";

import { useState } from "react";
import { brandsOn, dayWord, shortBoard, tally, type Runner } from "@/lib/board";

const MONTH = 30.44;

/** How long each ad has been running. Every bar ends today, so the long ones are the ones nobody has paused. Pick an
    idea and the ads built on it light up. Used by the examples on the site and by the private reports. Give it `brief`, a
    title for the short version, and it starts as three bars and opens up when someone asks for the rest. */
export function Board({ board, title, note, brief, children }: { board: Runner[]; title: string; note?: string; brief?: string; children?: React.ReactNode }) {
  const ideas = tally(board);
  const picks = ideas.slice(0, 3);
  const [idea, setIdea] = useState(picks[0]?.idea ?? "");
  const [all, setAll] = useState(!brief);
  const now = ideas.find((t) => t.idea === idea);
  const brands = brandsOn(board);
  const months = Math.max(1, Math.ceil(Math.max(...board.map((r) => r.days)) / MONTH));
  return (
    <figure className="board" data-short={!all || undefined}>
      <figcaption className="board-title">{all ? title : brief}</figcaption>
      {all && picks.length > 1 && (
        <div className="board-picks" role="group" aria-label="Light up one idea">
          {picks.map((t) => (
            <button key={t.idea} type="button" aria-pressed={t.idea === idea} onClick={() => setIdea(t.idea)}>{t.idea}</button>
          ))}
        </div>
      )}
      <p className="board-axis" aria-hidden="true"><span>{months === 1 ? "A month ago" : `${months} months ago`}</span><span>Today</span></p>
      <ol className="board-rows">
        {(all ? board : shortBoard(board)).map((r, i) => (
          <li key={i} data-on={r.idea === idea || undefined} style={{ "--run": r.days / (months * MONTH), "--n": i } as React.CSSProperties}>
            <p className="board-line">{!all ? r.brand : r.link ? <a href={r.link} target="_blank" rel="noreferrer nofollow">{r.line}</a> : r.line}</p>
            {all && <p className="board-by">{r.brand}. {r.idea}</p>}
            <p className="board-days">{dayWord(r.days)}</p>
            <div className="board-track"><i /></div>
          </li>
        ))}
      </ol>
      {all && now && (
        <p className="board-said" role="status">
          <strong>{now.idea}:</strong> {now.ads === 1 ? "one ad" : `${now.ads} ads`} from {now.brands} of the {brands} brands. The oldest has been up {dayWord(now.longest)}.
        </p>
      )}
      {brief && (
        <button
          type="button"
          className="link"
          aria-expanded={all}
          data-track={all ? undefined : "board-open"}
          onClick={() => {
            setAll(!all);
            setIdea(picks[0].idea);
          }}
        >
          {all ? "Show less" : `See all ${board.length} ads`}
        </button>
      )}
      {all && children}
      {note && <p className="board-note">{note}</p>}
    </figure>
  );
}
