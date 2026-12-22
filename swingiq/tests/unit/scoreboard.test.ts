import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Scoreboard } from "@/components/live/Scoreboard";
import type { GapReading } from "@/engine/gap";

// The live-camera browser test only sees this readout when the machine tracks fast enough to give a number. This one
// always does, so a wording change can't slip past a slow machine.
describe("scoreboard readout", () => {
  const gap: GapReading = { ok: true, seconds: 0.17, plusMinus: 0.05, fps: 24, source: "cv_estimated", confidence: 0.6, verdict: "close", verdictText: "Too close to call: on time or a touch late" };
  const html = renderToStaticMarkup(createElement(Scoreboard, { n: 1, score: 80, gap, cue: { id: "solid", tone: "praise", text: "x", spoken: "x", basedOn: [] } as never, onClose: () => {} }));
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  it("shows the ± range, how sure it is and the tracking rate, and doesn't call the range one frame", () => {
    expect(text).toMatch(/Estimated ± 0\.05 s · (High|Medium) confidence · 24 fps/);
    expect(text).not.toContain("one frame");
    expect(text).toContain("Skilled hitters ≈ 0.20");
    expect(text).toContain("Too close to call");
  });
});
