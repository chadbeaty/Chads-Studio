// Remakes public/og.png, the picture shown when a link is shared. Run: node scripts/og.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('../', import.meta.url));
const b64 = (f) => fs.readFileSync(root + f).toString('base64');
const bars = [[100, 1], [87, 1], [77, 0], [56, 1], [43, 0], [34, 1]];
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>@font-face{font-family:D;src:url(data:font/woff2;base64,${b64('src/app/fonts/dm-serif-display.woff2')})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#ff6848;color:#17191d;font-family:D;padding:56px 64px;position:relative}
h1{font-weight:400;font-size:104px;line-height:1;letter-spacing:-.015em;width:720px}
.n{display:flex;align-items:center;gap:14px;font-size:40px;position:absolute;left:64px;bottom:52px}.n i{width:14px;height:30px;background:#17191d;border-radius:3px}.n i+i{margin-left:-7px}
.b{position:absolute;right:400px;bottom:56px;width:400px;border-right:3px solid #17191d;display:grid;gap:12px;padding-block:6px}.b i{justify-self:end;height:17px;border-radius:5px 0 0 5px;background:#17191d}.b .d{opacity:.3}
.p{position:absolute;right:64px;top:50px;width:298px;height:530px;border-radius:14px;background:url(data:image/webp;base64,${b64('public/work/oil-720.webp')}) center/cover}</style>
<h1>See what your competitors keep running.</h1><div class=b>${bars.map(([w, on]) => `<i class="${on ? '' : 'd'}" style="width:${w}%"></i>`).join('')}</div><div class=p></div><div class=n><i></i><i></i>Pauseworthy</div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: root + 'public/og.png' });
await browser.close();
