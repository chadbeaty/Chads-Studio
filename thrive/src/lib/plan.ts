/*
  Plans and limits. Payments are deliberately NOT built yet (owner's brief: validate the core product first).
  This file is the single place that decides what a family can use, so adding Stripe later only means setting
  `plan` from a subscription row.

  Free:        one child, basic roadmap, one idea a day.
  Family Plus: multiple children, today's idea plus backups (4 choices), the full roadmap, full research library.
  Price hypothesis: $7.99/month or $59.99/year (docs/BETA.md).

  During the beta (NEXT_PUBLIC_BETA_ALL_ACCESS, on by default) every family gets Family Plus free.
*/

export type PlanName = "free" | "plus";

export type Entitlements = { plan: PlanName; maxChildren: number; dailyActivities: number; fullRoadmap: boolean; fullLibrary: boolean; beta: boolean };

export const BETA_ALL_ACCESS = process.env.NEXT_PUBLIC_BETA_ALL_ACCESS !== "0";

export const PRICES = { monthly: "$7.99", yearly: "$59.99" };

export function entitlements(_state?: unknown, plan: PlanName = "free"): Entitlements {
  const effective: PlanName = BETA_ALL_ACCESS ? "plus" : plan;
  return effective === "plus"
    ? { plan: "plus", maxChildren: 8, dailyActivities: 4, fullRoadmap: true, fullLibrary: true, beta: BETA_ALL_ACCESS }
    : { plan: "free", maxChildren: 1, dailyActivities: 1, fullRoadmap: false, fullLibrary: false, beta: false };
}
