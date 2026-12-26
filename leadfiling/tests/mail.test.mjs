import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.RESEND_API_KEY = 'test-key';
const { toJob, jobsForTrade } = await import('../lib/jobs.mjs');
const { tradeBySlug } = await import('../lib/trades.mjs');
const { renderEmail } = await import('../lib/email.mjs');
const { addContact, allContacts, due, unsubUrl, validSig, windowFor } = await import('../lib/list.mjs');
const { plan } = await import('../lib/morning.mjs');

const permits = JSON.parse(fs.readFileSync(new URL('./fixtures/permits.json', import.meta.url)));
const drywall = tradeBySlug('drywall');
const jobs = permits.map(toJob).filter(Boolean);
const at = (d) => Date.parse(`${d}T14:20:00Z`);
const wed = at('2026-12-23'); const mon = at('2026-12-28');

test('14 days of mornings, then once a week, paid keeps mornings', () => {
  const trial = (created_at) => due({ last_name: 'trial', created_at }, wed);
  assert.deepEqual(trial('2026-12-22 23:47:56.678+00'), { kind: 'daily', daysLeft: 14, areas: [] });
  assert.equal(trial('2026-12-10 13:00:00.000+00').daysLeft, 1);
  assert.equal(trial('2026-12-09 13:00:00.000+00'), null);
  assert.equal(due({ last_name: 'trial', created_at: '2026-12-01 13:00:00+00' }, mon).kind, 'weekly');
  assert.equal(due({ last_name: 'free' }, wed), null);
  assert.equal(due({}, mon).kind, 'weekly');
  assert.deepEqual(due({ last_name: 'Foreman: West Town, Logan Square' }, wed), { kind: 'daily', areas: ['west town', 'logan square'] });
  assert.equal(due({ last_name: 'hammer', unsubscribed: true }, wed), null);
});

test('a morning email holds only what the city posted since yesterday', () => {
  const j = (posted, issued = posted.slice(0, 10)) => ({ posted, issued });
  const list = [j('2026-12-23T13:02:00.000Z', '2026-12-22'), j('2026-12-22T13:02:00.000Z', '2026-12-21'), j('2026-12-15T13:00:00Z', '2026-12-14')];
  assert.deepEqual(windowFor('daily', list, wed), [list[0]]);
  assert.deepEqual(windowFor('weekly', list, wed), [list[2]]);
});

test('nobody gets an empty email, and neighborhoods are respected', () => {
  const now = Date.parse('2026-12-22T14:20:00Z');
  const fresh = jobs.map((j) => ({ ...j, posted: '2026-12-22T13:05:00Z' }));
  const c = (email, last_name, first_name = 'drywall') => ({ email, first_name, last_name, created_at: '2026-12-21 10:00:00+00' });
  const mail = plan([c('a@x.com', 'trial'), c('b@x.com', 'hammer: Edgewater'), c('c@x.com', 'hammer: Hegewisch'), c('d@x.com', 'trial', 'nonsense'), c('e@x.com', 'free')], fresh, now);
  assert.deepEqual(mail.map((m) => m.to[0]), ['a@x.com', 'b@x.com']);
  assert.match(mail[1].text, /5208 N PAULINA ST/);
  assert.equal((mail[1].text.match(/Call this contractor/g) || []).length, 1);
  assert.equal(plan([c('a@x.com', 'trial')], [], now).length, 0);
});

test('the email names the contractor, gives the line to say, and can be stopped', () => {
  const j = jobsForTrade(jobs, drywall).filter((x) => x.street.name === 'Paulina');
  const m = renderEmail({ jobs: j, trade: drywall, kind: 'daily', daysLeft: 9, unsub: unsubUrl('a@x.com') });
  assert.equal(m.subject, 'New job on Paulina St: call North Shore Housing');
  for (const body of [m.html, m.text]) for (const s of ['North Shore Housing', 'Who’s doing your drywall?', '1 E Erie St', '/api/unsubscribe?e=a%40x.com', '9 days left']) assert.ok(body.includes(s), s);
  assert.ok(!/PRIVATE NAME/.test(m.html + m.text));
});

test('the email counts every new job, not just the eight it shows', () => {
  const one = jobsForTrade(jobs, drywall)[0];
  const many = (n) => Array.from({ length: n }, (_, i) => ({ ...one, id: `${i}`, gc: `Company Number ${i}` }));
  const mail = (n, kind = 'daily') => renderEmail({ jobs: many(n), trade: drywall, kind, daysLeft: 9, unsub: unsubUrl('a@x.com') });
  const m = mail(16);
  assert.match(m.subject, /^16 new drywall jobs: /);
  for (const body of [m.html, m.text]) for (const s of ['16 new jobs for drywall. Here are 8 to start with.', 'See 8 more']) assert.ok(body.includes(s), s);
  assert.equal((m.text.match(/Call this contractor/g) || []).length, 8);
  assert.match(mail(16, 'weekly').subject, /^16 new drywall jobs: /);
  assert.match(mail(16, 'welcome').subject, /^You’re in\. 8 drywall jobs/);
  assert.match(mail(3).subject, /^3 new drywall jobs: /);
  assert.ok(mail(3).text.startsWith('3 new jobs for drywall. Each one has the contractor to call.'));
});

test('unsubscribe links can’t be forged', () => {
  const u = new URL(unsubUrl('a@x.com'));
  assert.ok(validSig('a@x.com', u.searchParams.get('t')));
  assert.ok(!validSig('b@x.com', u.searchParams.get('t')) && !validSig('a@x.com', '') && !validSig('a@x.com', null));
});

const fake = (routes) => { const log = []; const f = async (url, o) => { const k = `${o.method} ${url.replace('https://api.resend.com', '')}`; log.push([k, o.body && JSON.parse(o.body)]); const [status, data] = routes(k); return { ok: status < 300, status, json: async () => data }; }; f.log = log; return f; };

test('signing up again doesn’t restart the 14 days', async () => {
  const f = fake(() => [200, {}]);
  assert.deepEqual(await addContact('a@x.com', 'tile', f), { ok: true, status: 200, existing: true });
  assert.deepEqual(f.log[1], ['PATCH /contacts/a%40x.com', { first_name: 'tile', unsubscribed: false }]);
  const g = fake((k) => (k.startsWith('GET') ? [404, {}] : [201, {}]));
  assert.equal((await addContact('n@x.com', 'tile', g)).existing, false);
  assert.deepEqual(g.log[1][1], { email: 'n@x.com', first_name: 'tile', last_name: 'trial', unsubscribed: false });
});

test('a long list is read to the end', async () => {
  const f = fake((k) => (k.includes('after=2') ? [200, { data: [{ id: '3' }], has_more: false }] : [200, { data: [{ id: '1' }, { id: '2' }], has_more: true }]));
  assert.deepEqual((await allContacts(f)).map((c) => c.id), ['1', '2', '3']);
});
