import type { Activity } from "../types";

/** Content revision date for this library version (internal drafting, not an expert review). */
export const LIBRARY_UPDATED = "2026-12-14";

export type Draft = Omit<Activity, "updated" | "supervision"> & Partial<Pick<Activity, "updated" | "supervision">>;

export const define = (drafts: Draft[]): Activity[] =>
  drafts.map((d) => ({ supervision: "nearby", updated: LIBRARY_UPDATED, ...d }));

/** Common safety lines, so they read the same everywhere. */
export const SAFE = {
  choke: "Small items (under about 1¼ inches / 3 cm) are a choking risk for children under 3. Use bigger items or stay right beside them.",
  water: "Never leave a child alone near water, even a bowl or bath. Empty containers when you're done.",
  kitchen: "Keep knives, hot surfaces and appliances out of reach. Adult handles anything hot or sharp.",
  space: "Clear a space with nothing sharp or breakable nearby.",
  outdoors: "Stay within sight and arm's reach near roads, water and heights.",
  allergy: "Check for food allergies before tasting anything new.",
  climb: "Spot them on anything higher than their own height, and keep soft ground beneath.",
};
