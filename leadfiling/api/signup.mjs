import { emailOn } from '../lib/config.mjs';
import { tradeBySlug, TRADES } from '../lib/trades.mjs';
import { getJobs, jobsForTrade } from '../lib/jobs.mjs';
import { renderEmail } from '../lib/email.mjs';
import { addContact, message, resend, tellOwner, unsubUrl } from '../lib/list.mjs';

const go = (to) => new Response(null, { status: 303, headers: { Location: to, 'Cache-Control': 'no-store' } });

export async function POST(request) {
  const f = await request.formData().catch(() => new FormData());
  const trade = tradeBySlug(f.get('trade')) || TRADES[0];
  const email = String(f.get('email') || '').trim().toLowerCase();
  if (f.get('website')) return go(`/in?trade=${trade.slug}`); // a bot filled the hidden box
  if (email.length > 200 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/.test(email)) return go(`/${trade.slug}?err=1#join`);

  const told = tellOwner({ email, trade: trade.slug, plan: 'trial', city: 'chicago', consent: true, source: 'chicago-jobs' });
  let saved = false;
  if (emailOn()) {
    try {
      const c = await addContact(email, trade.slug);
      saved = c.ok;
      if (!c.ok) console.error('resend contact failed', c.status);
      else {
        const jobs = jobsForTrade(await getJobs({ days: 14 }), trade).slice(0, 3);
        if (jobs.length) {
          const m = renderEmail({ jobs, trade, kind: 'welcome', unsub: unsubUrl(email) });
          const r = await resend('/emails', { method: 'POST', body: message(email, m), idem: `welcome-${new Date().toISOString().slice(0, 10)}-${trade.slug}-${email}` });
          if (!r.ok) console.error('welcome email failed', r.status);
        }
      }
    } catch (e) { console.error('signup email step failed', e.message); }
  }
  if (!(await told) && !saved) return go(`/${trade.slug}?err=2#join`);
  return go(`/in?trade=${trade.slug}`);
}
