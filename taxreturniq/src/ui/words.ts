import type { Cents } from "@/tax/money";
const ones = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), tens = "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const below = (n: number): string => (n < 20 ? ones[n] : n < 100 ? tens[Math.floor(n / 10)] + (n % 10 ? "-" + ones[n % 10] : "") : ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + below(n % 100) : ""));
/** The way it's written on a check: "Four hundred sixty-one and 00/100". */
export function inWords(c: Cents): string {
  const d = Math.floor(Math.abs(c) / 100), parts: string[] = [];
  for (const [size, name] of [[1e6, " million"], [1e3, " thousand"], [1, ""]] as const) { const n = Math.floor(d / size) % 1000; if (n) parts.push(below(n) + name); }
  const s = parts.join(" ") || "zero";
  return `${s[0].toUpperCase()}${s.slice(1)} and ${String(Math.abs(c) % 100).padStart(2, "0")}/100`;
}
