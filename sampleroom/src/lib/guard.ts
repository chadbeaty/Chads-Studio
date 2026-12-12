/*
  A quick check for words that usually mean someone else's trademark, character or design.
  It is a tripwire, not legal advice: a clean result doesn't make a design safe, and a flag isn't proof of a problem.
*/

const PROTECTED = [
  // characters & entertainment
  "disney", "pixar", "marvel", "avengers", "spider-man", "spiderman", "star wars", "mandalorian", "harry potter", "hogwarts",
  "pokemon", "pokémon", "pikachu", "nintendo", "super mario", "zelda", "minecraft", "fortnite", "roblox", "hello kitty", "sanrio",
  "barbie", "lego", "peppa", "paw patrol", "bluey", "sesame street", "looney tunes", "simpsons", "lilo & stitch", "grinch",
  "dr. seuss", "dr seuss", "snoopy", "garfield", "spongebob", "squishmallow", "labubu", "stanley cup", "taylor swift",
  // sports leagues & teams
  "nfl", "nba", "mlb", "nhl", "mls", "ncaa", "fifa", "olympic", "super bowl", "world series",
  // brands that often get "inspired" designs
  "nike", "adidas", "air jordan", "yeti", "stanley", "owala", "hydro flask", "airpods", "magsafe", "dyson", "lululemon",
  "louis vuitton", "gucci", "chanel", "carhartt", "patagonia", "north face", "crocs", "jibbitz", "tiktok", "instagram",
];

const RISKY_PHRASES = ["dupe", "replica", "inspired by", "knockoff", "knock-off", "official", "licensed", "1:1", "same as"];

export type GuardFlag = { word: string; why: string };

export function guardText(text: string): GuardFlag[] {
  const t = ` ${text.toLowerCase()} `;
  const flags: GuardFlag[] = [];
  for (const w of PROTECTED) {
    const re = new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`);
    if (re.test(t)) flags.push({ word: w, why: "Looks like a protected name, character, team or brand. Don't use it in the product, design, listing or account name." });
  }
  for (const p of RISKY_PHRASES) {
    if (t.includes(p)) flags.push({ word: p, why: "Claims a link to another brand or product. Describe your own product instead." });
  }
  return flags;
}
