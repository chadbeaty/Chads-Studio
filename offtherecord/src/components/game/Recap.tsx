"use client";
import { actorsIn, fill, type Ctx, type LogEntry, type SimState } from "@/engine/sim";
import type { Ending } from "@/engine/types";
import { STANCE, stanceOf, WorldMap } from "./WorldMap";
import { VERB, VerbIcon } from "./verbs";

/** The world you made: the final map, who moved, and the chain from each call to what it caused. */
export function WorldRecap({ ctx, state }: { ctx: Ctx; state: SimState }) {
  const { scenario } = ctx;
  const me = ctx.characters[state.character];
  const them = ctx.characters[state.counterpart];
  const actors = actorsIn(ctx, state);
  const t = (s: string) => fill(s, ctx, state);
  const roundOf = (origin: string) => scenario.rounds.findIndex((r) => r.id === origin.split(".")[0]);

  // Group the log: each move, then everything that happened before the next one.
  const groups: { move: LogEntry; after: LogEntry[] }[] = [];
  for (const e of state.log) {
    if (e.kind === "choice" || e.kind === "freeze") groups.push({ move: e, after: [] });
    else if (groups.length && e.kind !== "fire") groups[groups.length - 1].after.push(e);
  }
  const burned = state.log.filter((e) => e.kind === "fire").length;

  return (
    <>
      {actors.length > 0 && scenario.theater && (
        <section className="rise mt-6 overflow-hidden rounded-[8px] border border-line" style={{ animationDelay: "300ms" }}>
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="text-[0.7rem] font-extrabold tracking-[0.18em] text-dim">THE WORLD YOU MADE</span>
            <span className="text-[0.7rem] text-dim">{scenario.rounds.length} calls later</span>
          </div>
          <div className="aspect-[16/9]">
            <WorldMap view={scenario.theater} actors={actors} stance={state.actors} home={scenario.youAt === "host" ? them?.home : me.home} className="h-full" />
          </div>
          <ul className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2">
            {actors.map((a) => {
              const end = state.actors[a.id] ?? a.start;
              const d = end - a.start;
              const st = stanceOf(end);
              return (
                <li key={a.id} className="flex items-center gap-3 bg-black px-4 py-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: STANCE[st].color }} />
                  <span className="min-w-0 flex-1 truncate text-[0.88rem] font-semibold">{a.name}</span>
                  <span className="text-[0.74rem] text-dim">
                    {STANCE[stanceOf(a.start)].label} →{" "}
                    <b style={{ color: STANCE[st].color }}>{STANCE[st].label}</b>
                  </span>
                  <span className={`w-9 text-right text-[0.8rem] font-black tabular-nums ${d > 0 ? "text-phosphor" : d < 0 ? "text-tally" : "text-dim"}`}>{d > 0 ? `+${d}` : d}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="rise mt-6" style={{ animationDelay: "450ms" }}>
        <div className="text-[0.7rem] font-extrabold tracking-[0.18em] text-dim">HOW YOU GOT HERE</div>
        <ol className="relative mt-3 ml-3 border-l border-line">
          {groups.map((g, i) => {
            const choice = scenario.rounds[i]?.beats.flatMap((b) => b.choices).find((c) => `${scenario.rounds[i].id}.${c.id}` === g.move.origin);
            const verb = g.move.kind === "freeze" ? "stall" : (choice?.verb ?? "move");
            return (
              <li key={i} className="relative pb-4 pl-5">
                <span className="absolute -left-[13px] grid h-6 w-6 place-items-center rounded-full border border-line bg-black text-[0.7rem] font-black">{i + 1}</span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="flex items-center gap-1 text-[0.62rem] font-extrabold tracking-[0.14em] uppercase" style={{ color: VERB[verb].color }}>
                    <VerbIcon verb={verb} size={13} /> {g.move.kind === "freeze" ? "Froze" : VERB[verb].label}
                  </span>
                  {g.move.roll && <span className={`text-[0.62rem] font-extrabold tracking-[0.14em] ${g.move.roll.won ? "text-phosphor" : "text-tally"}`}>{g.move.roll.won ? `CAME OFF · ${Math.round(g.move.roll.chance * 100)}%` : `BACKFIRED · ${Math.round(g.move.roll.chance * 100)}%`}</span>}
                </div>
                <div className="mt-0.5 text-[0.98rem] font-bold">{t(g.move.headline)}</div>
                {g.after.length > 0 && (
                  <ul className="mt-1.5 space-y-1">
                    {g.after.map((e, j) => {
                      const from = e.butterfly ? roundOf(e.origin) : -1;
                      const who = e.actor ? actors.find((a) => a.id === e.actor) : undefined;
                      return (
                        <li key={j} className="flex gap-2 text-[0.84rem] leading-snug text-paper-2">
                          <span className="mt-[0.35rem] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: e.kind === "reaction" ? "#ff3a2e" : e.kind === "wildcard" ? "#ffb020" : "#c2a15a" }} />
                          <span>
                            {who && <b className="text-paper">{who.name}: </b>}
                            {t(e.headline)}
                            {from >= 0 && from !== i && <span className="ml-1 text-[0.72rem] font-bold text-brass">← from call {from + 1}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
        {burned > 0 && <p className="mt-1 text-[0.82rem] text-amber">Fires burned for {burned} turn{burned > 1 ? "s" : ""} in total.</p>}
      </section>
    </>
  );
}

/** The ending collection: one slot per ending. Found ones are named; the rest show only their hint. */
export function EndingSlots({ endings, seen, current }: { endings: Pick<Ending, "id" | "title" | "teaser">[]; seen: string[]; current: string }) {
  const found = new Set([...seen, current]);
  return (
    <section className="rise mt-6 rounded-[8px] border border-line" style={{ animationDelay: "600ms" }}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="text-[0.7rem] font-extrabold tracking-[0.18em] text-dim">ENDINGS FOUND</span>
        <span className="text-[0.8rem] font-black tabular-nums">
          {found.size} / {endings.length}
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-px bg-line">
        {endings.map((e) => {
          const got = found.has(e.id);
          const now = e.id === current;
          return (
            <li key={e.id} className={`flex items-start gap-3 bg-black px-4 py-2.5 ${now ? "bg-[rgb(194_161_90/0.08)]" : ""}`}>
              <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[3px] text-[0.66rem] font-black ${got ? "bg-brass text-ink" : "border border-dashed border-dim/60 text-dim"}`}>{got ? "✓" : "?"}</span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[0.9rem] font-bold ${got ? "" : "text-dim"}`}>
                  {got ? e.title : "Not found yet"}
                  {now && <span className="ml-2 text-[0.6rem] font-extrabold tracking-[0.16em] text-brass">{seen.includes(e.id) ? "AGAIN" : "NEW"}</span>}
                </span>
                {!got && e.teaser && <span className="block text-[0.8rem] text-paper-2 italic">{e.teaser}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
