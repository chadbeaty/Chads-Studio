import { SITE, FB_GROUP, EMAIL, ADDRESS, PAY, emailOn } from './config.mjs';
import { TRADES } from './trades.mjs';
import { ZONES, zoneStyle } from './house.mjs';
import { money, niceDate, findNumberUrl, script, notListed, spread } from './jobs.mjs';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const and = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function layout({ title, desc, path, body, noindex, cls = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/share.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c6d3d8">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/overpass.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script defer src="https://cloud.umami.is/script.js" data-website-id="e02ea6a2-39ad-4a8e-bd7e-cdc888d7c7bb"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-2X5S408VTC"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-2X5S408VTC')</script>
</head>
<body class="${cls}">
<header class="top"><a class="mark" href="/">LeadFiling</a><nav><a href="/pricing.html">Prices</a><a href="${FB_GROUP}" data-umami-event="fb_group">Facebook group</a></nav></header>
<main>
${body}
</main>
<footer class="foot">
<p class="foot-trades">${TRADES.map((t) => `<a href="/${t.slug}">${t.label} jobs</a>`).join(' ')}</p>
<p><a href="/pricing.html">Prices</a> <a href="/contact.html">Contact</a> <a href="${FB_GROUP}">Facebook group</a> <a href="/articles/">Articles</a> <a href="/cities.html">Other cities</a> <a href="/unsubscribe/">Unsubscribe</a></p>
<p>LeadFiling, ${ADDRESS}. <a href="mailto:${EMAIL}">${EMAIL}</a></p>
<p>Job info comes from the City of Chicago’s public building permits. The city writes it, so call before you count on it.</p>
</footer>
</body>
</html>`;
}

export function blade(st, tag = 'h3') {
  return `<${tag} class="blade"><span>${esc([st.no, st.dir].filter(Boolean).join(' '))}</span> <b>${esc(st.name)}</b> <span>${esc(st.suffix)}</span></${tag}>`;
}

// Real fence signs come in every color, so each contractor keeps one of these.
const PAINT = ['#b3261e', '#17407a', '#1b1c1d', '#7a1f2e', '#8a3d0a'];
export const paint = (gc) => PAINT[[...gc].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % PAINT.length];
export const mapUrl = (j) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${j.address}, Chicago, IL`)}`;

export function jobSign(j, trade) {
  const facts = [j.area, j.facts.length ? cap(j.facts.join(', ')) : '', `Permit issued ${niceDate(j.issued)}`].filter(Boolean);
  return `<article class="job">
${blade(j.street)}
<div class="sign">
<p class="who" style="background:${paint(j.gc)}"><span>Call this contractor</span><b>${esc(j.gc)}</b></p>
<div class="body">
<p class="what"><b>${esc(j.title)}</b> <span>${money(j.cost)}</span></p>
<p>${facts.map(esc).join('. ')}. <a class="map" href="${esc(mapUrl(j))}" target="_blank" rel="noopener" data-umami-event="map">Map it</a></p>
<a class="go" href="${esc(findNumberUrl(j))}" target="_blank" rel="noopener" data-umami-event="find_number" data-umami-event-trade="${trade.slug}">Find their number</a>
<p class="say">Say this: <q>${esc(script(j, trade))}</q></p>
<p>${j.listed.length ? `<b>On the permit already:</b> ${esc(and(j.listed))}.<br>` : ''}<b>Not on it:</b> ${esc(and(notListed(j, trade)))}.</p>
<details><summary>Read the city’s permit</summary><p>${esc(j.scope)}</p><p>Permit ${esc(j.id)}. ${esc(j.address)}.</p></details>
</div></div>
</article>`;
}

export function signup(trade, { err } = {}) {
  return `<section class="work" id="join"><div class="board">
