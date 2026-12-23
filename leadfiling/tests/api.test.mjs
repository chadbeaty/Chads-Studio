// Runs the real handlers against stand-ins for the city, Resend and Formspree.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as signup from '../api/signup.mjs';
import * as unsub from '../api/unsubscribe.mjs';
import * as morning from '../api/morning.mjs';
import * as page from '../api/page.mjs';
import { unsubUrl } from '../lib/list.mjs';

const today = new Date().toISOString();
const permits = JSON.parse(fs.readFileSync(new URL('./fixtures/permits.json', import.meta.url))).map((p) => ({ ...p, issue_date: today.slice(0, 23), ':created_at': today }));
let calls; let formspree; let contactExists; let contacts; let batchStatus;
const reply = (status, data) => new Response(JSON.stringify(data), { status });
globalThis.fetch = async (url, o = {}) => {
  url = String(url); const method = o.method || 'GET';
  calls.push({ url, method, body: o.body && JSON.parse(o.body), headers: o.headers });
  if (url.includes('cityofchicago')) return reply(200, permits);
  if (url.includes('formspree')) return reply(formspree, {});
  if (url.endsWith('/emails/batch')) return reply(batchStatus, {});
  if (url.includes('/contacts?')) return reply(200, { data: contacts, has_more: false });
  if (url.includes('/contacts/') && method === 'GET') return reply(contactExists ? 200 : 404, {});
  if (url.includes('api.resend.com')) return reply(200, { id: '1' });
  throw new Error(`unexpected call to ${url}`);
};
test.beforeEach(() => { calls = []; formspree = 200; contactExists = false; contacts = []; batchStatus = 200; process.env.RESEND_API_KEY = 'k'; process.env.CRON_SECRET = 's'; });

const form = (o) => new Request('https://x.test/api/signup', { method: 'POST', body: new URLSearchParams(o) });
const where = (r) => [r.status, r.headers.get('location')];
const sent = (part) => calls.filter((c) => c.url.includes(part));

test('signup saves the person, sends three jobs, and says so', async () => {
  assert.deepEqual(where(await signup.POST(form({ email: ' Joe@X.com ', trade: 'painting' }))), [303, '/in?trade=painting']);
  assert.equal(calls.find((c) => c.method === 'POST' && c.url.endsWith('/contacts')).body.first_name, 'painting');
  const mail = calls.find((c) => c.url.endsWith('/emails')).body;
  assert.deepEqual(mail.to, ['joe@x.com']);
  assert.equal(mail.text.match(/Call this contractor/g).length, 3);
  assert.ok(mail.headers['List-Unsubscribe']);
  assert.equal(sent('formspree').length, 1);
});

test('with no mail key the signup is still kept', async () => {
  delete process.env.RESEND_API_KEY;
  assert.equal((await signup.POST(form({ email: 'joe@x.com', trade: 'tile' }))).headers.get('location'), '/in?trade=tile');
  assert.equal(sent('formspree').length, 1); assert.equal(sent('resend').length, 0);
});

test('nobody is told they’re in when nothing was saved', async () => {
  delete process.env.RESEND_API_KEY; formspree = 500;
  assert.equal((await signup.POST(form({ email: 'joe@x.com', trade: 'tile' }))).headers.get('location'), '/tile?err=2#join');
});

test('bad emails and bots go nowhere', async () => {
  assert.equal((await signup.POST(form({ email: 'nope', trade: 'tile' }))).headers.get('location'), '/tile?err=1#join');
  assert.equal((await signup.POST(form({ email: 'a@x.com', trade: 'tile', website: 'spam' }))).headers.get('location'), '/in?trade=tile');
  assert.equal(calls.length, 0);
});

test('unsubscribe: opening the link asks first, the mail app’s button just works', async () => {
  const url = unsubUrl('a@x.com');
  assert.ok((await (await unsub.GET(new Request(url))).text()).includes('value="a@x.com"'));
  assert.equal(calls.length, 0);
  const r = await unsub.POST(new Request(url, { method: 'POST', body: new URLSearchParams({ 'List-Unsubscribe': 'One-Click' }) }));
  assert.equal(r.status, 200);
  assert.deepEqual(calls.find((c) => c.method === 'PATCH').body, { unsubscribed: true });
  assert.equal((await unsub.POST(new Request('https://x.test/api/unsubscribe', { method: 'POST', body: new URLSearchParams({ email: 'bad' }) }))).status, 400);
});

test('the morning send only runs for the scheduler, once a day, and owns up to failures', async () => {
  const run = (h) => morning.GET(new Request('https://x.test/api/morning', { headers: h }));
  assert.equal((await run({})).status, 401);
  contacts = [{ email: 'a@x.com', first_name: 'drywall', last_name: 'trial', created_at: today }, { email: 'b@x.com', first_name: 'drywall', last_name: 'trial', created_at: today, unsubscribed: true }];
  assert.deepEqual(await (await run({ authorization: 'Bearer s' })).json(), { list: 2, sent: 1, failed: 0 });
  const b = calls.find((c) => c.url.endsWith('/emails/batch'));
  assert.deepEqual(b.body.map((m) => m.to[0]), ['a@x.com']);
  assert.equal(b.headers['Idempotency-Key'], `morning-${today.slice(0, 10)}-0`);
  batchStatus = 500;
  assert.equal((await run({ authorization: 'Bearer s' })).status, 500);
  delete process.env.CRON_SECRET;
  assert.equal((await run({ authorization: 'Bearer undefined' })).status, 401);
});

test('pages work from the visitor’s address or the rewritten one', async () => {
  const get = async (p) => (await page.GET(new Request(`https://x.test${p}`))).text();
  for (const p of ['/roofing', '/api/page?view=trade&trade=roofing']) assert.match(await get(p), /New Chicago roofing jobs\. Who to call\./);
  assert.match(await get('/'), /<h1>New Chicago jobs\. Who to call\.<\/h1>/);
  assert.match(await get('/in?trade=tile'), /You’re in/);
  assert.match(await get('/today'), /Copy, paste, done/);
  assert.equal((await page.HEAD(new Request('https://x.test/', { method: 'HEAD' }))).status, 200);
});
