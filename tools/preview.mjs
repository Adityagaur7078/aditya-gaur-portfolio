import { applyMeta, assertSecurity } from './security.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
assertSecurity();
const base = new URL('../', import.meta.url);
const site = existsSync(new URL('dist/index.html', base)) ? new URL('dist/', base) : base;
const read = p => readFileSync(new URL(p, site));
const css = read('css/styles.css').toString().replaceAll('../assets/', 'assets/');
const types = { woff2: 'font/woff2', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png' };
const dataURL = p => 'data:' + types[p.split('.').pop()] + ';base64,' + read(p).toString('base64');
const pdf = read('assets/resume/Aditya-Gaur-Resume.pdf').toString('base64');
const fonts = ['dm-sans', 'space-grotesk'].map(n => read('assets/fonts/' + n + '-LICENSE.txt').toString());
const scripts = [];
let html = read('index.html').toString()
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>/*\n' + fonts.join('\n') + '\n*/\n' + css + '</style>')
  .replace(/<script defer src="((?:js|vendor)\/[\w.-]+)(?:\?v=[\w.-]+)?"><\/script>/g, (_, p) => { scripts.push(read(p).toString()); return ''; })
  .replaceAll('href="assets/resume/Aditya-Gaur-Resume.pdf"', 'href="#resume" data-pdf');
const init = "const bytes=Uint8Array.from(atob('" + pdf + "'),c=>c.charCodeAt(0));\n" +
  "const pdfURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));\n" +
  "for(const link of document.querySelectorAll('[data-pdf]')) link.href=pdfURL;";
const script = [init, ...scripts].join('\n;\n');
assert.equal(scripts.length, 6);
new Script(script);
assert(!/<\/script/i.test(script));
html = html.replace('</body>', () => '<script>\n' + script + '\n</script>\n</body>')
  .replaceAll(/assets\/(?:images|fonts)\/[\w.-]+\.(?:svg|webp|png|woff2)/g, p => dataURL(p));
assert(!html.includes('assets/') && !html.includes('src="js/') && !html.includes('src="vendor/'));
html = applyMeta(html, true);
writeFileSync(process.argv[2] || 'Aditya-Gaur-Preview.html', html);
console.log('Standalone preview generated.');
