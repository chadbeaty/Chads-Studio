// Remakes public/og.png, the picture shown when a link is shared. Run: node scripts/og.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

(async()=>{const P=fileURLToPath(new URL('../',import.meta.url));const b64=f=>fs.readFileSync(f).toString('base64');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});
await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${b64(P+'src/app/fonts/bricolage.woff2')});font-weight:800;font-stretch:75% 100%}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#ff6848;color:#17191d;font-family:B;font-weight:800;display:flex;align-items:center;justify-content:space-between;padding:0 64px}
h1{font-size:158px;line-height:.84;font-stretch:75%;letter-spacing:-.005em}.n{display:flex;align-items:center;gap:14px;font-size:38px;font-stretch:84%;margin-top:44px}.n i{width:13px;height:30px;background:#17191d;border-radius:3px}.n i+i{margin-left:-7px}
.p{display:flex;gap:30px}.p div{width:236px;height:420px;border-radius:14px;background-size:cover}</style>
<div><h1>Ads worth<br>pausing for.</h1><div class=n><i></i><i></i>Pauseworthy</div></div><div class=p>${['lamp','bucket'].map(n=>`<div style="background-image:url(data:image/webp;base64,${b64(P+`public/work/${n}-480.webp`)})"></div>`).join('')}</div>`);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:P+'public/og.png'});await b.close()})()