<h2>Get new ${esc(trade.noun)} jobs by email</h2>
<p>${emailOn() ? 'We send them the morning the city posts them. Free for 14 days, no card. After that it’s one email a week, still free.' : 'Our morning email starts soon. Get on the list now and your first 14 days are free, no card. After that it’s one email a week, still free.'}</p>
${err ? `<p class="err" role="alert">${err === '2' ? `That didn’t go through on our end. Try again, or write to ${EMAIL}.` : 'That email didn’t look right. Check it and try again.'}</p>` : ''}
<form action="/api/signup" method="post">
<label for="email">Your email</label>
<input id="email" name="email" type="email" inputmode="email" autocomplete="email" required placeholder="you@email.com">
<label for="trade">Your trade</label>
<select id="trade" name="trade">${TRADES.map((t) => `<option value="${t.slug}"${t.slug === trade.slug ? ' selected' : ''}>${t.label}</option>`).join('')}</select>
<p class="trap" aria-hidden="true"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
<button type="submit" data-umami-event="signup" data-umami-event-trade="${trade.slug}">Send me the jobs</button>
</form>
<p class="small">Unsubscribe any time with one tap.</p>
</div></section>`;
}

// The trade menu is a building. Reading order goes roof to footing.
const house = (trade) => `<nav class="house" aria-label="Pick your trade"><img src="/house.svg" alt="" width="400" height="424">${Object.keys(ZONES).map((slug) => {
  const t = TRADES.find((x) => x.slug === slug);
  return `<a href="/${slug}#jobs" style="${zoneStyle(slug)}"${slug === trade.slug ? ' aria-current="true"' : ''} data-umami-event="pick_trade" data-umami-event-trade="${slug}"><span>${t.label}</span></a>`;
}).join('')}</nav>`;

export function homePage({ trade, jobs, isHome, err, down }) {
  const show = spread(jobs, 3);
  const eg = show[0];
  const listing = down
    ? '<div class="sign alone"><p class="what"><b>The city’s site is down right now.</b></p><p>It happens. Leave your email below and we’ll send the jobs when it’s back.</p></div>'
    : show.length
      ? show.map((j) => jobSign(j, trade)).join('\n')
      : `<div class="sign alone"><p class="what"><b>No new ${esc(trade.noun)} jobs this week.</b></p><p>${trade.listedAs ? `The ${esc(trade.noun)} sub is already on most Chicago permits. We only show the ones where nobody’s listed.` : 'Leave your email and we’ll send the next ones.'}</p></div>`;
  const body = `<div class="lot">
<section class="build">
<h1>${isHome ? 'New Chicago jobs. Who to call.' : `New Chicago ${esc(trade.noun)} jobs. Who to call.`}</h1>
<p>Tap what you do. You get the newest jobs and the contractor running each one.</p>
${house(trade)}
</section>
<section class="fence">
<h2 id="jobs">${show.length > 1 ? `${show.length === 2 ? 'Two' : 'Three'} new ones for ${esc(trade.noun)}` : `Jobs for ${esc(trade.noun)}`}</h2>
${trade.listedAs && show.length ? `<p class="note">Most Chicago permits already list ${/^[aeiou]/i.test(trade.noun) ? 'an' : 'a'} ${esc(trade.noun)} sub. These don’t.</p>` : ''}
${listing}
${signup(trade, { err })}
</section>
</div>
<section class="answers">
<h2>Straight answers</h2>
<div><h3>What am I looking at?</h3><p>New houses and big remodels in Chicago need a permit from the city. The permit names the general contractor, the one who hires the subs. We pull those out so you don’t have to dig.</p></div>
<div><h3>Is the job still open?</h3><p>We can’t promise that. The city lists some trades, like electrical and plumbing. It doesn’t list drywall, painting or flooring. So you call and ask. If it’s taken, they know your name for the next one.</p></div>
<div><h3>What do I say?</h3><p>${eg ? `One line. “${esc(script(eg, trade))}” ` : 'One line. Name the street and ask who’s doing your trade. '}Then let them talk.</p></div>
<div><h3>What if I can’t find a number?</h3><p>Some small builders don’t post one. The job is at the address on the green sign, so map it. Stop by, ask who’s in charge and leave your card.</p></div>
<div><h3>What does it cost?</h3><p>Nothing to start, and no card. If you want it every morning after your 14 days, <a href="/pricing.html">plans start at $29 a month</a>.</p></div>
<div><h3>Who runs this?</h3><p>Chad Beaty, in Mayfair, Chicago. Write to <a href="mailto:${EMAIL}">${EMAIL}</a> and it goes to him. Or find him in the <a href="${FB_GROUP}" data-umami-event="fb_group">free Facebook group</a>.</p></div>
</section>`;
  return layout({
    title: isHome ? 'New Chicago construction jobs and who to call | LeadFiling' : `New Chicago ${trade.noun} jobs and who to call | LeadFiling`,
    desc: `New houses and remodels in Chicago, straight from city permits, with the general contractor to call. Free for ${trade.noun} subs.`,
    path: isHome ? '/' : `/${trade.slug}`, body,
  });
}

export function inPage({ trade, jobs }) {
  const show = spread(jobs, 12);
  const on = emailOn();
  return layout({
    title: 'You’re in | LeadFiling', desc: 'Your jobs are on the way.', path: '/in', noindex: true,
    body: `<div class="lot">
