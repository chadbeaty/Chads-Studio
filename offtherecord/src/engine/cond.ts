import type { Character, Cond } from "./types";

export interface CondContext {
  stats: Record<string, number>;
  flags: readonly string[];
  picked: Record<string, string>; // roundId -> choiceId
  me: Character;
  relation: "rival" | "ally" | "neutral";
  leaked: boolean;
  wildcards: number;
  actors?: Record<string, number>;
  fires?: readonly string[];
}

export function test(c: Cond | undefined, ctx: CondContext): boolean {
  if (!c) return true;
  if ("all" in c) return c.all.every((x) => test(x, ctx));
  if ("any" in c) return c.any.some((x) => test(x, ctx));
  if ("not" in c) return !test(c.not, ctx);
  if ("stat" in c) {
    const v = ctx.stats[c.stat];
    if (v === undefined) return false;
    return (c.gte === undefined || v >= c.gte) && (c.lte === undefined || v <= c.lte);
  }
  if ("flag" in c) return ctx.flags.includes(c.flag);
  if ("char" in c) return c.char.includes(ctx.me.id);
  if ("trait" in c) {
    const v = ctx.me.traits[c.trait];
    return (c.gte === undefined || v >= c.gte) && (c.lte === undefined || v <= c.lte);
  }
  if ("relation" in c) return ctx.relation === c.relation;
  if ("chose" in c) {
    const [round, choice] = c.chose.split(".");
    return ctx.picked[round] === choice;
  }
  if ("leaked" in c) return ctx.leaked === c.leaked;
  if ("wildcards" in c) return ctx.wildcards >= c.wildcards.gte;
  if ("actor" in c) {
    const v = ctx.actors?.[c.actor];
    if (v === undefined) return false;
    return (c.gte === undefined || v >= c.gte) && (c.lte === undefined || v <= c.lte);
  }
  if ("fire" in c) return ctx.fires?.includes(c.fire) ?? false;
  if ("fires" in c) {
    const n = ctx.fires?.length ?? 0;
    return (c.fires.gte === undefined || n >= c.fires.gte) && (c.fires.lte === undefined || n <= c.fires.lte);
  }
  return false;
}

/** Every stat, flag, round/choice and trait a condition mentions (for the content validator). */
export function refs(c: Cond | undefined, out: { stats: string[]; flags: string[]; chose: string[]; chars: string[]; actors?: string[]; fires?: string[] }) {
  if (!c) return out;
  if ("all" in c) c.all.forEach((x) => refs(x, out));
  else if ("any" in c) c.any.forEach((x) => refs(x, out));
  else if ("not" in c) refs(c.not, out);
  else if ("stat" in c) out.stats.push(c.stat);
  else if ("flag" in c) out.flags.push(c.flag);
  else if ("chose" in c) out.chose.push(c.chose);
  else if ("char" in c) out.chars.push(...c.char);
  else if ("actor" in c) out.actors?.push(c.actor);
  else if ("fire" in c) out.fires?.push(c.fire);
  return out;
}
