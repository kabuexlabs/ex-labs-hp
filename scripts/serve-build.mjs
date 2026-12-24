// ビルド結果（.vercel/output）を手元で配る確認用サーバー。npm run build のあと node scripts/serve-build.mjs → http://127.0.0.1:4400
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve('.vercel/output');
const mod = await import(ROOT + '/functions/_render.func/dist/server/entry.mjs');
const handler = mod.default;
const MIME = { html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript', mjs:'text/javascript', json:'application/json', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp', svg:'image/svg+xml', woff2:'font/woff2', woff:'font/woff', txt:'text/plain; charset=utf-8', xml:'application/xml', ico:'image/x-icon', mp4:'video/mp4', pdf:'application/pdf', gif:'image/gif', avif:'image/avif', webmanifest:'application/manifest+json' };
http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://127.0.0.1:4400');
    let p = decodeURIComponent(u.pathname);
    for (const c of [p, p.replace(/\/$/, '') + '/index.html', p + '.html']) {
      const f = path.join(ROOT, 'static', c);
      if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) {
        res.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' });
        return fs.createReadStream(f).pipe(res);
      }
    }
    const chunks = []; for await (const c of req) chunks.push(c);
    const headers = new Headers(); for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
    const r = await handler.fetch(new Request(u, { method: req.method, headers, body: ['GET','HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }));
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; });
    res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(500); res.end(String(e?.stack || e)); }
}).listen(4400, '127.0.0.1', () => console.log('ready 4400'));
