import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, fetchPermits, findGC, jobsForTrade, money, notListed, prettyCompany, rank, script, spread, streetParts, toJob } from '../lib/jobs.mjs';
import { tradeBySlug, TRADES } from '../lib/trades.mjs';

const permits = JSON.parse(fs.readFileSync(new URL('./fixtures/permits.json', import.meta.url)));
const by = (n) => permits.find((p) => p.permit_ === n);
const drywall = tradeBySlug('drywall');

test('the person to call is the general contractor, not the owner or architect', () => {
  const p = by('101091138');
  assert.notEqual(p.contact_1_type, 'CONTRACTOR-GENERAL CONTRACTOR');
  assert.equal(findGC(p), 'North Shore Housing');
  for (const q of permits) {
    const gc = findGC(q);
    if (!gc) continue;
    const real = Object.keys(q).filter((k) => /^contact_\d+_type$/.test(k) && /GENERAL CONTRACTOR/.test(q[k]) && !/OWNER/.test(q[k])).map((k) => prettyCompany(q[k.replace('type', 'name')]));
    assert.ok(real.includes(gc), q.permit_);
  }
});

test('a homeowner acting as their own contractor is never shown', () => {
  for (const n of ['101085573', '101089210']) { assert.equal(findGC(by(n)), null); assert.equal(toJob(by(n)), null); }
  assert.equal(findGC({ contact_1_type: 'OWNER AS GENERAL CONTRACTOR', contact_1_name: 'A PERSON' }), null);
});

test('the Paulina house reads the way it should', () => {
  const j = toJob(by('101091138'));
  assert.equal(j.title, 'New house');
  assert.deepEqual(j.facts, ['2 stories', 'basement', 'garage']);
  assert.equal(j.address, '5208 N Paulina St');
  assert.equal(j.area, 'Edgewater');
  assert.equal(money(j.cost), '$450,000');
  assert.deepEqual(j.listed, ['electrical', 'plumbing', 'HVAC', 'masonry']);
  assert.deepEqual(notListed(j, drywall), ['drywall', 'painting', 'flooring']);
  assert.equal(script(j, drywall), 'Saw your permit on Paulina. Who’s doing your drywall?');
});

test('jobs a sub can’t use are skipped', () => {
  for (const n of ['101091152', '101087739', '101087136', '101090965', '101084280', '101089974']) assert.equal(describe(by(n)), null, by(n).work_description);
});

test('jobs get plain names', () => {
  const want = { 101089725: 'Restaurant remodel', 101087672: 'New garage', 101087304: 'Interior remodel', 101091002: 'Office build-out', 101085812: 'Porch or deck job', 101088708: 'Gut rehab, house', 101090512: 'New 3-unit building', 101090151: 'Brick repair', 101087591: 'House remodel', 101078415: 'House addition' };
  for (const [n, t] of Object.entries(want)) assert.equal(describe(by(n)).title, t, by(n).work_description);
});

test('each trade only sees work it can do, and never a job that already has that trade', () => {
  const jobs = permits.map(toJob).filter(Boolean);
  for (const t of TRADES) for (const j of jobsForTrade(jobs, t)) {
    assert.ok(j.needs[t.wants]);
    if (t.listedAs) assert.ok(!j.listed.includes(t.listedAs), `${t.slug} ${j.address}`);
  }
  const d = jobsForTrade(jobs, drywall).map((j) => j.title);
  assert.ok(!d.includes('Porch or deck job') && !d.includes('New garage') && d.includes('New house'));
});

test('a GC who does the trade in-house is skipped for that trade', () => {
  const p = { ...by('101091138'), contact_9_type: undefined };
  const k = Object.keys(p).find((x) => p[x] === 'CONTRACTOR-GENERAL CONTRACTOR');
  p[k.replace('type', 'name')] = 'KALDERO CONSTRUCTION & PAINTING INC';
  const j = toJob(p);
  assert.equal(jobsForTrade([j], tradeBySlug('painting')).length, 0);
  assert.equal(jobsForTrade([j], drywall).length, 1);
});

test('a very short company name keeps its LLC or Inc, so it can be looked up', () => {
  const want = { '1220 LLC': '1220 LLC', 'G CORP': 'G Corp', 'DAQ INC': 'DAQ Inc', 'EMC, INC.': 'EMC Inc', 'O.S.G., LLC': 'O.S.G. LLC', 'NDD 1 CORPORATION': 'NDD 1 Corp', 'DJT CO': 'DJT Co', 'ACOA, LTD.': 'Acoa Ltd', 'RUUK INC DBA MAXYM DEMOLITION': 'Ruuk Inc', 'LHP INCORPORATED': 'LHP Inc', 'BGD&C CORPORATION': 'BGD&C Corp', '1220': '1220' };
  for (const [a, b] of Object.entries(want)) assert.equal(prettyCompany(a), b);
});

test('company names read like names', () => {
  const want = { 'NORTH SHORE HOUSING, INC': 'North Shore Housing', 'MK CONSTRUCTION & BUILDERS, INC.': 'MK Construction & Builders', 'POWER CONSTRUCTION COMPANY, LLC': 'Power Construction Company', "RUSSO'S POOL INSTALLATION & SERVICES INC": "Russo's Pool Installation & Services", 'PEZZUTTI CONSTRUCTION, LLC DBA PALOMINO CONSTRUCTI': 'Pezzutti Construction', "O'HARA CONSTRUCTION INC": "O'Hara Construction", 'MCCARTHY CONSTRUCTION INC': 'McCarthy Construction', 'ON POINT DESIGN BUILD LLC': 'On Point Design Build', 'EXECUTIVE CONSTRUCTION , INC.': 'Executive Construction', 'KOAL HVAC LLC': 'Koal HVAC', 'D.A.S. CAPITAL HOLDINGS, LLC': 'D.A.S. Capital Holdings' };
  for (const [a, b] of Object.entries(want)) assert.equal(prettyCompany(a), b);
});

test('odd rows don’t break anything', () => {
  assert.equal(toJob({}), null);
  assert.equal(toJob({ permit_type: 'PERMIT - NEW CONSTRUCTION', work_description: 'ERECT SINGLE FAMILY RESIDENCE', contact_1_type: 'CONTRACTOR-GENERAL CONTRACTOR', contact_1_name: 'X LLC' }), null);
  assert.deepEqual(streetParts({ street_number: '235', street_direction: 'W', street_name: '104TH ST' }), { no: '235', dir: 'W', name: '104th', suffix: 'St' });
  assert.equal(streetParts({ street_name: 'BROADWAY' }).name, 'Broadway');
  assert.equal(money(1250000), '$1.3 million'); assert.equal(money(2000000), '$2 million');
});

test('three jobs means three different people to call', () => {
  const j = (gc, issued, cost) => ({ gc, issued, cost });
  assert.deepEqual(spread([j('A'), j('A'), j('B'), j('C')], 3).map((x) => x.gc), ['A', 'B', 'C']);
  assert.deepEqual(rank([j('big', '2026-12-22', 12e7), j('mid', '2026-12-22', 45e4), j('old', '2026-12-01', 45e4)]).map((x) => x.gc), ['mid', 'big', 'old']);
});

test('the feed is retried, then gives up out loud', async () => {
  let n = 0;
  const flaky = async () => (++n < 3 ? { ok: false, status: 503 } : { ok: true, json: async () => permits });
  assert.equal((await fetchPermits({ fetchImpl: flaky })).length, permits.length);
  await assert.rejects(fetchPermits({ fetchImpl: async () => ({ ok: false, status: 500 }) }), /city feed 500/);
});
