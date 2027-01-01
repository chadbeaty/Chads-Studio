"use client";

import { useState } from "react";
import { MIX } from "@/content/work";
import { Player } from "./Player";

const COLS = [
  { key: "openings", title: "Opening", options: MIX.openings },
  { key: "middles", title: "Middle", options: MIX.middles },
  { key: "closes", title: "Ask", options: MIX.closes },
] as const;

export function Mixer() {
  const [pick, setPick] = useState([0, 0, 0]);
  const [last, setLast] = useState(0);
  const shots = COLS.map((c, i) => c.options[pick[i]]);
  return (
    <div className="mixer">
      <div className="mixer-screen">
        <Player key={pick.join()} title="lemon soda, your version" alt="A lime green can of lemon soda." shots={shots.map((s) => ({ line: s.line, image: s.image }))} tag="Concept" sizes="(min-width: 900px) 320px, 62vw" autoPlay start={last} />
      </div>
      <div className="mixer-board">
        {COLS.map((c, i) => (
          <fieldset key={c.key}>
            <legend>{c.title}</legend>
            {c.options.map((o, j) => (
              <label key={o.label}>
                <input type="radio" name={`mix-${c.key}`} checked={pick[i] === j} onChange={() => {
                  setPick(pick.map((p, k) => (k === i ? j : p)));
                  setLast(i);
                }} />
                <span>
                  <strong>{o.label}</strong>
                  {o.line}
                </span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
