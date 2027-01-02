'use strict';

// Draw a staggered halftone screen. Dot spacing is measured in CSS pixels,
// so a high-density display improves the circles without erasing the pattern.
function paintPortrait(context, width, height, map, animate = false, cssWidth = width) {
  const { w, h } = map;
  const data = atob(map.d);
  const image = context.createImageData(width, height);
  const rgba = image.data;
  // The same positive print in both themes. Charcoal builds up in shadows
  // and little white points fill the gaps in bright areas.
  const columns = Math.round(Math.min(184, Math.max(126, cssWidth / 2.69)));
  const pitch = width / columns;
  const step = pitch * Math.sqrt(.75);
  const groups = animate ? Array.from({ length: 72 }, () => []) : null;
  const sample = (x, y) => data.charCodeAt(Math.min(h - 1, Math.max(0, Math.round(y))) * w +
    Math.min(w - 1, Math.max(0, Math.round(x))));
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  let seed = 735;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  function stamp(x, y, r, alpha, ink) {
    const left = Math.max(0, Math.floor(x - r - .5)), right = Math.min(width - 1, Math.ceil(x + r + .5));
    const top = Math.max(0, Math.floor(y - r - .5)), bottom = Math.min(height - 1, Math.ceil(y + r + .5));
    for (let yy = top; yy <= bottom; yy++) {
      for (let xx = left; xx <= right; xx++) {
        const dx = xx + .5 - x, dy = yy + .5 - y;
        const coverage = clamp(r + .5 - Math.hypot(dx, dy));
        const opacity = Math.round(255 * alpha * coverage);
        if (!opacity) continue;
        const k = (yy * width + xx) * 4;
        // Resolve ties consistently, regardless of arrival order.
        if (rgba[k + 3] > opacity || (rgba[k + 3] === opacity && rgba[k] >= ink)) continue;
        rgba[k] = ink; rgba[k + 1] = ink; rgba[k + 2] = ink; rgba[k + 3] = opacity;
      }
    }
  }
  function point(x, y, radius, opacity, ink, phase) {
    if ((x - width / 2) ** 2 + (y - height / 2) ** 2 > (width / 2) ** 2) return;
    if (!animate) stamp(x, y, radius, opacity, ink);
    else groups[Math.min(groups.length - 1, Math.floor(phase * groups.length))]
      .push(x, y, radius, opacity, ink);
  }
  const scale = 1.09, headroom = .069;
  for (let y = pitch * .5, row = 0; y < height; y += step, row++) {
    for (let x = pitch * (row % 2 ? 1 : .5); x < width; x += pitch) {
      const u = x / width, v = y / height;
      const sx = ((u - .5) / scale + .517) * (w - 1), sy = (v - headroom) / scale * (w - 1);
      if (sy < 0) continue;
      const value = sample(sx, sy);
      if (value < 10) continue;
      const delta = w / columns * .44;
      const adjacent = [sample(sx - delta, sy), sample(sx + delta, sy), sample(sx, sy - delta), sample(sx, sy + delta)];
      let sum = 0, count = 0;
      for (const n of adjacent) if (n > 8) { sum += n; count++ }
      const average = (value * 2 + sum) / (2 + count);
      const tone = clamp((average + .38 * (value - average) - 21) / 210);
      const density = 1 - tone ** 1.245;
      const jitter = .18;
      const px = x + (random() - .5) * pitch * jitter, py = y + (random() - .5) * pitch * jitter;
      const phase = clamp(.55 * v + .12 * u + .33 * random());
      const size = .12 + .442 * density ** .82;
      const graphite = Math.round(7 + 36 * smooth((tone - .035) / .37));
      const white = smooth((tone - .40) / .55);
      point(px, py, pitch * size, (.70 + .3 * density) * (count < 3 ? .8 : 1), graphite, phase);
      if (white > .01) point(px + pitch * .5, py + step / 3, pitch * (.12 + .29 * white), white * .70, 255, phase);
    }
  }
  if (!animate) { context.putImageData(image, 0, 0); return; }
  let next = 0;
  function advance(progress) {
    const stop = Math.min(groups.length, Math.round(progress * groups.length));
    if (stop <= next) return;
    while (next < stop) {
      const batch = groups[next++];
      for (let i = 0; i < batch.length; i += 5) stamp(batch[i], batch[i + 1], batch[i + 2], batch[i + 3], batch[i + 4]);
    }
    context.putImageData(image, 0, 0);
  }
  // Each travelling point lands on an actual printed dot in its time group.
  advance.destinations = [];
  groups.forEach((batch, i) => {
    const stride = 5 * Math.max(1, Math.ceil(batch.length / 80));
    for (let k = 0; k < batch.length; k += stride) {
      advance.destinations.push({
        x: batch[k] / width, y: batch[k + 1] / height, r: batch[k + 2] / width,
        phase: (i + .5) / groups.length
      });
    }
  });
  return advance;
}

