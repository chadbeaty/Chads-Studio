import type { NicheNumbers } from "./economics";
import type { Niche, Settings } from "./types";

/*
  The verdict for one niche version. Judges purchases and profit, never likes or follows.
  The thresholds are starting rules in Settings; change them as you learn your own numbers.
  Order matters: the first rule that fits wins.
*/

export type VerdictKind = "setup" | "testing" | "fix-creative" | "fix-page" | "fix-margin" | "scale" | "kill" | "killed";

export type Verdict = { kind: VerdictKind; label: string; why: string; next: string };

export function verdictFor(niche: Niche, n: NicheNumbers, s: Settings): Verdict {
  if (niche.stage === "killed") return { kind: "killed", label: "Stopped", why: "You stopped this version.", next: "Nothing to do. Its supplier and footage stay on file." };

  if (niche.stage !== "live" && niche.stage !== "scaling") {
    return {
      kind: "setup",
      label: "Getting ready",
      why: `Stage: ${niche.stage}. No verdict until it's live and posting.`,
      next: niche.chosenQuoteId ? "Finish the listing and start posting." : "Pick a supplier quote for this version.",
    };
  }

  // Margin problems are worth knowing early, even before traffic.
  if (n.unitProfit !== null && n.marginPct !== null && (n.unitProfit < s.minUnitProfit || n.marginPct < s.minMarginPct) && n.orders > 0) {
    return {
      kind: "fix-margin",
      label: "Renegotiate",
      why: `It sells, but each unit makes $${n.unitProfit.toFixed(2)} (${n.marginPct}% margin). Your floor is $${s.minUnitProfit} and ${s.minMarginPct}%.`,
      next: "Open Sourcing: ask for the next price tier, a cheaper shipping line, or test a higher price.",
    };
  }

  if (n.orders14d >= s.scaleOrders14d && (n.conversionPct === null || n.conversionPct >= s.minConversionPct * 2)) {
    return {
      kind: "scale",
      label: "Scale it",
      why: `${n.orders14d} orders in the last 14 days${n.conversionPct !== null ? ` at ${n.conversionPct}% conversion` : ""}.`,
      next: "Lock in the custom MOQ with your supplier, post more of the winning format, and open a second account for this niche.",
    };
  }

  if (n.videosPosted >= s.killVideos && n.views >= s.killViews && n.orders < 3) {
    return {
      kind: "kill",
      label: "Stop it",
      why: `${n.videosPosted} videos and ${n.views.toLocaleString()} views brought ${n.orders} order${n.orders === 1 ? "" : "s"}.`,
      next: "Stop posting, keep the footage, and move the time to a better version of the same product.",
    };
  }

  if (n.videosPosted < s.minVideosToJudge || n.views < s.minViewsToJudge) {
    return {
      kind: "testing",
      label: "Keep testing",
      why: `${n.videosPosted} of ${s.minVideosToJudge} videos, ${n.views.toLocaleString()} of ${s.minViewsToJudge.toLocaleString()} views. Too early to judge.`,
      next: "Keep posting today's concepts. Try a different format before a different product.",
    };
  }

  if (n.clickRatePct !== null && n.clickRatePct < s.minClickRatePct) {
    return {
      kind: "fix-creative",
      label: "Fix the videos",
      why: `People watch but don't click: ${n.clickRatePct}% of views reach your link (aim for ${s.minClickRatePct}%+).`,
      next: "Change the angle and the hook, show the niche-specific detail in the first second, and say where to buy.",
    };
  }

  if (n.sessions >= s.minSessionsToJudgePage && (n.conversionPct ?? 0) < s.minConversionPct) {
    return {
      kind: "fix-page",
      label: "Fix the page",
      why: `${n.sessions} store visits, ${n.conversionPct ?? 0}% bought (aim for ${s.minConversionPct}%+).`,
      next: "Check price, delivery time, photos of the niche detail and reviews on the product page before making more videos.",
    };
  }

  return {
    kind: "testing",
    label: "Keep testing",
    why: "Signals are mixed: not a winner yet, not a loser either.",
    next: "Post the formats that earned the most orders per 1,000 views, and log store sessions so the page can be judged.",
  };
}
