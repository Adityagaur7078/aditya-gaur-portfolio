import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { assertSecurity, headers, publicFiles, site } from './security.mjs';

const policy = headers(assertSecurity());
const mime = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2',
  pdf: 'application/pdf', txt: 'text/plain; charset=utf-8'
};
const port = Number(process.argv[2] || 3000);
createServer((req, res) => {
  const path = req.url.split('?')[0];
  const name = path === '/' ? 'index.html' : path.slice(1);
  const allowed = ['GET', 'HEAD'].includes(req.method) && path.startsWith('/') && publicFiles.includes(name);
  if (!allowed) return res.writeHead(404, policy).end();
  try {
    const body = readFileSync(new URL(name, site));
    res.writeHead(200, {
      ...policy, 'Cache-Control': 'no-store', 'Content-Length': body.length,
      'Content-Type': mime[name.split('.').at(-1)]
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, policy).end();
  }
}).listen(port, '127.0.0.1', () => console.log('Portfolio at http://127.0.0.1:' + port + '/'));
