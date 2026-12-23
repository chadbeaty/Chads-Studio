import { getJobs, jobsForTrade } from '../lib/jobs.mjs';
import { tradeBySlug, TRADES } from '../lib/trades.mjs';
import { homePage, inPage, todayPage } from '../lib/html.mjs';

const send = (html, status, cache) => new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate', 'Vercel-CDN-Cache-Control': cache } });

export async function GET(request) {
  const url = new URL(request.url);
  // The host may hand over the visitor's address or the rewritten one, so read both.
  const slug = url.pathname.replace(/^\/|\/$/g, '');
  const view = url.searchParams.get('view') || (['in', 'today'].includes(slug) ? slug : tradeBySlug(slug) ? 'trade' : 'home');
  const trade = tradeBySlug(url.searchParams.get('trade') || slug) || TRADES[0];
  let jobs = [];
  let down = false;
  try { jobs = await getJobs({ days: 14 }); } catch (e) { console.error('city feed failed', e.message); down = true; }
  const tradeJobs = jobsForTrade(jobs, trade);
  // A bad fetch is never cached, so the next visitor tries again.
  const cache = down ? 'no-store' : 'max-age=1200, stale-while-revalidate=86400';
  if (view === 'in') return send(inPage({ trade, jobs: tradeJobs }), 200, cache);
  if (view === 'today') return send(todayPage({ jobs, trade, tradeJobs }), 200, cache);
  return send(homePage({ trade, jobs: tradeJobs, isHome: view === 'home', err: url.searchParams.get('err'), down }), 200, cache);
}

// Link checkers ping with HEAD before they load a page.
export const HEAD = GET;
