import { z } from "zod";

/* Shapes shared by the AI route and the screens. The model's reply is forced into these shapes. */

export const KINDS = ["bundle", "insert", "packaging", "print", "color", "accessory", "mold"] as const;

export const NicheIdeas = z.object({
  niches: z.array(
    z.object({
      name: z.string(),
      audience: z.string(),
      pain: z.string(),
      customization: z.string(),
      kinds: z.array(z.enum(KINDS)),
      whyUnderserved: z.string(),
      searchToCheck: z.string(),
    }),
  ),
});

export const ConceptIdeas = z.object({
  concepts: z.array(
    z.object({
      hook: z.string(),
      angle: z.string(),
      beats: z.array(z.string()),
      firstFrame: z.string(),
      onScreenText: z.string(),
      cta: z.string(),
      lengthSec: z.number(),
    }),
  ),
});

export const MessageDraft = z.object({ english: z.string(), chinese: z.string() });

export const AiRequest = z.discriminatedUnion("task", [
  z.object({
    task: z.literal("niches"),
    product: z.string().max(200),
    whyItSells: z.string().max(1000),
    existing: z.array(z.string().max(100)).max(40),
  }),
  z.object({
    task: z.literal("concepts"),
    product: z.string().max(200),
    niche: z.string().max(200),
    pain: z.string().max(400),
    customization: z.string().max(400),
    brandVoice: z.string().max(300),
    winners: z.array(z.string().max(120)).max(10),
    count: z.number().int().min(1).max(10),
  }),
  z.object({ task: z.literal("message"), draft: z.string().max(4000), goal: z.string().max(300) }),
]);

export type AiRequest = z.infer<typeof AiRequest>;