<section class="build in">
<h1>You’re in.</h1>
<p>${on ? 'Check your email. The first jobs are already on the way.' : 'You’re on the list. Our morning email starts soon, and yours will be in it.'} Don’t wait on it, though. Here ${show.length === 1 ? 'is one' : `are ${show.length}`} you can call today.</p>
<p><a class="fb" href="${FB_GROUP}" data-umami-event="fb_group_after_signup">Join the Facebook group</a></p>
</section>
<section class="fence"><h2>${esc(cap(trade.noun))} jobs to call on today</h2>${show.map((j) => jobSign(j, trade)).join('\n')}</section>
</div>`,
  });
}

// No paying for a morning email that isn't being sent yet.
const buy = (link, name) => (emailOn()
  ? `<a href="${link}" data-umami-event="pay_${name.toLowerCase()}">Get ${name}</a>`
  : `<a href="mailto:${EMAIL}?subject=${name}">Email us to start</a>`);

export function pricingPage() {
  return layout({
    title: 'Prices | LeadFiling', desc: 'Free to start. $29 a month for one neighborhood, $99 for five.', path: '/pricing.html',
    body: `<div class="plain">
<h1>What it costs</h1>
<p class="big">Start free. Pay only if it’s getting you on jobs.</p>
<table class="rates">
<tr><th scope="row">First 14 days</th><td><b>Free</b></td><td>New jobs in your trade, every morning the city posts them. No card.</td></tr>
<tr><th scope="row">After that</th><td><b>Free</b></td><td>One email a week. The jobs are at least three days old.</td></tr>
<tr><th scope="row">Hammer</th><td><b>$29</b> a month</td><td>Every morning. One trade, one neighborhood. ${buy(PAY.hammer, 'Hammer')}</td></tr>
<tr><th scope="row">Foreman</th><td><b>$99</b> a month</td><td>Every morning. Up to five neighborhoods. If we don’t send you one job in your trade in your first 30 paid days, you get your $99 back. ${buy(PAY.foreman, 'Foreman')}</td></tr>
<tr><th scope="row">GC Pro</th><td><b>$249</b> a month</td><td>The whole city, for up to three people. <a href="mailto:${EMAIL}?subject=GC%20Pro">Email us to set it up</a></td></tr>
</table>
<h2>Want us to find the phone numbers?</h2>
<p>The city doesn’t give out phone numbers. Our button searches the web for the company. If you’d rather have us look the numbers up, that’s $99 a month on top of Foreman or GC Pro for up to 250 numbers. Enriched Pro is GC Pro plus up to 1,000 numbers, for $349 a month. If we can’t find a number, it doesn’t count. <a href="mailto:${EMAIL}?subject=Phone%20numbers">Email us</a>.</p>
<h2>Pay by the year</h2>
<p>You get two months free. Hammer is $290, Foreman is $990, GC Pro is $2,490, and Enriched Pro is $3,490. <a href="mailto:${EMAIL}?subject=Yearly%20plan">Email us</a> and we’ll set it up.</p>
<h2>After you pay</h2>
<p>We’ll email you to ask which neighborhoods you want. Want to stop? Email us and we’ll cancel it.</p>
<p><a class="go inline" href="/#join">Start free</a></p>
</div>`,
  });
}

export function contactPage() {
  return layout({
    title: 'Contact | LeadFiling', desc: 'Email Chad at LeadFiling.', path: '/contact.html',
    body: `<div class="plain"><h1>Talk to Chad</h1>
<p class="big"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
<p>LeadFiling is built and run by Chad Beaty in Mayfair, Chicago. There’s no call center. Tell him your trade and where you work, and he’ll tell you what’s coming up.</p>
<p>You can also find us in the <a href="${FB_GROUP}">Facebook group</a>.</p>
<p>Mail: ${ADDRESS}</p></div>`,
  });
}

export function citiesPage(cities) {
  return layout({
    title: 'Other cities | LeadFiling', desc: 'Permit pages for other cities.', path: '/cities.html',
    body: `<div class="plain"><h1>Other cities</h1>
