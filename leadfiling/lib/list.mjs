// The mailing list lives in Resend (Contacts). No database.
//   first_name = the trade, e.g. "drywall"
//   last_name  = the plan: "trial", "free", "hammer", "foreman", "gcpro".
//                Neighborhoods go after a colon: "foreman: West Town, Logan Square".
//   "trial" turns into the free weekly email by itself after 14 days.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { FORMSPREE, FROM, EMAIL, SITE, TRIAL_DAYS } from './config.mjs';

const DAY = 864e5;
const key = () => process.env.RESEND_API_KEY;

export async function resend(path, { method = 'GET', body, idem } = {}, fetchImpl = fetch) {
  const headers = { Authorization: `Bearer ${key()}`, 'User-Agent': 'leadfiling', 'Content-Type': 'application/json' };
  if (idem) headers['Idempotency-Key'] = idem;
  const r = await fetchImpl(`https://api.resend.com${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
}

export async function addContact(email, tradeSlug, fetchImpl = fetch) {
  const path = `/contacts/${encodeURIComponent(email)}`;
  const got = await resend(path, {}, fetchImpl);
  if (got.ok) {
    // Coming back keeps their plan and start date, so the 14 days don't restart.
    const r = await resend(path, { method: 'PATCH', body: { first_name: tradeSlug, unsubscribed: false } }, fetchImpl);
    return { ok: r.ok, status: r.status, existing: true };
  }
  if (got.status !== 404) return { ok: false, status: got.status };
  const r = await resend('/contacts', { method: 'POST', body: { email, first_name: tradeSlug, last_name: 'trial', unsubscribed: false } }, fetchImpl);
  return { ok: r.ok, status: r.status, existing: false };
}

export async function removeContact(email, fetchImpl = fetch) {
  const r = await resend(`/contacts/${encodeURIComponent(email)}`, { method: 'PATCH', body: { unsubscribed: true } }, fetchImpl);
  return r.ok || r.status === 404;
}

export async function allContacts(fetchImpl = fetch) {
  const out = [];
  let after = '';
  for (let i = 0; i < 50; i++) {
    const r = await resend(`/contacts?limit=100${after ? `&after=${after}` : ''}`, {}, fetchImpl);
    if (!r.ok) throw new Error(`resend contacts ${r.status}`);
    out.push(...(r.data.data || []));
    if (!r.data.has_more || !r.data.data?.length) break;
    after = r.data.data.at(-1).id;
  }
  return out;
}

// What a contact should get this morning: { kind, daysLeft, areas } or null.
export function due(contact, now = Date.now()) {
  if (contact.unsubscribed) return null;
  const [plan, areaList = ''] = (contact.last_name || 'free').split(':');
  const areas = areaList.split(',').map((a) => a.trim().toLowerCase()).filter(Boolean);
  const p = plan.trim().toLowerCase();
  if (['hammer', 'foreman', 'gcpro'].includes(p)) return { kind: 'daily', areas };
  if (p === 'trial') {
    const started = Date.parse(String(contact.created_at || '').replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00'));
    const daysLeft = TRIAL_DAYS - Math.floor((now - started) / DAY);
    if (daysLeft >= 1) return { kind: 'daily', daysLeft, areas };
  }
  const weekday = new Date(now).toLocaleDateString('en-US', { timeZone: 'America/Chicago', weekday: 'short' });
  return weekday === 'Mon' ? { kind: 'weekly', areas } : null;
}

// Daily: what the city posted since yesterday's run. Weekly: a week's worth, at least 3 days old.
export function windowFor(kind, jobs, now = Date.now()) {
  const day = (ms) => new Date(ms).toISOString().slice(0, 10);
  if (kind === 'weekly') return jobs.filter((j) => j.issued <= day(now - 3 * DAY) && j.issued > day(now - 10 * DAY));
  // The city posts around 13:00 UTC and we run after 14:00, so count from 14:00 to 14:00.
  const today = Date.parse(`${day(now)}T14:00:00Z`);
  return jobs.filter((j) => { const t = Date.parse(j.posted); return t > today - DAY && t <= Math.max(today, now); });
}

export const inAreas = (jobs, areas) => (areas.length ? jobs.filter((j) => areas.includes(j.area.toLowerCase())) : jobs);

const sig = (email) => createHmac('sha256', key() || 'off').update(`unsub:${email.toLowerCase()}`).digest('hex').slice(0, 32);
export const unsubUrl = (email) => `${SITE}/api/unsubscribe?e=${encodeURIComponent(email)}&t=${sig(email)}`;
export function validSig(email, t) {
  const a = Buffer.from(sig(email)); const b = Buffer.from(String(t || ''));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function message(email, m) {
  const u = unsubUrl(email);
  return { from: FROM, to: [email], reply_to: EMAIL, subject: m.subject, html: m.html, text: m.text, headers: { 'List-Unsubscribe': `<${u}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } };
}

// Keeps the owner's inbox notification working, and is the only record while email is off.
export async function tellOwner(data, fetchImpl = fetch) {
  try {
    const r = await fetchImpl(FORMSPREE, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: SITE, Referer: `${SITE}/` }, body: JSON.stringify(data), signal: AbortSignal.timeout(8000) });
    return r.ok;
  } catch { return false; }
}
