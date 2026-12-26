// A tiny static server for the app in public/ (used by the browser test and `npm start`).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../public/", import.meta.url));
// Same headers as the live site (vercel.json), so the test sees what the phone sees.
const VERCEL = JSON.parse(await readFile(new URL("../../vercel.json", import.meta.url), "utf8"));
function headersFor(path) {
  const out = {};
  for (const rule of VERCEL.headers ?? []) {
    const re = new RegExp(`^${rule.source.replace(/\(\.\*\)/g, ".*")}$`);
    if (re.test(path)) for (const { key, value } of rule.headers) out[key] = value;
  }
  return out;
}
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

export function serve(port = 0) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = normalize(join(ROOT, path.endsWith("/") ? `${path}index.html` : path));
    if (!file.startsWith(ROOT)) {
      res.writeHead(403).end();
      return;
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, {
        "cache-control": "no-store",
        ...headersFor(path),
        "content-type": TYPES[extname(file)] ?? "application/octet-stream",
      });
      res.end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT) || 8090);
  console.log(`Gift Closet on http://localhost:${server.address().port}`);
}
