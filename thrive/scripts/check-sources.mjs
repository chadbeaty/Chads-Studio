// Re-checks every source in the research library against the outside world (docs/EVIDENCE.md, "Traceability"):
//  - each DOI must resolve on Crossref to a work whose title and year match ours;
//  - each URL must answer with a success status.
// Run: npm run check:sources   (needs network; not part of CI because publishers rate-limit bots)
import { SOURCES } from "../src/content/sources.ts";

const norm = (t) => t.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, " ").trim();
let bad = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const only = process.argv.slice(2);

async function crossref(d) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`https://api.crossref.org/works/${encodeURIComponent(d)}`, { headers: { "User-Agent": "thrive-source-check/1.0" } });
    if (r.status !== 429) return r;
    await wait(2000 * (i + 1));
  }
  throw new Error("Crossref kept rate-limiting");
}

for (const s of SOURCES.filter((x) => !only.length || only.includes(x.id))) {
  await wait(400);
  if (s.doi) {
    try {
      const r = await crossref(s.doi);
      if (!r.ok) throw new Error(`Crossref ${r.status}`);
      const w = (await r.json()).message;
      const title = norm((w.title ?? [""])[0]);
      const ours = norm(s.title);
      const year = (w.issued?.["date-parts"]?.[0]?.[0]) ?? (w.published?.["date-parts"]?.[0]?.[0]);
      const titleOk = title.slice(0, 35) === ours.slice(0, 35) || title.includes(ours.slice(0, 30)) || ours.includes(title.slice(0, 30));
      const yearOk = !year || Math.abs(year - s.year) <= 1;
      if (!titleOk || !yearOk) {
        bad++;
        console.log(`MISMATCH ${s.id}\n   ours:     ${s.title} (${s.year})\n   crossref: ${(w.title ?? [""])[0]} (${year}) ${w["container-title"]?.[0] ?? ""}`);
      } else console.log(`ok   ${s.id}`);
    } catch (e) {
      bad++;
      console.log(`FAIL ${s.id}: ${e.message}`);
    }
  } else {
    try {
      const r = await fetch(s.url, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 thrive-source-check" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      console.log(`ok   ${s.id} (url)`);
    } catch (e) {
      bad++;
      console.log(`FAIL ${s.id}: ${s.url} ${e.message}`);
    }
  }
}
console.log(bad ? `\n${bad} source(s) need attention.` : "\nAll sources check out.");
process.exit(bad ? 1 : 0);
