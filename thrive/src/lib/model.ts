import { z } from "zod";
import { INTERESTS, type MaterialTag } from "@/content/types";

/*
  The family data model, shared by the on-device store, the engine and cloud sync.
  Deliberately small: a first name or nickname and a date of birth per child, and what you did together.
  No photos, no surnames, no location, no free-text notes about children.
*/

export const PENCILS = ["tomato", "ochre", "teal", "berry", "cobalt", "moss"] as const;
export type Pencil = (typeof PENCILS)[number];

export const MATERIAL_TAGS = [
  "paper-crayons",
  "books",
  "ball",
  "kitchen",
  "outdoors",
  "music",
  "blocks",
  "toys",
  "water",
  "dice-cards",
  "coins",
  "laundry",
] as const satisfies readonly MaterialTag[];

export const ChildSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(24),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pencil: z.enum(PENCILS),
  interests: z.array(z.enum(INTERESTS as [string, ...string[]])).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
  deleted: z.boolean().default(false),
});
export type Child = z.infer<typeof ChildSchema>;

export const EVENT_TYPES = ["done", "skipped", "unavailable", "swapped", "hidden"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const ActivityEventSchema = z.object({
  id: z.string(),
  childId: z.string(),
  activityId: z.string(),
  type: z.enum(EVENT_TYPES),
  /** Local calendar date the event counts for. */
  date: z.string(),
  at: z.string(),
  /** Optional one-tap feedback after "done". */
  feedback: z.object({ practical: z.boolean().optional(), enjoyed: z.boolean().optional() }).optional(),
  deleted: z.boolean().default(false),
});
export type ActivityEvent = z.infer<typeof ActivityEventSchema>;

export const PrefsSchema = z.object({
  minutes: z.union([z.literal(10), z.literal(15), z.literal(20), z.literal(30)]).default(15),
  /** Materials the family told us they don't have. */
  missing: z.array(z.enum(MATERIAL_TAGS)).default([]),
  updatedAt: z.string().default(""),
});
export type Prefs = z.infer<typeof PrefsSchema>;

export const PlanSchema = z.object({ childId: z.string(), date: z.string(), ids: z.array(z.string()) });
export type Plan = z.infer<typeof PlanSchema>;

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
