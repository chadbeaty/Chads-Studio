// Hook caption as a transparent 720x1280 PNG (run 4 style: big white bold text,
// black outline, no box). Usage: node caphook.cjs '<text>' out.png [top] [size]
// Emoji: wrap in <span class="e">…</span>. Keep top at ~930 so it sits low, off her face.
const { chromium } = require('playwright');
(async () => {
  const [text, out, top='930', size='60'] = process.argv.slice(2);
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{margin:0;width:720px;height:1280px;background:transparent}
  .cap{position:absolute;top:${top}px;left:50%;transform:translateX(-50%);white-space:nowrap;font-family:sans-serif;font-weight:800;font-size:${size}px;letter-spacing:-1px;color:#fff;
  -webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:0 3px 6px rgba(0,0,0,.35)}
  .e{font-family:'Noto Color Emoji';font-weight:400;-webkit-text-stroke:0;letter-spacing:0}</style></head><body><div class="cap">${text}</div></body></html>`;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  await p.setContent(html); await p.waitForTimeout(200); await p.screenshot({ path: out, omitBackground: true }); await b.close();
})();
