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
for (const f of ['main', 'portrait', 'portrait-data', 'assistant']) new Script(read('js/' + f + '.js'));
for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(code);
const app = read('js/main.js');
assert(!app.includes('pointerenter'));
for (const f of ['gsap', 'motion']) new Script(read('vendor/' + f + '.min.js'));
assert(html.indexOf('vendor/motion.min.js') < html.indexOf('js/main.js'));
assert.equal((html.match(/class="code-mark"/g) || []).length, 1);
assert.equal((html.match(/class="socials"/g) || []).length, 2);
assert(!css.includes('.talk.flowing') && css.includes('.socials a::before'));
assert(!app.includes('ScrollTrigger') && app.includes('paperTransition'));
assert(/const\s*\{\s*scroll\s*\}\s*=\s*Motion\b/.test(app) && !app.includes('inView('));
assert.equal(html.split('class="source-glyph"').length - 1, 3);
assert(html.includes('data-theme="dark"') && css.includes('[data-theme="light"]'));
assert(!css.includes('type-work') && !html.includes('class="typed"'));
assert(html.includes('role="switch"') && html.includes('aria-label="Light mode"'));
assert(/\.theme-thumb\s*\{\s*transform:\s*translateX\(100%\)\s*;?\s*\}/.test(css));
assert(!/pointer-ring|pointerDetails|tile-mask/.test(app + html + css));
assert(!/repeat\('\.(?:gati|biteloop|javascript)'|inView\('\.cover'|info\.y\.velocity/.test(app));
assert(!/\.(?:cover|javascript|gati):hover/.test(css));
assert(css.includes('.biteloop:hover .burger-hover') && css.includes('pointer:fine'));
assert(html.includes('data-ingredient="bun"') && html.includes('class="js-art"'));
assert(app.includes('track(burger') && app.includes('track(mini') && /show\(\s*'ready'\s*,\s*'PDF ready'\s*\)/.test(app));
assert(html.includes('id="assistant-panel"') && !html.includes('data-portrait="binary"'));
assert(!html.includes('assistant-language') && !html.includes('assistant-toolbar'));
assert(html.includes('class="contact-compose"') && html.includes('<svg class="burger-art"') && !html.includes('burger-photo.png') && html.includes('class="theme-symbol moon-symbol"'));
assert(html.includes('class="overture"') && app.includes('codeToPortrait('));
assert(/html\.entering\s*,\s*html\.entering body\s*\{\s*overflow:\s*hidden/.test(css) && app.includes('holdInput'));
assert(!app.includes("['pointerdown','wheel','keydown','touchstart','resize','scroll']"));
assert(html.includes('id="i-bot"') && html.includes('class="contact-reveal"'));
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
assert(/show\(\s*'ready'\s*,\s*'PDF ready'\s*\)/.test(app) && /open\.setAttribute\(\s*'aria-busy'/.test(app));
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
assert(!read('js/portrait.js').includes('mode==="binary"'));
assert(read('js/portrait.js').includes('fillText(String(bit)'));
assert(!app.includes("for(const row of all('.tags'))"));
const assistantModule = { exports: {} };
runInNewContext(read('js/assistant.js'), { module: assistantModule });
const bot = assistantModule.exports;
assert.equal(bot.detect('आदित्य कौन हैं?'), 'hi');
assert.equal(bot.detect('¿Quién es Aditya?'), 'es');
assert.equal(bot.detect('Qui est Aditya ?'), 'fr');
assert.equal(bot.detect('Wer ist Aditya?'), 'de');
assert.equal(bot.detect('Who is Aditya?'), 'en');
const fixture = { name: 'Node-JS-Learning', owner: { login: 'Adityagaur7078' }, private: false, language: 'JavaScript', stargazers_count: 3, fork: false, description: 'not passed to assistant', email: 'private@example.com' };
assert.equal(bot.acceptedRepo({ ...fixture, private: true }), null);
assert.equal(bot.acceptedRepo({ ...fixture, owner: { login: 'another-owner' } }), null);
assert.equal(bot.acceptedRepo({ ...fixture, name: 'secret-token' }), null);
assert(!('description' in bot.acceptedRepo(fixture)));
const fakeFetch = async url => url === bot.API ? { login: 'Adityagaur7078', followers: 12, public_repos: 24, email: 'private@example.com' } : [fixture];
assert((await bot.reply('GitHub followers', 'en', null, fakeFetch)).text.includes('12 followers'));
assert((await bot.reply('Tell me about GATI', 'en', null, fakeFetch)).text.includes('ride-booking'));
assert((await bot.reply('Node-JS-Learning', 'en', null, fakeFetch)).text.includes('Node.js and Express'));
assert((await bot.reply('आदित्य कौन हैं?', 'hi', null, fakeFetch)).text.includes('मैसूर'));
assert.equal((await bot.reply('password', 'en', null, () => { throw Error('Should not fetch'); })).text, bot.copy.en.private);
assert.equal((await bot.reply('What is his age?', 'en', null, fakeFetch)).text, bot.copy.en.private);
assert.equal((await bot.reply('What programming languages does he know?', 'en', null, fakeFetch)).text, bot.copy.en.skills);
assert.equal((await bot.reply('How can I message him?', 'en', null, fakeFetch)).text, bot.copy.en.hire);
assert.equal((await bot.reply('What is his email address?', 'en', null, fakeFetch)).text, bot.copy.en.hire);
assert.equal((await bot.reply('LinkedIn followers', 'en', null, () => { throw Error('Should not fetch'); })).text, bot.copy.en.social);
assert.equal((await bot.reply('GitHub followers', 'en', null, async () => { throw Error('Offline'); })).text, bot.copy.en.unavailable);
const mark = input.codeDots();
assert(mark.length > 100 && mark.some(pt => pt.accent));
assert(mark.some(pt => pt.x < -8) && mark.some(pt => pt.x > 8));
const bins = [];
const glyphs = [];
const ctx = { scale() { }, clearRect() { }, beginPath() { }, moveTo() { }, fillText(t) { glyphs.push(t); }, arc(x, y, r) { assert(Number.isFinite(x + y + r) && r > 0); }, fill() { } };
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
assert(glyphs.includes('0') && glyphs.includes('1'));
await import('../server/assistant-check.mjs');
console.log('Assets, markup, scripts, 30 scroll ranges, 20 pill routes, dot portrait, binary loader, fixed tags, multilingual lookup and Gemini backend contract tests passed.');
