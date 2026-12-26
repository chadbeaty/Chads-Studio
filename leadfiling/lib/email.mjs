import { SITE, FB_GROUP, ADDRESS, PAY, TRIAL_DAYS } from './config.mjs';
import { money, niceDate, findNumberUrl, script, notListed, spread } from './jobs.mjs';
import { esc, and, paint, mapUrl } from './html.mjs';

const F = "font-family:Overpass,Arial,Helvetica,sans-serif;";
const street = (j) => [j.street.name, j.street.suffix].filter(Boolean).join(' ');

function jobHtml(j, trade) {
  const facts = [j.area, j.facts.join(', '), `permit issued ${niceDate(j.issued)}`].filter(Boolean).join('. ').replace(/(^|\. )([a-z])/g, (m, a, b) => a + b.toUpperCase());
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px">
<tr><td align="center"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" style="${F}background:#006747;color:#ffffff;border-radius:7px 7px 0 0;padding:12px 20px 9px;font-size:24px;line-height:26px;font-weight:bold;text-transform:uppercase"><span style="font-size:14px">${esc([j.street.no, j.street.dir].filter(Boolean).join(' '))}</span> ${esc(j.street.name)} <span style="font-size:14px">${esc(j.street.suffix)}</span></td></tr></table></td></tr>
<tr><td align="center" style="${F}background:${paint(j.gc)};color:#ffffff;padding:16px 18px 15px;font-size:16px;line-height:22px">Call this contractor<div style="font-size:28px;line-height:32px;font-weight:bold">${esc(j.gc)}</div></td></tr>
<tr><td style="${F}background:#ffffff;color:#1b1c1d;padding:16px 18px 18px;font-size:17px;line-height:24px">
<div style="font-size:21px;line-height:26px;font-weight:bold">${esc(j.title)}, ${money(j.cost)}</div>
<div>${esc(facts)}. <a href="${esc(mapUrl(j))}" style="color:#1b1c1d;font-weight:bold">Map it</a></div>
<a href="${esc(findNumberUrl(j))}" style="${F}display:block;background:#ff7f1f;color:#111111;border-bottom:5px solid #b34d00;text-align:center;text-decoration:none;font-size:20px;line-height:24px;font-weight:bold;padding:15px 10px 11px;margin:14px 0 13px">Find their number</a>
<div style="font-size:18px;line-height:25px">Say this: <b>“${esc(script(j, trade))}”</b></div>
<div style="margin-top:10px">${j.listed.length ? `<b>On the permit already:</b> ${esc(and(j.listed))}.<br>` : ''}<b>Not on it:</b> ${esc(and(notListed(j, trade)))}.</div>
</td></tr></table>`;
}

const jobText = (j, trade) => `${j.address.toUpperCase()}${j.area ? ` (${j.area})` : ''}
${j.title}, ${money(j.cost)}
Call this contractor: ${j.gc}
Find their number: ${findNumberUrl(j)}
Say: "${script(j, trade)}"
${j.listed.length ? `On the permit already: ${and(j.listed)}\n` : ''}Not on it: ${and(notListed(j, trade))}`;

// jobs: the ones shown. total: every new one, counting those behind the "See more" link.
export function subject(jobs, trade, kind, total = jobs.length) {
  const [a, b] = jobs;
  if (kind === 'welcome') return `You’re in. ${jobs.length === 1 ? 'A' : jobs.length} ${trade.noun} job${jobs.length === 1 ? '' : 's'} to call on today`;
  if (jobs.length === 1) return `New job on ${street(a)}: call ${a.gc}`;
  return `${total} new ${trade.noun} jobs: ${street(a)}, ${street(b)}${total > 2 ? ' and more' : ''}`;
}

// kind: welcome | daily | weekly. daysLeft: days of free daily email left (trial only).
export function renderEmail({ jobs, trade, kind, unsub, daysLeft }) {
  const list = spread(jobs, 8);
  const more = jobs.length - list.length;
  const intro = {
    welcome: `You’re in. Every morning the city posts new permits, we’ll send you the ${trade.noun} jobs. Here ${list.length === 1 ? 'is one' : `are ${list.length}`} you can call today.`,
    daily: `${jobs.length === 1 ? 'One new job' : `${jobs.length} new jobs`} for ${trade.noun}. ${more > 0 ? `Here are ${list.length} to start with. ` : ''}Each one has the contractor to call.`,
    weekly: `Your free weekly list for ${trade.noun}. These are at least three days old.`,
  }[kind];
  const foot = kind === 'welcome' ? `You get every morning free for ${TRIAL_DAYS} days. After that it’s once a week, still free. No card.`
    : kind === 'weekly' ? `Want them every morning instead? Plans start at $29 a month: `
      : daysLeft != null ? `${daysLeft <= 1 ? 'This is your last free morning.' : `${daysLeft} days left of free mornings.`} After that it’s once a week, still free. Keep every morning from $29 a month: ` : '';
  const price = `${SITE}/pricing.html`;
  const showPrice = /: $/.test(foot);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>LeadFiling</title></head>
<body style="margin:0;background:#c6d3d8"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#c6d3d8"><tr><td align="center" style="padding:18px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td style="${F}color:#1b1c1d;font-size:18px;line-height:26px;padding:0 4px 18px"><b style="font-size:21px">LeadFiling</b><br>${esc(intro)}</td></tr>
<tr><td>${list.map((j) => jobHtml(j, trade)).join('\n')}</td></tr>
<tr><td style="${F}color:#1b1c1d;font-size:16px;line-height:24px;padding:0 4px">
${more > 0 ? `<p style="margin:0 0 14px"><a href="${SITE}/in?trade=${trade.slug}" style="color:#1b1c1d;font-weight:bold">See ${more} more</a></p>` : ''}
${foot ? `<p style="margin:0 0 14px">${esc(foot)}${showPrice ? `<a href="${price}" style="color:#1b1c1d;font-weight:bold">see prices</a>.` : ''}</p>` : ''}
<p style="margin:0 0 14px">Got a question, or got on a job? Just reply. It goes to Chad. Or <a href="${FB_GROUP}" style="color:#1b1c1d">join the Facebook group</a>.</p>
<p style="margin:0;font-size:14px;line-height:21px">Job info comes from the City of Chicago’s public permits. The city doesn’t say if a job is still open, so call and ask.<br>LeadFiling, ${ADDRESS}<br><a href="${esc(unsub)}" style="color:#1b1c1d">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `${intro}\n\n${list.map((j) => jobText(j, trade)).join('\n\n----\n\n')}\n\n${more > 0 ? `See ${more} more: ${SITE}/in?trade=${trade.slug}\n\n` : ''}${foot}${showPrice ? price : ''}\n\nGot a question? Just reply. It goes to Chad.\n\nThe city doesn't say if a job is still open, so call and ask.\nLeadFiling, ${ADDRESS}\nUnsubscribe: ${unsub}\n`;
  return { subject: subject(list, trade, kind, jobs.length), html, text };
}
