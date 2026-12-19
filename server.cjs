// Optional local server for Cloudflare Turnstile verification.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const siteKey = process.env.TURNSTILE_SITE_KEY || '';
const secret = process.env.TURNSTILE_SECRET_KEY || '';
if (Boolean(siteKey) !== Boolean(secret)) throw new Error('Configure both Turnstile keys.');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript',
  '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg' };
function json(res, code, data) {
  res.writeHead(code, { 'Content-Type':'application/json', 'Cache-Control':'no-store' });
  res.end(JSON.stringify(data));
}
http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  if (pathname === '/api/turnstile-config' && req.method === 'GET') {
    json(res, 200, { siteKey }); return;
  }
  if (pathname === '/api/verify-turnstile' && req.method === 'POST') {
    if (!secret) { json(res, 503, { ok:false }); return; }
    let body = '';
    try {
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) { json(res, 413, { ok:false }); return; }
      }
      const { token } = JSON.parse(body);
      if (typeof token !== 'string' || !token || token.length > 2048) throw Error('Invalid token');
      const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method:'POST', body:new URLSearchParams({ secret, response:token }),
        signal:AbortSignal.timeout(10000)
      });
      const result = await response.json();
      const host = process.env.TURNSTILE_HOSTNAME;
      const ok = response.ok && result.success === true && (!host || result.hostname === host);
      json(res, ok ? 200 : 403, { ok });
    } catch { json(res, 400, { ok:false }); }
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  const relative = path.relative(root, file);
  const type = types[path.extname(file).toLowerCase()];
  if (!type || relative.startsWith('..') || relative.split(/[\\/]/).some(part => part.startsWith('.'))) {
    res.writeHead(404).end(); return;
  }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type':type, 'X-Content-Type-Options':'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(Number(process.env.PORT || 3000), '127.0.0.1', () => {
  console.log('Portfolio running at http://127.0.0.1:' + (process.env.PORT || 3000));
});
