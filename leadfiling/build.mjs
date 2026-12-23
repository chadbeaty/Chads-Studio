// Puts the site together in public/: the saved old pages first, the new ones on top.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { pricingPage, contactPage, citiesPage, unsubscribePage, lostPage } from './lib/html.mjs';
import { TRADES } from './lib/trades.mjs';
import { SITE, FB_GROUP, EMAIL } from './lib/config.mjs';

const out = new URL('./public/', import.meta.url).pathname;
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
execFileSync('tar', ['xzf', new URL('./legacy/old-site.tar.gz', import.meta.url).pathname, '-C', out]);

// Other cities still use the old signup and price pages. Chicago gets the new ones.
fs.renameSync(`${out}pricing.html`, `${out}pricing-cities.html`);

fs.cpSync(new URL('./static/', import.meta.url).pathname, out, { recursive: true });

const NAMES = { 'new-york-city': 'New York City', 'washington-dc': 'Washington, DC' };
const cities = fs.readdirSync(`${out}permits`).filter((d) => fs.existsSync(`${out}permits/${d}/index.html`))
  .map((s) => [s, NAMES[s] || s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')]);
const write = (f, html) => { fs.mkdirSync(`${out}${f}`.replace(/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(`${out}${f}`, html); };
write('pricing.html', pricingPage());
write('contact.html', contactPage());
write('cities.html', citiesPage(cities));
write('unsubscribe/index.html', unsubscribePage());
write('404.html', lostPage());

const walk = (d) => fs.readdirSync(`${out}${d}`, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const urls = ['/', ...TRADES.map((t) => `/${t.slug}`), '/pricing.html', '/contact.html', '/cities.html', '/lists.html',
  ...[...walk('articles'), ...walk('permits')].filter((p) => p.endsWith('.html')).map((p) => `/${p.replace(/index\.html$/, '')}`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('llms.txt', `# LeadFiling

> New construction jobs in Chicago and the general contractor to call, taken from the City of Chicago's public building permits. For subcontractors.

- Jobs by trade: ${TRADES.map((t) => `${SITE}/${t.slug}`).join(' , ')}
- Free for 14 days by email, then one free email a week. Paid plans from $29 a month: ${SITE}/pricing.html
- The permit names the general contractor and some trades. It has no phone numbers and doesn't say if a job is still open.
- Facebook group: ${FB_GROUP}
- Contact: ${EMAIL}
`);
console.log(`built ${urls.length} pages, ${cities.length} other cities`);
