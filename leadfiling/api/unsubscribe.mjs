import { emailOn } from '../lib/config.mjs';
import { unsubscribePage } from '../lib/html.mjs';
import { removeContact, tellOwner, validSig } from '../lib/list.mjs';

const page = (state, status = 200) => new Response(unsubscribePage(state), { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

async function off(email) {
  const told = await tellOwner({ email, request: 'unsubscribe', source: 'unsubscribe' });
  const gone = emailOn() ? await removeContact(email).catch(() => false) : false;
  if (emailOn() && !gone) console.error('unsubscribe failed in resend');
  return emailOn() ? gone : told;
}

// One tap from the email footer. Mail scanners open links too, so GET asks first.
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const email = q.get('e') || '';
  if (!email || !validSig(email, q.get('t'))) return page();
  const safe = email.replace(/[&<>"']/g, '');
  return new Response(unsubscribePage().replace('type="email" autocomplete="email" required', `type="email" autocomplete="email" required value="${safe}"`), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  const q = new URL(request.url).searchParams;
  let email = q.get('e') && validSig(q.get('e'), q.get('t')) ? q.get('e') : '';
  if (!email) email = String((await request.formData().catch(() => new FormData())).get('email') || '');
  email = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return page('err', 400);
  return (await off(email)) ? page('done') : page('err', 500);
}
