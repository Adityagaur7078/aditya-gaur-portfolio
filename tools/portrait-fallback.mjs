import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { crc32, deflateSync } from 'node:zlib';
const base = new URL('../', import.meta.url);
const site = existsSync(new URL('dist/index.html', base)) ? new URL('dist/', base) : base;
const scope = { window: {}, atob };
for (const js of ['portrait-data', 'portrait']) {
  runInNewContext(readFileSync(new URL('js/' + js + '.js', site), 'utf8'), scope);
}
function be(value) { const b = Buffer.alloc(4); b.writeUInt32BE(value); return b }
function chunk(name, buf) {
  const block = Buffer.concat([Buffer.from(name), buf]);
  return Buffer.concat([be(buf.length), block, be(crc32(block))]);
}
const w = 818, h = w;
let data;
scope.paintPortrait({
  createImageData: (width, height) => ({ data: new Uint8ClampedArray(width * height * 4) }),
  putImageData: buffer => data = buffer.data
}, w, h, scope.window.PORTRAIT_DOTS);
// Grayscale with a separate alpha channel keeps the same print on both papers.
const img = Buffer.alloc(h * (w * 2 + 1));
for (let i = 0; i < w * h; i++) {
  const k = 2 * i + Math.floor(i / w) + 1;
  img[k] = data[i * 4];
  img[k + 1] = data[i * 4 + 3];
}
const header = Buffer.concat([be(w), be(h), Buffer.from([8, 4, 0, 0, 0])]);
const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
chunk('IDAT', deflateSync(img, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
writeFileSync(new URL('assets/images/halftone.png', site), png);
