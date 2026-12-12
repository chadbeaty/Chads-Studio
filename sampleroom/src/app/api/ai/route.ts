import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { NextResponse } from "next/server";
import { AiRequest, ConceptIdeas, MessageDraft, NicheIdeas } from "@/lib/ai-schema";

/*
  Optional AI help. Off unless BOTH are set in the host's environment variables:
    ANTHROPIC_API_KEY  the Claude API key
    AI_PASSCODE        a passcode you type once in Settings, so strangers can't spend your credits
  AI_MODEL picks the model (default claude-opus-5-5; claude-haiku-5-5 costs far less per call).
  Nothing is stored here: the request carries only the product/niche text you chose to send.
*/

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.AI_MODEL || "claude-opus-5-5";
const enabled = () => Boolean(process.env.ANTHROPIC_API_KEY && process.env.AI_PASSCODE);

const SYSTEM = `You help one person run an organic (unpaid) short-video dropshipping business.
Their method: take a product with proven demand, make distinct versions customised for under-served niches, and sell each version under its own brand with TikTok / Reels / Shorts.
Rules for everything you write:
- Never use trademarks, brand names, licensed characters, sports leagues or teams, celebrities, or designs that copy another brand. No "dupes".
- No medical, safety or performance claims the product can't prove. No invented statistics, reviews, sales or view counts.
- Plain, human, specific language. No hype words like "elevate", "unlock", "game-changer", "must-have".
- Niches must be real groups of people with a specific, physical problem the customised product solves.`;

// Small in-memory limit per server instance: enough to stop a runaway loop, not a security boundary.
const hits: number[] = [];
function limited() {
  const now = Date.now();
  while (hits.length && now - hits[0] > 60_000) hits.shift();
  hits.push(now);
  return hits.length > 20;
}

export async function GET() {
  return NextResponse.json({ enabled: enabled(), model: enabled() ? MODEL : null });
}

export async function POST(req: Request) {
  if (!enabled()) return NextResponse.json({ error: "AI is off. The built-in generators still work." }, { status: 503 });
  if (req.headers.get("x-passcode") !== process.env.AI_PASSCODE) return NextResponse.json({ error: "Wrong passcode (Settings → AI)." }, { status: 401 });
  if (limited()) return NextResponse.json({ error: "Too many requests this minute. Try again shortly." }, { status: 429 });

  const parsed = AiRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  const body = parsed.data;

  let prompt: string;
  let schema: typeof NicheIdeas | typeof ConceptIdeas | typeof MessageDraft;
  if (body.task === "niches") {
    schema = NicheIdeas;
    prompt = `Product with proven demand: ${body.product}\nWhy it sells: ${body.whyItSells || "(not given)"}\nNiche versions already planned: ${body.existing.join("; ") || "none"}\n\nSuggest 8 NEW niche versions of this product. For each: the niche name, the exact audience, the niche-specific pain, the customisation (what physically changes), which kinds of change it needs (bundle, insert, packaging, print, color, accessory, mold; prefer cheap ones that need no factory minimum), why it's probably under-served (as a guess to verify, not a fact), and one web search the person can run to check how crowded it is.`;
  } else if (body.task === "concepts") {
    schema = ConceptIdeas;
    prompt = `Product: ${body.product}\nNiche: ${body.niche}\nTheir problem: ${body.pain}\nWhat's custom about this version: ${body.customization}\nBrand voice: ${body.brandVoice || "plain and friendly"}\nFormats that have earned orders on this account so far: ${body.winners.join("; ") || "no data yet"}\n\nWrite ${body.count} different short-form video concepts (8–25 seconds) a single person can film at home with the product. Each needs a scroll-stopping first line, the angle, 3–5 shot beats, the first frame, on-screen text, and a call to action pointing to the link in bio. About half should build on the winning formats; the rest should test something new. Show the custom detail early.`;
  } else {
    schema = MessageDraft;
    prompt = `Rewrite this message to a supplier so it's short, polite, clear and easy to machine-translate. Keep every number exactly as written. Goal: ${body.goal || "get a clear answer"}.\nReturn the English version and a natural Simplified Chinese version.\n\nMessage:\n${body.draft}`;
  }

  const client = new Anthropic({ timeout: 55_000, maxRetries: 1 });
  try {
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: prompt }],
      output_config: { format: betaZodOutputFormat(schema), effort: "low" },
    });
    if (response.stop_reason === "refusal") return NextResponse.json({ error: "The AI declined this one. Use the built-in version." }, { status: 422 });
    if (!response.parsed_output) return NextResponse.json({ error: "The AI reply was cut off. Try again." }, { status: 502 });
    return NextResponse.json({ result: response.parsed_output, model: response.model });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return NextResponse.json({ error: "The API key was rejected." }, { status: 502 });
    if (e instanceof Anthropic.RateLimitError) return NextResponse.json({ error: "Claude is busy. Try again in a minute." }, { status: 429 });
    if (e instanceof Anthropic.APIError) return NextResponse.json({ error: `AI error (${e.status ?? "network"}).` }, { status: 502 });
    return NextResponse.json({ error: "AI request failed." }, { status: 502 });
  }
}
