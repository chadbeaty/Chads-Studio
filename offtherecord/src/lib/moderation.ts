// First-line content rules for anything players write (scenarios, handles, reports). This is a filter, not
// a judge: it blocks the obvious, and every player scenario still waits for a human to approve it.

const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|ru|cn|xyz|ly|gg)\b)/i;
const CONTACT = /(@[a-z0-9_]{3,}|\b\d{3}[\s.-]?\d{3}[\s.-]?\d{4}\b|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i;

// Kept short and generic on purpose; extend from the admin's report history.
const BLOCK: { re: RegExp; why: string }[] = [
  { re: /\b(kill|shoot|stab|bomb|behead|assassinate)\s+(him|her|them|the\s+(president|prime\s+minister))\b/i, why: "Threats of violence against real people aren't allowed." },
  { re: /\b(how\s+to\s+(make|build)\s+(a\s+)?(bomb|explosive|nerve\s+agent|bioweapon))\b/i, why: "Instructions for weapons aren't allowed." },
  { re: /\b(rape|raped|pedo|paedo|child\s+porn|cp)\b/i, why: "Sexual violence and abuse content isn't allowed." },
  { re: /\b(n[i1]gg(er|a)|f[a@]gg?[o0]t|k[i1]ke|sp[i1]c|ch[i1]nk|tr[a@]nny|r[e3]t[a@]rd)\b/i, why: "Slurs aren't allowed." },
  { re: /\b(leaked|real|authentic|genuine|verified)\s+(document|memo|email|recording|tape)s?\s+(prove|proves|shows?|confirms?)\b/i, why: "Don't present invented material as real evidence. Keep it clearly fictional." },
  { re: /\b(this\s+(really|actually)\s+happened|true\s+story|100%\s+real)\b/i, why: "Player scenarios are satire. Don't claim the events are real." },
];

/** Returns the reasons a text can't be published; empty when it passes. */
export function moderate(text: string): string[] {
  const out = new Set<string>();
  if (LINK.test(text)) out.add("Links aren't allowed in scenarios.");
  if (CONTACT.test(text)) out.add("Contact details and @handles aren't allowed.");
  for (const b of BLOCK) if (b.re.test(text)) out.add(b.why);
  if (/(.)\1{9,}/.test(text)) out.add("Too many repeated characters.");
  return [...out];
}

/** Display names: short, plain and clean. */
export function cleanHandle(raw: string): { ok: true; handle: string } | { ok: false; why: string } {
  const h = raw.trim().replace(/\s+/g, " ");
  if (h.length < 3 || h.length > 24) return { ok: false, why: "3 to 24 characters." };
  if (!/^[\p{L}\p{N} _.-]+$/u.test(h)) return { ok: false, why: "Letters, numbers, spaces, dots, dashes and underscores only." };
  const why = moderate(h);
  if (why.length) return { ok: false, why: why[0] };
  if (/\b(admin|moderator|official|staff)\b/i.test(h)) return { ok: false, why: "That name is reserved." };
  return { ok: true, handle: h };
}
