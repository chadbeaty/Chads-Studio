import { SCENARIOS } from "@/content/scenarios";
import { CHARACTER_MAP } from "@/content/characters";
import { walk } from "../tests/unit/explore";
import type { DecisionScenario } from "@/engine/types";

for (const s of SCENARIOS) {
  if (s.mode === "conspiracy") continue;
  const runs = walk(s as DecisionScenario, CHARACTER_MAP, [1, 2]);
  const runsV = walk(s as DecisionScenario, CHARACTER_MAP, [3, 4, 5, 6], (st, r) => ({ offRecord: r === st.seed % 3, ability: r === 1 }));
  const all = [...runs, ...runsV];
  const counts: Record<string, number> = {};
  for (const r of all) counts[r.ending] = (counts[r.ending] ?? 0) + 1;
  const scores = all.map((r) => r.score).sort((a, b) => a - b);
  console.log(s.id, all.length, Object.entries(counts).map(([k, v]) => `${k}:${((v / all.length) * 100).toFixed(1)}%`).join(" "), "score min/med/max", scores[0], scores[scores.length >> 1], scores[scores.length - 1]);
}
