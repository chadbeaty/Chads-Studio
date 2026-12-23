// Runs once a day (vercel.json > crons), after the city posts yesterday's permits.
import { emailOn, SITE } from '../lib/config.mjs';
import { tradeBySlug, TRADES } from '../lib/trades.mjs';
import { getJobs, jobsForTrade } from '../lib/jobs.mjs';
import { renderEmail } from '../lib/email.mjs';
import { allContacts, resend } from '../lib/list.mjs';
import { plan } from '../lib/morning.mjs';

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const now = Date.now();
  if (q.get('preview')) {
    const trade = tradeBySlug(q.get('preview')) || TRADES[0];
    const jobs = jobsForTrade(await getJobs({ days: 14 }), trade).slice(0, 5);
    if (!jobs.length) return new Response('No jobs for that trade right now.');
    return new Response(renderEmail({ jobs, trade, kind: 'daily', daysLeft: 9, unsub: `${SITE}/unsubscribe/` }).html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' } });
  }
  if (!process.env.CRON_SECRET || request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new Response('No', { status: 401 });
  if (!emailOn()) return Response.json({ sent: 0, note: 'RESEND_API_KEY is not set' });

  const [contacts, jobs] = await Promise.all([allContacts(), getJobs({ days: 14 })]);
  const mail = plan(contacts, jobs, now);
  const today = new Date(now).toISOString().slice(0, 10);
  let sent = 0; let failed = 0;
  for (let i = 0; i < mail.length; i += 100) {
    const chunk = mail.slice(i, i + 100);
    const r = await resend('/emails/batch', { method: 'POST', body: chunk, idem: `morning-${today}-${i / 100}` });
    if (r.ok) sent += chunk.length;
    else if (r.status !== 409) { failed += chunk.length; console.error('morning batch failed', r.status, r.data?.message); }
  }
  console.log(`morning email: ${contacts.length} on the list, ${sent} sent, ${failed} failed`);
  return Response.json({ list: contacts.length, sent, failed }, { status: failed ? 500 : 200 });
}
