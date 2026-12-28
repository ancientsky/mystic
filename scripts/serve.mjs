// Minimal static dev server with production-like security headers. Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
const root = resolve('.');
const port = Number(process.argv[2] || process.env.PORT || 8080);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
createServer(async (req, res) => {
  try {
    // Only this machine's own names: a web page whose domain is pointed at 127.0.0.1 must not read the working tree.
    if (!/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/i.test(req.headers.host ?? '')) { res.writeHead(421); return res.end(); }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(root, p));
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    if (p.split('/').some(s => s.startsWith('.') ) || /^\/+node_modules/i.test(p)) { res.writeHead(404); return res.end(); }
    await stat(file);
    const body = await readFile(file); const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''); // audio seeks with ranges, as on GitHub Pages
    const from = range ? Number(range[1]) : 0; const to = range?.[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
    if (range && from > to) { res.writeHead(416, { 'Content-Range': `bytes */${body.length}` }); return res.end(); }
    res.writeHead(range ? 206 : 200, { ...(range ? { 'Content-Range': `bytes ${from}-${to}/${body.length}` } : {}), 'Accept-Ranges': 'bytes', 'Content-Length': to - from + 1, 'Content-Type': types[extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cache-Control': 'no-cache' });
    res.end(body.subarray(from, to + 1));
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
