import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { assertSecurity, headers, publicFiles, site } from './security.mjs';
import { handleAssistant } from '../server/assistant-core.mjs';

const policy = headers(assertSecurity());
const mime = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2',
  pdf: 'application/pdf', txt: 'text/plain; charset=utf-8'
};
const port = Number(process.argv[2] || 3000);
createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/api/assistant') {
    // Bridge the local development server to the same handler as Vercel.
    // Use a bounded body to avoid exposing unapproved files or consuming memory.
    try {
      const chunks = []; let size = 0;
      if (req.method === 'POST') for await (const chunk of req) {
        size += chunk.length; if (size > 4000) { res.writeHead(413, policy).end(); return; }
        chunks.push(chunk);
      }
      const request = new Request('http://' + (['localhost:' + port, '127.0.0.1:' + port].includes(req.headers.host) ? req.headers.host : '127.0.0.1:' + port) + '/api/assistant', {
        method: req.method, headers: req.headers,
        ...(['GET', 'HEAD'].includes(req.method) ? {} : { body: Buffer.concat(chunks) })
      });
      const response = await handleAssistant(request, { env: { ...process.env, ASSISTANT_LOCAL_TEST: '1', VERCEL: '0' } });
      res.writeHead(response.status, { ...policy, ...Object.fromEntries(response.headers) });
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch { res.writeHead(400, policy).end(); }
    return;
  }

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
