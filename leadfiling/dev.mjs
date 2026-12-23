// Local preview: node dev.mjs, then open http://localhost:4321
import http from 'node:http';
import fs from 'node:fs';
import { TRADES } from './lib/trades.mjs';
const root = new URL('./public', import.meta.url).pathname;
const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', json: 'application/json', txt: 'text/plain', xml: 'application/xml' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:4321');
  const slug = url.pathname.slice(1);
  let mod = url.pathname.match(/^\/api\/(\w+)$/)?.[1];
  if (url.pathname === '/') { mod = 'page'; url.searchParams.set('view', 'home'); }
  else if (['in', 'today'].includes(slug)) { mod = 'page'; url.searchParams.set('view', slug); }
  else if (TRADES.some((t) => t.slug === slug)) { mod = 'page'; url.searchParams.set('view', 'trade'); url.searchParams.set('trade', slug); }
  if (mod) {
    const chunks = []; for await (const c of req) chunks.push(c);
    const fn = (await import(`./api/${mod}.mjs`))[req.method];
    if (!fn) { res.writeHead(405).end(); return; }
    const r = await fn(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return;
  }
  const f = root + (url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(4321, () => console.log('http://localhost:4321'));