function installPortrait(animate) {
  const canvas = document.querySelector('.portrait canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const box = canvas.parentElement, map = window.PORTRAIT_DOTS;
  let lastWidth, lastDpr, timer, arrival, nearby = true;
  function draw(first = false) {
    if (!nearby) return;
    const rect = box.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(rect.width * dpr);
    if (!width || (width === lastWidth && dpr === lastDpr)) return;
    lastWidth = width; lastDpr = dpr;
    canvas.width = Math.min(width, 1800);
    canvas.height = canvas.width;
    canvas.style.width = width / dpr + 'px';
    canvas.style.height = width / dpr + 'px';
    const y = rect.top + window.scrollY;
    canvas.style.top = Math.round(y * dpr) / dpr - y + 'px';
    canvas.style.left = Math.round(rect.left * dpr) / dpr - rect.left + 'px';
    arrival = paintPortrait(ctx, canvas.width, canvas.height, map, first && animate, rect.width);
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => draw(), 95);
  }
  draw(true);
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) draw();
    }, { rootMargin: '480px 0px' });
    visibility.observe(box);
  }
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(box);
  window.addEventListener('resize', schedule);
  return {
    canvas, destinations: arrival?.destinations,
    deposit(t) {
      if (arrival) {
        box.style.setProperty('--paper-in', Math.min(1, t * 2.65));
        arrival(t);
        if (t >= 1) arrival = null;
      }
    }
  };
}

// Two angled brackets and a slash on a common dot grid.
function codeDots() {
  const points = [];
  for (const side of [-1, 1]) {
    for (let y = -6; y <= 6; y++) for (let k = 0; k < 3; k++) {
      points.push({ x: side * (15 - Math.abs(y) - k), y, accent: false });
    }
  }
  for (let y = -9; y <= 9; y++) for (let k = -1; k <= 1; k++) {
    points.push({ x: -y / 3 + k, y, accent: true });
  }
  return points;
}

function codeToPortrait(overlay, portrait) {
  const ctx = overlay.getContext('2d');
  const bounds = portrait.canvas.getBoundingClientRect();
  if (!ctx || !portrait.destinations?.length || bounds.top + bounds.height * .27 > innerHeight) return null;
  const ratio = Math.min(2, devicePixelRatio || 1);
  const width = overlay.clientWidth, height = overlay.clientHeight;
  overlay.width = Math.round(width * ratio);
  overlay.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  const size = Math.min(7.4, Math.max(4.8, width * .011));
  const cx = width / 2, cy = height * (width <= 760 ? .365 : .47);
  const palette = getComputedStyle(document.documentElement);
  const accent = palette.getPropertyValue('--accent').trim(), ink = palette.getPropertyValue('--text').trim();
  const clamp = n => Math.min(1, Math.max(0, n));
  const smooth = t => t * t * (3 - 2 * t);
  const mark = codeDots().map((pt, i) => ({
    ...pt, x: cx + pt.x * size, y: cy + pt.y * size,
    bit: (i * 7 + Math.round(pt.y)) & 1, start: (pt.x + 15) * .005 + Math.random() * .08
  }));
  const drops = portrait.destinations.map((end, i) => {
    const source = mark[(i * 73) % mark.length];
    const x = bounds.left + end.x * bounds.width, y = bounds.top + end.y * bounds.height;
    const land = .97 + end.phase * .79;
    const begin = .53 + end.phase * .46 + Math.random() * .1;
    return {
      source, x, y, land, begin, r: Math.max(.58, end.r * bounds.width),
      arcX: (Math.random() - .5) * Math.min(185, width * .32),
      arcY: (Math.random() - .5) * Math.min(182, height * .27) - height * .075
    };
  });
  function dot(x, y, r) {
    if (r < .06) return;
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  function digit(x, y, r, bit) {
    if (r < .18) return;
    ctx.font = '600 ' + (r * 2.45) + 'px ui-monospace, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(bit), x, y);
  }
  return function frame(time) {
    ctx.clearRect(0, 0, width, height);
    const departure = smooth(clamp((time - .55) / .46));
    for (const highlight of [false, true]) {
      ctx.fillStyle = highlight ? accent : ink;
      ctx.beginPath();
      if (departure < 1) for (const pt of mark) {
        if (pt.accent !== highlight) continue;
        const assemble = smooth(clamp((time - pt.start) / .2));
        const spread = 1 + (1 - assemble) * .42;
        digit(cx + (pt.x - cx) * spread, cy + (pt.y - cy) * spread, size * .45 * assemble * (1 - departure), pt.bit);
      }
      if (time > .53) for (const p of drops) {
        if (p.source.accent !== highlight || time <= p.begin || time >= p.land) continue;
        const t = smooth((time - p.begin) / (p.land - p.begin));
        const arc = 4 * t * (1 - t);
        const x = p.source.x + (p.x - p.source.x) * t + arc * p.arcX;
        const y = p.source.y + (p.y - p.source.y) * t + arc * p.arcY;
        const r = (.85 + (p.r - .85) * t) * Math.min(1, t * 18);
        if (t < .40) digit(x, y, size * .30 * (1 - t), p.source.bit);
        else dot(x, y, r);
      }
      ctx.fill();
    }
    portrait.deposit(clamp((time - .97) / .79));
  };
}