<p>Chicago is where we send jobs with the contractor to call. For these cities we have permit pages, and each one shows how fresh it is.</p>
<ul class="cities">${cities.map(([slug, name]) => `<li><a href="/permits/${slug}/">${esc(name)}</a></li>`).join('')}</ul></div>`,
  });
}

export function lostPage() {
  return layout({
    title: 'Page not found | LeadFiling', desc: 'That page isn’t here.', path: '/', noindex: true,
    body: `<div class="plain"><h1>Wrong turn</h1><p class="big">That page isn’t here anymore. The jobs are.</p><p><a class="go inline" href="/">See today’s jobs</a></p></div>`,
  });
}

export function unsubscribePage(state) {
  const done = state === 'done';
  return layout({
    title: 'Unsubscribe | LeadFiling', desc: 'Stop LeadFiling emails.', path: '/unsubscribe/', noindex: true,
    body: `<div class="plain"><h1>${done ? 'You’re off the list' : 'Stop the emails'}</h1>
${done ? '<p class="big">We won’t email you again. If you want back in, just sign up again.</p>' : `<p>Type the email address we send to.</p>
${state === 'err' ? `<p class="err" role="alert">That didn’t work. Try again, or write to ${EMAIL} and we’ll take you off by hand.</p>` : ''}
<form class="unsub" action="/api/unsubscribe" method="post"><label for="email">Your email</label><input id="email" name="email" type="email" autocomplete="email" required><button type="submit">Take me off</button></form>`}</div>`,
  });
}

/* The owner's own page: today's Facebook post and texts, ready to copy. */
export const fbPost = (j) => `${j.title} on ${[j.street.dir, j.street.name, j.street.suffix].filter(Boolean).join(' ')}${j.area ? ` in ${j.area}` : ''}. ${money(j.cost)}.

The contractor running it is ${j.gc}.
${j.listed.length ? `\n${cap(and(j.listed))} ${j.listed.length > 1 ? 'are' : 'is'} already on the permit. Drywall, painting and flooring aren’t.\n` : '\nDrywall, painting and flooring aren’t on the permit.\n'}
Call and ask: “Saw your permit on ${j.street.name}. Who’s doing your drywall?”

What’s your trade? Drop it below and I’ll find you one.`;

export const textMsg = (jobs, trade) => `Hey, it’s Chad. You still doing ${trade.noun}? Here are ${jobs.length === 1 ? 'a new Chicago job' : `${jobs.length} new Chicago jobs`} and who’s running them:

${jobs.map((j) => `${j.title}, ${j.street.name} ${j.street.suffix}, ${money(j.cost)}. Contractor: ${j.gc}`).join('\n')}

I send these out free every morning: ${SITE.replace('https://', '')}/${trade.slug}`;

export function todayPage({ jobs, trade, tradeJobs }) {
  const posts = spread(jobs.filter((j) => j.needs.inside && j.cost >= 75000 && j.cost <= 3e6), 3);
  const box = (h, t, i) => `<section class="copybox"><h3>${esc(h)}</h3><textarea id="c${i}" rows="${t.split('\n').length + 3}" readonly>${esc(t)}</textarea><button type="button" data-copy="c${i}">Copy</button></section>`;
  const three = spread(tradeJobs, 3);
  return layout({
    title: 'Today’s posts | LeadFiling', desc: 'Copy, paste, done.', path: '/today', noindex: true,
    body: `<div class="plain"><h1>Copy, paste, done</h1>
<h2>Facebook post</h2><p>Post one a day in the group. Here are three to pick from.</p>
${posts.map((j, i) => box(`${j.address}, issued ${niceDate(j.issued)}`, fbPost(j), i)).join('')}
<h2>Text to a sub</h2><p>Pick their trade first.</p>
<nav class="picker">${TRADES.map((t) => `<a href="/today?trade=${t.slug}#text"${t.slug === trade.slug ? ' aria-current="true"' : ''}>${t.label}</a>`).join('')}</nav>
<div id="text">${three.length ? box(`For a ${trade.noun} sub`, textMsg(three, trade), 9) : '<p>No jobs for that trade right now.</p>'}</div>
<script>document.addEventListener('click',function(e){var id=e.target.getAttribute&&e.target.getAttribute('data-copy');if(!id)return;var t=document.getElementById(id);t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.resolve(document.execCommand('copy'))).then(function(){e.target.textContent='Copied'})})</script></div>`,
  });
}
