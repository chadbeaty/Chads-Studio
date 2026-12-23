// Who gets what this morning.
import { tradeBySlug } from './trades.mjs';
import { jobsForTrade } from './jobs.mjs';
import { renderEmail } from './email.mjs';
import { due, inAreas, message, unsubUrl, windowFor } from './list.mjs';

export function plan(contacts, jobs, now) {
  const out = [];
  for (const c of contacts) {
    const d = due(c, now);
    const trade = tradeBySlug((c.first_name || '').trim().toLowerCase());
    if (!d || !trade) continue;
    const mine = inAreas(jobsForTrade(windowFor(d.kind, jobs, now), trade), d.areas);
    if (!mine.length) continue; // nothing new, no email
    out.push(message(c.email, renderEmail({ jobs: mine, trade, kind: d.kind, daysLeft: d.daysLeft, unsub: unsubUrl(c.email) })));
  }
  return out;
}
