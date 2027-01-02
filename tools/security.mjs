import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

export const root = new URL('../', import.meta.url);
export const site = existsSync(new URL('index.html', root)) ? root : new URL('dist/', root);
export const publicFiles = [
  'assets/fonts/dm-sans-LICENSE.txt',
  'assets/fonts/dm-sans.woff2',
  'assets/fonts/space-grotesk-LICENSE.txt',
  'assets/fonts/space-grotesk.woff2',
  'assets/images/burger.svg',
  'assets/images/gati.svg',
  'assets/images/halftone.png',
  'assets/images/mark.svg',
  'assets/images/mini-projects.svg',
  'assets/images/resume-preview.webp',
  'assets/images/wave.svg',
  'assets/resume/Aditya-Gaur-Resume.pdf',
  'css/styles.css',
  'index.html',
  'js/main.js',
  'js/assistant.js',
  'js/portrait-data.js',
  'js/portrait.js',
  'vendor/gsap.min.js',
  'vendor/motion.min.js'
];
const demos = {
  "card-gati": "https://gati-tawny-tau.vercel.app/",
  "card-biteloop": "https://bite-loop.vercel.app/",
  "card-javascript": "https://javascript-mini-projects-seven-alpha.vercel.app/"
};
const read = name => readFileSync(new URL(name, site), 'utf8');

// HTML parsers normalize line endings before CSP checks the inline bytes.
function hashes(html, tag) {
  const pattern = tag === 'script' ? /<script\b[^>]*>([\s\S]*?)<\/script>/gi : /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  return [...html.matchAll(pattern)].filter(m => m[1].trim()).map(([, body]) => {
    const digest = createHash('sha256').update(body.replace(/\r\n?/g, '\n')).digest('base64');
    return "'sha256-" + digest + "'";
  }).join(' ');
}

function policy(html, standalone) {
  const local = standalone ? 'data:' : "'self'";
  return [
    "default-src 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'none'",
    'script-src ' + (standalone ? '' : "'self' ") + hashes(html, 'script'),
    "script-src-attr 'none'",
    'style-src ' + (standalone ? hashes(html, 'style') : "'self'"), "style-src-attr 'none'",
    'img-src ' + local, 'font-src ' + local,
    'connect-src ' + (standalone ? 'blob:' : "'self'") +
    ' https://api.github.com/users/Adityagaur7078 https://api.github.com/users/Adityagaur7078/repos',
    'frame-src ' + Object.values(demos).map(url => new URL(url).origin).join(' ')
  ].join('; ');
}

// Vercel also sends frame-ancestors as an HTTP header. Browsers ignore
// that directive inside a meta element.
export function applyMeta(html, standalone = false) {
  const bare = html.replace(/^[ \t]*<meta\b(?=[^>]*\bhttp-equiv\s*=\s*["']Content-Security-Policy["'])[^>]*>[ \t]*\r?\n?/gim, '')
    .replace(/^[ \t]*<meta\b(?=[^>]*\bname\s*=\s*["']referrer["'])[^>]*>[ \t]*\r?\n?/gim, '');
  const charset = '<meta charset="utf-8">';
  assert(bare.includes(charset));
  return bare.replace(charset, () => charset + '\n  <meta http-equiv="Content-Security-Policy" content="' +
    policy(bare, standalone) + '">\n  <meta name="referrer" content="no-referrer">');
}

export function headers(html) {
  return {
    'Content-Security-Policy': policy(html, false) + "; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=(), clipboard-read=(), clipboard-write=(self)',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-DNS-Prefetch-Control': 'off',
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Permitted-Cross-Domain-Policies': 'none'
  };
}

function config(html) {
  return {
    $schema: 'https://openapi.vercel.sh/vercel.json',
    framework: null, installCommand: '', buildCommand: 'node tools/build.mjs',
    outputDirectory: 'public-build',
    headers: [{ source: '/(.*)', headers: Object.entries(headers(html)).map(([key, value]) => ({ key, value })) }]
  };
}

const configPath = new URL('vercel.json', root);
export function assertSecurity() {
  const html = read('index.html').replace(/\r\n?/g, '\n');
  const script = read('js/main.js');
  assert(html === applyMeta(html), 'Run npm run policy to refresh inline script hashes.');
  assert.deepEqual(JSON.parse(readFileSync(configPath, 'utf8')), config(html), 'Check vercel.json or run npm run policy.');
  assert(!/unsafe-inline|unsafe-eval|<base\b|<form\b|\son\w+\s*=/i.test(html), 'Unexpected inline permission, event handler, base or form.');
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
    assert(tag.includes('rel="noopener noreferrer"'), 'Protect new tabs');
  }
  assert.equal(html.match(/class="btn demo"/g)?.length, Object.keys(demos).length);
  for (const [id, url] of Object.entries(demos)) {
    const card = html.split('<article id="' + id + '">')[1]?.split('</article>')[0];
    assert(card?.includes('href="' + url + '" class="btn demo"') && new URL(url).protocol === 'https:', id);
    assert(script.includes("['" + id + "', '" + url + "']"), 'Check demo allowlist for ' + id);
  }
  assert(script.includes('link.origin === location.origin') && script.includes('link.href !== demos.get('));
  const sandbox = script.search(/frame\s*\.\s*setAttribute\s*\(\s*['"]sandbox['"]\s*,\s*['"]allow-scripts allow-forms allow-same-origin['"]\s*\)/);
  const frameSource = script.search(/frame\s*\.\s*src\s*=\s*link\s*\.\s*href\b/);
  assert(sandbox >= 0 && frameSource > sandbox, 'Set sandbox before assigning demo source.');
  assert(/frame\s*\.\s*referrerPolicy\s*=\s*['"]no-referrer['"]/.test(script), 'Missing iframe referrer protection.');
  assert(/redirect\s*:\s*['"]error['"]/.test(script) && /target\s*\.\s*opener\s*=\s*null\b/.test(script), 'Missing redirect or opener protection.');
  const assistant = read('js/assistant.js');
  assert(assistant.includes("const OWNER = 'Adityagaur7078'"), 'Check the public data source.');
  assert(!/\.innerHTML\s*=|eval\(|new Function\(/.test(assistant), 'Assistant must render plain text.');
  return html;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url && process.argv[2] === '--write') {
  const html = applyMeta(read('index.html').replace(/\r\n?/g, '\n'));
  writeFileSync(new URL('index.html', site), html);
  writeFileSync(configPath, JSON.stringify(config(html), null, 2) + '\n');
  assertSecurity();
  console.log('Updated the page policy and Vercel response headers.');
}
