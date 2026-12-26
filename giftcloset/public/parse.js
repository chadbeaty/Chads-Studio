// Reads what was said: who the idea is for, and any price in it.

const LETTER = "[\\p{L}\\p{N}]";

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// A whole-word, any-case pattern for a name ("Mary Ann" also matches "mary  ann").
function wordPattern(word) {
  const body = word.trim().split(/\s+/).map(escape).join("\\s+");
  return new RegExp(`(?<!${LETTER})${body}(?!${LETTER})`, "iu");
}

// Id of the person the text mentions first, or null.
export function findPerson(text, people) {
  let best = null;
  let bestAt = Infinity;
  const consider = (person, word) => {
    if (!word || !word.trim()) return;
    const at = text.search(wordPattern(word));
    if (at !== -1 && at < bestAt) {
      best = person.id;
      bestAt = at;
    }
  };
  for (const person of people) {
    consider(person, person.name);
    if (person.kind === "wife") consider(person, "wife");
  }
  return best;
}

const AMOUNT = "(\\d{1,3}(?:,\\d{3})+|\\d+)(\\.\\d{2})?";
const DOLLAR_SIGN = new RegExp(`\\$\\s?${AMOUNT}`);
const SAID_OUT_LOUD = new RegExp(`(?<![\\d.,])${AMOUNT}\\s*(?:bucks|dollars?|usd)(?!${LETTER})`, "iu");

// "$60" from "$60", "60 bucks" or "60 dollars"; null when no price is given.
export function findPrice(text) {
  const hits = [DOLLAR_SIGN, SAID_OUT_LOUD]
    .map((re) => re.exec(text))
    .filter(Boolean)
    .sort((a, b) => a.index - b.index);
  if (!hits.length) return null;
  const [, whole, cents = ""] = hits[0];
  return `$${whole}${cents}`;
}

// Single spaces, trimmed, first letter capitalised.
export function tidy(text) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  return clean ? clean[0].toUpperCase() + clean.slice(1) : "";
}
