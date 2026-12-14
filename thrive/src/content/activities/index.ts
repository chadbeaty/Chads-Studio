import type { Activity } from "../types";
import { LANGUAGE } from "./language";
import { COGNITIVE } from "./cognitive";
import { EXECUTIVE } from "./executive";
import { EMOTIONAL } from "./emotional";
import { SOCIAL } from "./social";
import { PHYSICAL } from "./physical";
import { INDEPENDENCE } from "./independence";
import { CREATIVITY } from "./creativity";

/** The full activity library (launch: ages 2–5). */
export const ACTIVITIES: Activity[] = [...LANGUAGE, ...COGNITIVE, ...EXECUTIVE, ...EMOTIONAL, ...SOCIAL, ...PHYSICAL, ...INDEPENDENCE, ...CREATIVITY];

export const ACTIVITY_BY_ID: Record<string, Activity> = Object.fromEntries(ACTIVITIES.map((a) => [a.id, a]));

export function getActivity(id: string): Activity | undefined {
  return ACTIVITY_BY_ID[id];
}
