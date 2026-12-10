// Pull GoHighLevel SaaSPRENEUR award winners by tier.
// Usage: node ghl-awards.cjs [url]   (needs Playwright: require('playwright'))
// Prints JSON { pulled, url, tiers: { gold: [...], platinum: [...], diamond: [...] } }
const { chromium } = require('playwright');
(async () => {
  const url = process.argv[2] || 'https://levelup.gohighlevel.com/awards';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  const tiers = await page.evaluate(() => {
    const out = {};
    for (const tier of ['gold', 'platinum', 'diamond']) {
      const box = document.querySelector('.saaspreneur-award .list--' + tier) || document.querySelector('.list--' + tier);
      out[tier] = box ? [...box.querySelectorAll('li')].map(li => li.textContent.trim()).filter(Boolean) : null;
    }
    return out;
  });
  await browser.close();
  console.log(JSON.stringify({ pulled: new Date().toISOString(), url, tiers }, null, 2));
  for (const [t, v] of Object.entries(tiers)) if (!v) console.error(`tier ${t}: container not found, page layout may have changed`);
})();
