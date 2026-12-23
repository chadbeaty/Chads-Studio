import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { homePage, pricingPage, inPage } from '../lib/html.mjs';
import { toJob, jobsForTrade } from '../lib/jobs.mjs';
import { tradeBySlug } from '../lib/trades.mjs';

const permits = JSON.parse(fs.readFileSync(new URL('./fixtures/permits.json', import.meta.url)));
const drywall = tradeBySlug('drywall');
const jobs = jobsForTrade(permits.map(toJob).filter(Boolean), drywall);
const withKey = (k, f) => { if (k) process.env.RESEND_API_KEY = k; else delete process.env.RESEND_API_KEY; return f(); };

test('no promises and no payments until the email really sends', () => {
  withKey('', () => {
    assert.ok(!pricingPage().includes('buy.stripe.com'));
    assert.ok(!homePage({ trade: drywall, jobs, isHome: true }).includes('We send them the morning'));
    assert.ok(!inPage({ trade: drywall, jobs }).includes('Check your email'));
  });
  withKey('x', () => {
    assert.equal(pricingPage().match(/buy\.stripe\.com/g).length, 2);
    assert.ok(homePage({ trade: drywall, jobs, isHome: true }).includes('We send them the morning'));
  });
});

test('three jobs, one form, no old jargon on the front page', () => {
  const h = homePage({ trade: drywall, jobs, isHome: true });
  assert.equal(h.match(/class="job"/g).length, 3);
  assert.equal(h.match(/<form/g).length, 1);
  assert.ok(!/\b(wire|feed|digest|webhook|intel)\b/i.test(h));
});

test('the city being down says so instead of showing an empty page', () => {
  assert.ok(homePage({ trade: drywall, jobs: [], isHome: true, down: true }).includes('city’s site is down'));
});

test('text from the city can’t inject anything', () => {
  const bad = { ...jobs[0], gc: '<script>alert(1)</script>', scope: '"><img src=x onerror=1>' };
  const h = homePage({ trade: drywall, jobs: [bad], isHome: true });
  assert.ok(!h.includes('<script>alert') && !h.includes('<img src=x'));
});

test('every trade has its own spot on the building, big enough for a thumb', async () => {
  const { ZONES } = await import('../lib/house.mjs');
  const { TRADES } = await import('../lib/trades.mjs');
  assert.deepEqual(Object.keys(ZONES).sort(), TRADES.map((t) => t.slug).sort());
  for (const [x, y, w, h] of Object.values(ZONES)) assert.ok(w * 0.9 >= 44 && h * 0.9 >= 44 && x + w <= 400 && y + h <= 424);
});
