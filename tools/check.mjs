import { assertSecurity } from './security.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';
assertSecurity();
const base = new URL('../', import.meta.url);
const site = existsSync(new URL('dist/index.html', base)) ? new URL('dist/', base) : base;
const read = p => readFileSync(new URL(p, site), 'utf8');
const html = read('index.html');
const css = read('css/styles.css');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate ID');
for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (ref.startsWith('#')) assert(ids.includes(ref.slice(1)), ref);
  else if (!ref.includes(':')) assert(statSync(new URL(ref, site)).size, ref);
}
for (const [, asset] of css.matchAll(/url\(([^)]+)\)/g)) {
  assert(statSync(new URL(asset, new URL('css/', site))).size, asset);
}
for (const [, id] of html.matchAll(/(?:aria-controls|for)="([^"]+)"/g)) assert(ids.includes(id), id);
for (const name of ['gati', 'biteloop', 'javascript']) {
  assert.equal(html.split('name="' + name + '-view"').length - 1, 2);
  assert(ids.includes(name + '-summary') && ids.includes(name + '-engineering'));
}
assert(css.includes('grid-area: 2 / 1 / 3 / -1'));
assert(!html.includes('<iframe'), 'Wait for a click to create project demos');
assert(!html.includes('cutout') && !html.includes('aditya-gaur-fallback'));
assert(read('assets/resume/Aditya-Gaur-Resume.pdf').startsWith('%PDF-'));
for (const f of ['main', 'portrait', 'portrait-data']) new Script(read('js/' + f + '.js'));
for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(code);
const app = read('js/main.js');
assert(!app.includes('pointerenter'));
for (const f of ['gsap', 'motion']) new Script(read('vendor/' + f + '.min.js'));
assert(html.indexOf('vendor/motion.min.js') < html.indexOf('js/main.js'));
assert.equal((html.match(/class="code-mark"/g) || []).length, 1);
assert.equal((html.match(/class="socials"/g) || []).length, 2);
assert(!css.includes('.talk.flowing') && css.includes('.socials a::before'));
assert(!app.includes('ScrollTrigger') && app.includes('paperTransition'));
assert(app.includes('const {scroll}=Motion') && !app.includes('inView('));
assert.equal(html.split('class="source-glyph"').length - 1, 3);
assert(html.includes('data-theme="dark"') && css.includes('[data-theme="light"]'));
assert(!css.includes('type-work') && !html.includes('class="typed"'));
assert(html.includes('role="switch"') && html.includes('aria-label="Light mode"'));
assert(css.includes('.theme-thumb { transform: translateX(100%) }'));
assert(!/pointer-ring|pointerDetails|tile-mask/.test(app + html + css));
assert(!/repeat\('\.(?:gati|biteloop|javascript)'|inView\('\.cover'|info\.y\.velocity/.test(app));
assert(!/\.(?:cover|javascript|gati):hover/.test(css));
assert(css.includes('.biteloop:hover img') && css.includes('pointer:fine'));
assert(html.includes('class="overture"') && app.includes('codeToPortrait('));
assert(app.includes('track(hills') && app.includes('track(paper') && app.includes('track(trip') && !app.includes('track(tile'));
const scrollMath = {};
runInNewContext(app.slice(app.indexOf('function scrollRange'), app.indexOf('function reveals')), scrollMath);
for (const viewport of [340, 640, 730, 844, 1080]) for (const height of [30, 64, 152, 244, 360, 485]) {
  const top = 2300, bar = 68;
  const { start, end } = scrollMath.scrollRange(top, height, viewport, bar, 5000);
  const at = y => scrollMath.phase(y, start, end);
  assert.equal(at(top - viewport + 8), 0, 'Wait while just a sliver is on screen');
  assert.equal(at(end + 10), 1);
  assert(Math.abs(at((start + end) / 2) - .5) < 1e-6);
  const positions = Array.from({ length: 21 }, (_, i) => start + i * (end - start) / 20);
  const values = positions.map(at);
  assert(values.every((v, i) => !i || values[i - 1] <= v));
  assert.deepEqual(positions.reverse().map(at).reverse(), values);
}
const toggle = {};
runInNewContext(app.slice(app.indexOf('function themes'), app.indexOf('function reveals')), toggle);
const root = { dataset: { theme: 'dark' }, classList: { add() { }, remove() { } } };
const attrs = {};
const control = { setAttribute(key, val) { attrs[key] = val }, addEventListener(_, cb) { this.click = cb } };
const store = {};
Object.assign(toggle, {
  document: { documentElement: root }, $: selector => selector === '.theme' ? control : {},
  window: { dispatchEvent() { } }, Event: class { }, reduceMotion: { matches: true },
  localStorage: { setItem(k, v) { store[k] = v } }, clearTimeout
});
toggle.themes();
assert.equal(attrs['aria-checked'], 'false');
for (const next of ['light', 'dark', 'light', 'dark']) {
  control.click();
  assert.equal(root.dataset.theme, next);
  assert.equal(attrs['aria-checked'], String(next === 'light'));
  assert.equal(store['aditya-theme'], next);
}
assert(app.includes("show('ready','PDF ready')") && app.includes("open.setAttribute('aria-busy'"));
assert(app.includes('function toolHighlights()') && css.includes('animation: skill-light'));
const glide = {};
runInNewContext(app.slice(app.indexOf('function glideStep'), app.indexOf('function wheelGlide')), glide);
for (const hz of [30, 60, 90, 120, 144]) for (const target of [110, 410]) {
  let position = 200, speed = 0;
  for (let i = 0; i < hz; i++) {
    const next = glide.glideStep(position, speed, target, 1 / hz);
    assert((next.position - position) * Math.sign(target - 200) >= 0);
    assert((target - next.position) * Math.sign(target - 200) >= 0);
    position = next.position; speed = next.speed;
  }
  assert(Math.abs(position - target) < .001);
}
const route = html.match(/class="trip-path" d="([^"]+)"/)[1];
assert(read('assets/images/gati.svg').includes(route));
assert(html.includes('class="cab"') && html.includes('rotate(10 550 254)'));
const scope = {};
runInNewContext(app.slice(app.indexOf('function pillBounds'), app.indexOf('function navigation')), scope);
const stops = [76, 72, 81, 69, 90].map((width, i) => ({ center: i * 86 + width / 2, width }));
for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
  if (i === j) continue;
  const start = stops[i], end = stops[j];
  const calc = t => scope.pillBounds(start, end, t, Math.abs(i - j));
  let last = start.center;
  for (let k = 0; k <= 100; k++) {
    const t = k / 100;
    const { left, width } = calc(t);
    const center = left + width / 2;
    assert(Math.abs(start.center + (end.center - start.center) * t - center) < 1e-6);
    assert((center - last) * Math.sign(j - i) >= 0);
    last = center;
    if (t === 0 || t === 1) assert.equal(width, t ? end.width : start.width);
    else assert(width > start.width + (end.width - start.width) * t);
  }
}
const input = { window: {}, atob };
for (const name of ['portrait-data', 'portrait']) runInNewContext(read('js/' + name + '.js'), input);
for (const dpr of [1, 2]) for (const display of [268, 340, 477]) {
  const width = display * dpr;
  const ctx = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData(img) { this.data = img.data; }, fillRect() { }
  };
  const h = width;
  const advance = input.paintPortrait(ctx, width, h, input.window.PORTRAIT_DOTS, true, display);
  assert(advance.destinations.length > 100);
  for (const { x, y, phase } of advance.destinations) assert(Math.hypot(x - .5, y - .5) <= .500001 && phase >= 0 && phase <= 1);
  advance(.5);
  const count = () => ctx.data.reduce((n, b, i) => n + (i % 4 === 3 && b > 0 ? 1 : 0), 0);
  const halfway = count();
  advance(1);
  const final = ctx.data;
  assert(halfway > 0 && halfway < count());
  let whites = 0, shadow = 0;
  for (let k = 0; k < final.length; k += 4) {
    if (!final[k + 3]) continue;
    const x = k / 4 % width, y = Math.floor(k / 4 / width);
    assert(y > h * .055, 'Hair must have headroom');
    assert(Math.hypot(x - width / 2, y - h / 2) <= width / 2 + width * .007 + 2);
    if (final[k] === 255) whites++;
    if (final[k] < 40) shadow++;
  }
  assert(whites > 100 && shadow > 100, 'Preserve highlights and charcoal shadows');
  input.paintPortrait(ctx, width, h, input.window.PORTRAIT_DOTS, false, display);
  assert(Buffer.from(ctx.data).equals(Buffer.from(final)), 'Landing must match a still render');
}
assert(css.includes('clip-path: circle(50%)') && css.includes('.portrait::before'));
assert(!css.includes('.visual::before'));
const mark = input.codeDots();
assert(mark.length > 100 && mark.some(pt => pt.accent));
assert(mark.some(pt => pt.x < -8) && mark.some(pt => pt.x > 8));
const bins = [];
const ctx = { scale() { }, clearRect() { }, beginPath() { }, moveTo() { }, arc(x, y, r) { assert(Number.isFinite(x + y + r) && r > 0); }, fill() { } };
const overlay = { clientWidth: 1280, clientHeight: 800, getContext: () => ctx };
const portrait = {
  canvas: { getBoundingClientRect: () => ({ left: 650, top: 100, width: 500, height: 521 }) },
  destinations: [{ x: .45, y: .3, r: .003, phase: .4 }], deposit: n => bins.push(n)
};
Object.assign(input, { innerHeight: 800, devicePixelRatio: 2, document: { documentElement: {} }, getComputedStyle: () => ({ getPropertyValue: () => '#fff' }) });
const paint = input.codeToPortrait(overlay, portrait);
[0, .4, .75, 1.25, 1.76].forEach(paint);
assert.equal(bins[0], 0);
assert.equal(bins.at(-1), 1);
assert(bins[3] > .2 && bins[3] < .8);
console.log('Assets, markup, scripts, project controls, 30 scroll ranges, 20 pill routes, portrait clearance, wheel interpolation, route matching and 6 dot renders at two densities passed.');
