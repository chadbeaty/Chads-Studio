import type { Activity } from "./types";

/*
  Explore: the activity library in everyday words. Categories are worked out from each activity's research tags
  (area, setting, materials, interests), so nothing is tagged twice and new activities file themselves.
  An activity can sit in more than one category.
*/

export type CategoryId = "creative" | "learning" | "movement" | "reading" | "imagination" | "outdoor" | "feelings" | "everyday";

export const CATEGORIES: { id: CategoryId; label: string; test: (a: Activity) => boolean }[] = [
  { id: "creative", label: "Creative play", test: (a) => a.pillar === "creativity" || a.interests.includes("art") || a.interests.includes("music") },
  { id: "learning", label: "Learning", test: (a) => a.pillar === "cognitive" || a.pillar === "executive" || (a.pillar === "language" && !a.needs.includes("books")) },
  { id: "movement", label: "Movement", test: (a) => a.pillar === "physical" || (a.also ?? []).includes("physical") || a.interests.includes("dance") },
  { id: "reading", label: "Reading", test: (a) => a.needs.includes("books") || a.art === "book" },
  { id: "imagination", label: "Imagination", test: (a) => a.interests.includes("pretend") },
  { id: "outdoor", label: "Outdoor fun", test: (a) => a.setting === "outdoor" || (a.setting === "either" && (a.needs.includes("outdoors") || a.pillar === "physical")) },
  { id: "feelings", label: "Feelings & friends", test: (a) => a.pillar === "emotional" || a.pillar === "social" },
  { id: "everyday", label: "Everyday moments", test: (a) => a.pillar === "independence" || a.needs.includes("kitchen") || a.needs.includes("laundry") },
];

export type FilterId = "5" | "10" | "20" | "home" | "outside" | "nothing";

export const FILTERS: { id: FilterId; label: string; group: "time" | "place" | "stuff"; test: (a: Activity) => boolean }[] = [
  { id: "5", label: "5 minutes", group: "time", test: (a) => a.minutes <= 5 },
  { id: "10", label: "10 minutes", group: "time", test: (a) => a.minutes <= 10 },
  { id: "20", label: "20 minutes", group: "time", test: (a) => a.minutes <= 20 },
  { id: "home", label: "At home", group: "place", test: (a) => a.setting !== "outdoor" },
  { id: "outside", label: "Outdoors", group: "place", test: (a) => a.setting !== "indoor" },
  { id: "nothing", label: "No supplies needed", group: "stuff", test: (a) => a.needs.includes("none") || a.materials.length === 0 },
];

/** Applies a category and filters. Filters in the same group are either/or (you pick one time); groups combine. */
export function browse(list: Activity[], category: CategoryId | null, filters: FilterId[]): Activity[] {
  const cat = CATEGORIES.find((c) => c.id === category);
  const chosen = FILTERS.filter((f) => filters.includes(f.id));
  const groups = [...new Set(chosen.map((f) => f.group))];
  return list.filter((a) => (!cat || cat.test(a)) && groups.every((g) => chosen.filter((f) => f.group === g).some((f) => f.test(a))));
}

/** The plain-language "helps with" line: the activity's own skill, as written by the research team. */
export function helpsWith(a: Activity): string {
  return a.skill.charAt(0).toLowerCase() + a.skill.slice(1);
}
