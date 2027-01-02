'use strict';

const $ = (selector, scope = document) => scope.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function plainClick(event) {
  return !event.defaultPrevented && !event.button && !event.ctrlKey && !event.metaKey &&
    !event.altKey && !event.shiftKey;
}

const motionOK = () => Boolean(window.gsap) && !reduceMotion.matches;
// Let short UI transitions catch up to real time after a suspended tab.
window.gsap?.ticker.lagSmoothing(0);

// Exact solution of a critically damped spring. A single animation follows
// successive wheel ticks with continuous velocity, independent of refresh rate.
function glideStep(position, speed, goal, dt) {
  const omega = 16, gap = position - goal;
  const damping = Math.exp(-omega * dt);
  const drift = (speed + omega * gap) * dt;
  return {
    position: goal + (gap + drift) * damping,
    speed: (speed - omega * drift) * damping
  };
}

// Only interpolate large, discrete wheel steps. Small precision trackpad
// gestures, touch, keyboard, zoom and the dialog's own scrolling stay native.
function wheelGlide(getLimit, onWheel) {
  let frame = 0, goal = 0, position = 0, speed = 0, previous = 0, precisionUntil = 0;
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
  };
  function move(now) {
    frame = 0;
    if (document.documentElement.classList.contains('entering') || reduceMotion.matches || $('dialog[open]') ||
      Math.abs(scrollY - position) > 2) { stop(); return; }
    const dt = Math.min(.075, Math.max(.001, (now - previous) / 1000));
    previous = now;
    ({ position, speed } = glideStep(position, speed, goal, dt));
    if (Math.abs(position - goal) < .45 && Math.abs(speed) < 12) {
      window.scrollTo(0, goal);
      stop();
      return;
    }
    window.scrollTo(0, position);
    frame = requestAnimationFrame(move);
  }
  function wheel(e) {
    if (document.documentElement.classList.contains('entering')) { stop(); if (e.cancelable) e.preventDefault(); return; }
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY ||
      e.target.closest?.('dialog,#nav,input,textarea,select,[contenteditable]')) { stop(); return; }
    onWheel();
    const now = performance.now();
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    if (!e.deltaMode && Math.abs(delta) < 50) precisionUntil = now + 210;
    if (!e.cancelable || reduceMotion.matches || now < precisionUntil) { stop(); return; }
    const limit = getLimit();
    if (!frame || Math.abs(scrollY - position) > 2) {
      stop();
      goal = position = scrollY;
      previous = now - 8;
    }
    const room = innerHeight * .76;
    const next = Math.max(0, Math.min(limit, Math.min(position + room, Math.max(position - room, goal + delta * .94))));
    if (!frame && Math.abs(next - position) < .5) return;
    e.preventDefault();
    goal = next;
    if (!frame) frame = requestAnimationFrame(move);
  }
  addEventListener('wheel', wheel, { passive: false });
  for (const event of ['touchstart', 'pointerdown', 'keydown', 'resize', 'blur', 'pagehide']) {
    addEventListener(event, stop, { passive: true });
  }
  reduceMotion.addEventListener('change', stop);
  return stop;
}

// Interpolate the pill edges continuously. The pulse peaks between tabs
// and eases off over each label, while the centre keeps moving forward.
function pillBounds(start, end, t, hops) {
  const distance = end.center - start.center;
  const reach = Math.min(Math.abs(distance) * .38, 45);
  const rhythm = .97 + .03 * Math.sin(Math.PI * hops * t) ** 2;
  const stretch = reach * rhythm * Math.sin(Math.PI * t) ** 2;
  const width = start.width + (end.width - start.width) * t + stretch;
  return { left: start.center + distance * t - width / 2, width };
}

function navigation() {
  const header = $('.header'), nav = $('#nav'), marker = $('.indicator');
  const links = all('#nav a'), talk = $('.talk'), menu = $('.menu');
  const sections = all('main > section');
  const mobile = matchMedia('(max-width:760px)');
  let active, pill, scrollTween, target, raf = 0, tops = [], limit = 0;
  let pending;
  const write = (left, width) => {
    // Move an isolated rounded rectangle. Changing its width preserves real
    // corner radii instead of stretching the corners with scaleX.
    marker.style.width = width + 'px';
    marker.style.transform = 'translate3d(' + left + 'px,0,0)';
  };
  function mark(link, mode) {
    if (mobile.matches || link === talk || !link) {
      pill?.kill();
      marker.style.opacity = '0';
      return;
    }
    const origin = nav.getBoundingClientRect().left + nav.clientLeft;
    const bounds = el => {
      const r = el.getBoundingClientRect();
      return { center: r.left - origin + r.width / 2, width: r.width };
    };
    const start = bounds(marker), end = bounds(link);
    const hops = 1 + links.map(bounds).filter(s =>
      s.center > Math.min(start.center, end.center) + 2 &&
      s.center < Math.max(start.center, end.center) - 2).length;
    marker.style.opacity = '1';
    pill?.kill();
    if (!motionOK() || !start.width || mode === 'snap') {
      write(end.center - end.width / 2, end.width);
      return;
    }
    const state = { t: 0 };
    pill = gsap.to(state, {
      t: 1, duration: mode === 'click' ? .61 + .063 * hops : .53, ease: 'sine.inOut',
      onUpdate() {
        const rect = pillBounds(start, end, state.t, hops);
        write(rect.left, rect.width);
      }
    });
  }
  function select(link, mode) {
    if (active === link && mode !== 'snap') return;
    active?.removeAttribute('aria-current');
    active = link;
    active.setAttribute('aria-current', 'location');
    mark(active, mode);
  }
  function track() {
    raf = 0;
    header.classList.toggle('scrolled', scrollY > 12);
    if (target) return;
    const atEnd = scrollY >= limit - 2;
    const index = atEnd ? sections.length - 1 : tops.reduce((n, y, i) =>
      scrollY + innerHeight * .34 >= y ? i : n, 0);
    select(links[index] || talk, 'scroll');
  }
  function measure() {
    tops = sections.map(s => s.getBoundingClientRect().top + scrollY);
    limit = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    track();
    if (!pill?.isActive()) mark(active, 'snap');
  }
  function setMenu(open) {
    header.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.inert = mobile.matches && !open;
    if (open) mark(active, 'snap');
  }
  menu.addEventListener('click', e => {
    const open = !header.classList.contains('expanded');
    setMenu(open);
    if (open && e.detail === 0) links[0].focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', e => {
    if (!header.contains(e.target)) setMenu(false);
  });
  header.addEventListener('focusout', e => { if (!header.contains(e.relatedTarget)) setMenu(false) });
  mobile.addEventListener('change', () => { setMenu(false); measure(); });
  setMenu(false);
  function interrupt() {
    if (pending) { clearTimeout(pending); pending = null; }
    if (!target) return;
    scrollTween?.kill();
    target = null;
    track();
  }
  const stopGlide = wheelGlide(() => limit, interrupt);
  function visit(section) {
    stopGlide();
    const index = sections.indexOf(section);
    const chosen = links[index] || talk;
    measure();
    target = chosen;
    select(chosen, 'click');
    const y = Math.max(0, Math.min(limit, tops[index] - header.offsetHeight));
    const scroll = { y: scrollY };
    const finish = () => { target = null; track(); };
    if (mobile.matches && header.classList.contains('expanded')) {
      if (nav.contains(document.activeElement)) menu.focus({ preventScroll: true });
      setMenu(false);
    }
    if (!motionOK() || Math.abs(y - scrollY) < 1) {
      window.scrollTo(0, y);
      finish();
      return;
    }
    scrollTween = gsap.to(scroll, {
      y, duration: .82 + Math.min(.52, Math.abs(scrollY - y) / 6500), ease: 'sine.inOut',
      onUpdate: () => window.scrollTo(0, scroll.y), onComplete: finish
    });
  }
  const jumpLinks = [...links, talk, ...all('.intro .actions a,.brand,.scroll-hint,footer a')];
  for (const link of jumpLinks) {
    link.addEventListener('click', event => {
      if (!plainClick(event)) return;
      const section = sections.find(s => '#' + s.id === link.hash);
      if (!section) return;
      event.preventDefault();
      interrupt();
      if (link === talk && motionOK()) {
        link.classList.add('speaking');
        if (window.Motion) Motion.animate(link.querySelector('.speech'), {
          transform: ['rotate(-10deg) scale(1.09)', 'rotate(8deg) scale(.90)', 'rotate(0deg) scale(1)']
        }, { duration: .44, ease: 'easeInOut' }).then(() => link.querySelector('.speech').style.removeProperty('transform'));
        setTimeout(() => link.classList.remove('speaking'), 670);
        pending = setTimeout(() => visit(section), 135);
      } else {
        if (motionOK() && link.matches('.explore')) {
          link.classList.add('launching');
          setTimeout(() => link.classList.remove('launching'), 680);
        } else if (motionOK() && link.matches('.resume-link')) {
          const icon = $('.icon', link);
          gsap.fromTo(icon, { y: 0, opacity: 1 }, {
            y: -24, opacity: 0, duration: .19, ease: 'power2.in',
            onComplete: () => gsap.fromTo(icon, { y: 22 }, { y: 0, opacity: 1, duration: .28, clearProps: 'transform,opacity' })
          });
        }
        visit(section);
      }
    });
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('expanded')) { setMenu(false); menu.focus(); }
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Escape', ' '].includes(e.key)) interrupt();
  });
  addEventListener('pointerdown', interrupt, { passive: true });
  reduceMotion.addEventListener('change', interrupt);
  addEventListener('touchmove', interrupt, { passive: true });
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(track); }, { passive: true });
  addEventListener('resize', measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe($('main'));
    observer.observe(nav);
  }
  document.fonts?.ready.then(measure);
  measure();
}

function opening() {
  const root = document.documentElement;
  const play = motionOK() && root.classList.contains('entering');
  const overlay = $('.overture');
  const portrait = typeof installPortrait === 'function' && window.PORTRAIT_DOTS
    ? installPortrait(play) : null;
  if (!portrait) {
    const fallback = $('.portrait noscript').textContent.match(/src="([^"]+)"/)?.[1];
    if (fallback) $('.portrait').style.background = 'url("' + fallback + '") center/contain no-repeat';
  }
  const paint = play && portrait && codeToPortrait(overlay, portrait);
  const controls = new AbortController();
  let flight, entrance, timer, arrived = false;
  function finish(skipped = false) {
    if (arrived) {
      if (skipped) entrance?.progress(1);
      return;
    }
    arrived = true;
    flight?.kill();
    portrait?.deposit(1);
    root.classList.remove('entering');
    window.scrollTo(0, 0);
    overlay.remove();
    if (skipped) { controls.abort(); return; }
    entrance = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => controls.abort() });
    entrance.from('.header,.role', { opacity: 0, duration: .38, stagger: .04, clearProps: 'opacity' }, 0)
      .from('h1 b', {
        yPercent: 139, rotation: i => i ? -3 : 3, opacity: 0,
        stagger: .13, duration: .84, ease: 'power4.out', clearProps: 'transform,opacity'
      }, .035)
      .from('h1 i', { scale: 0, opacity: 0, duration: .32, ease: 'back.out(1.7)', clearProps: 'transform,opacity' }, .60)
      .from('.summary,.intro .actions,.baseline,.status', {
        y: 9, opacity: 0, duration: .42, stagger: .038,
        clearProps: 'transform,opacity'
      }, .25);
  }
  if (!paint) { finish(true); return; }
  const clock = { time: 0 };
  const skip = () => finish(true);
  flight = gsap.to(clock, {
    time: 1.76, duration: 1.76, ease: 'none',
    onUpdate: () => paint(clock.time), onComplete: () => finish()
  });
  timer = setTimeout(skip, 2650);
  controls.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  // Block scrolling while the loader is visible; clicks never dismiss it.
  function holdInput(event) {
    if (!root.classList.contains('entering')) return;
    if (event.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Tab'].includes(event.key)) return;
    if (event.cancelable) event.preventDefault();
  }
  for (const event of ['wheel', 'touchmove', 'keydown']) {
    addEventListener(event, holdInput, { capture: true, passive: false, signal: controls.signal });
  }
  reduceMotion.addEventListener('change', skip, { signal: controls.signal });
}

function themes() {
  const root = document.documentElement;
  const control = $('.theme');
  let finish;
  function apply(mode) {
    const light = mode === 'light';
    root.dataset.theme = mode;
    control.setAttribute('aria-checked', String(light));
    control.title = light ? 'Switch to dark mode' : 'Switch to light mode';
    $('meta[name="theme-color"]').content = light ? '#faf9f3' : '#10110f';
  }
  apply(root.dataset.theme);
  control.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    clearTimeout(finish);
    if (!reduceMotion.matches) {
      root.classList.add('switching');
      finish = setTimeout(() => root.classList.remove('switching'), 610);
    }
    apply(next);
    try { localStorage.setItem('aditya-theme', next); } catch { }
  });
}

// Hold off until the card is readable. Once started, the CSS sequence plays
// through at its own speed. Leaving the viewport arms the next visit.
function toolHighlights() {
  const cards = all('.stack > div');
  if (!('IntersectionObserver' in window)) return;
  for (const [index, card] of cards.entries()) {
    card.style.setProperty('--lag', (80 + index % 3 * 75) + 'ms');
    card.querySelectorAll('dd span').forEach((chip, i) => chip.style.setProperty('--step', (i * 65) + 'ms'));
  }
  let observer;
  function observe() {
    observer?.disconnect();
    cards.forEach(card => card.classList.remove('shining'));
    if (reduceMotion.matches) return;
    const header = $('.header').offsetHeight;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = entry.target;
        if (!entry.isIntersecting) card.classList.remove('shining');
        else if (entry.intersectionRatio >= .86 || entry.intersectionRect.height >= (entry.rootBounds?.height || innerHeight - header) * .8)
          card.classList.add('shining');
      }
    }, { rootMargin: '-' + header + 'px 0px 0px', threshold: [0, .25, .4, .5, .6, .7, .8, .86, 1] });
    cards.forEach(card => observer.observe(card));
  }
  observe();
  reduceMotion.addEventListener('change', observe);
  matchMedia('(max-width:760px)').addEventListener('change', observe);
}

// Sample the illustrated route once. Only the cab and its trail move. The
// SVG viewBox keeps them registered with the map at every display width.
function driveRoute(svg) {
  const path = $('.trip-path', svg), car = $('.cab', svg), pickup = $('.trip-pickup', svg), arrival = $('.trip-arrival', svg);
  const length = path.getTotalLength();
  const count = 160;
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const d = length * i / count;
    const a = path.getPointAtLength(Math.max(0, d - 11));
    const b = path.getPointAtLength(Math.min(length, d + 11));
    const { x, y } = path.getPointAtLength(d);
    return { x, y, angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI };
  });
  return p => {
    const index = Math.min(count - 1, Math.floor(p * count));
    const fraction = p * count - index;
    const a = points[index], b = points[index + 1];
    const lerp = key => a[key] + (b[key] - a[key]) * fraction;
    car.setAttribute('transform', 'translate(' + lerp('x') + ' ' + lerp('y') + ') rotate(' + lerp('angle') + ')');
    path.style.strokeDasharray = p + ' 1';
    const first = phase(p, 0, .27), last = phase(p, .72, 1);
    pickup?.setAttribute('opacity', String(.76 * (1 - first)));
    arrival?.setAttribute('opacity', String(.85 * last));
    arrival?.querySelectorAll('circle').forEach((c, i) => c.setAttribute('r', String(14 + i * 10 + 6 * Math.sin(last * Math.PI))));
  };
}

// Cache document coordinates on layout changes. A sliver at the bottom of the
// viewport must not spend the effect before the visitor can see its subject.
function scrollRange(top, height, viewport, bar, limit) {
  const room = Math.max(1, viewport - bar);
  const visible = Math.min(.24 * room, Math.max(42, .62 * height));
  const travel = Math.min(.86 * room, Math.max(.50 * room + .32 * height, 1.06 * height));
  const end = Math.min(limit, top - viewport + travel);
  const start = Math.min(top - viewport + visible, end - .24 * room);
  return { start, end };
}
function phase(y, start = 0, end = 1) {
  const t = Math.max(0, Math.min(1, (y - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function reveals() {
  if (!window.Motion) return;
  if (reduceMotion.matches) {
    reduceMotion.addEventListener('change', reveals, { once: true });
    return;
  }
  const { scroll } = Motion;
  const scenes = [];
  const names = all('h1 span');
  let heroHeight = 1, lastHero, scheduled = 0;
  const track = (target, paint, range = scrollRange) => scenes.push({ target, paint, range });
  // Every property below is a function of position alone, including on reverse.
  const line = (node, p) => {
    if (!node.style.strokeDasharray) node.style.strokeDasharray = '1 1';
    node.style.strokeDashoffset = 1 - p;
  };
  const pulse = t => 4 * t * (1 - t);
  const [stroke, echo] = all('.work-word path');
  track($('#work-heading'), p => {
    line(stroke, phase(p, 0, .76));
    line(echo, phase(p, .65, 1));
  });
  const trip = $('.trip');
  track(trip, driveRoute(trip), (top, height, viewport, bar) => {
    const room = viewport - bar;
    return {
      start: top - viewport + Math.min(.71 * height, .46 * room),
      end: top - viewport + .89 * room
    };
  });
  // The artwork uses one scroll position as its playhead. Stopping or reversing
  // the scroll never restarts a tween or triggers a visibility threshold.
  const artRange = (top, height, viewport, bar, limit) => {
    const room = Math.max(1, viewport - bar);
    const visible = Math.min(.42 * height, .44 * room);
    return {
      start: top - viewport + visible,
      end: Math.max(top - viewport + visible + 1, Math.min(limit, top - viewport + Math.min(height + .30 * room, .94 * room)))
    };
  };
  const burger = $('.burger-art');
  const ingredients = all('.burger-art [data-ingredient]');
  const starts = [0, -18, -34, -51, -68, -88];
  track(burger, p => {
    ingredients.forEach((layer, i) => {
      const t = phase(p, .04 + i * .045, .48 + i * .075);
      layer.setAttribute('transform', 'translate(0 ' + (starts[i] * (1 - t)) + ')');
    });
    $('.burger-rays', burger).style.opacity = .18 + .62 * phase(p, .68, .94);
    $('.burger-shadow', burger).style.opacity = .40 + .38 * p;
  }, artRange);
  const mini = $('.js-art');
  const cards = ['.js-central', '.js-weather', '.js-chart', '.js-dice', '.js-pointer'].map(s => $(s, mini));
  const offsets = [[0, 16], [-28, -14], [30, -18], [-20, 24], [25, 20]];
  const bars = all('.js-art .js-bar');
  const connections = all('.js-connections path'), code = all('.js-code-lines path');
  track(mini, p => {
    cards.forEach((card, i) => {
      const t = phase(p, i * .055, .58 + i * .08);
      const [x, y] = offsets[i];
      card.setAttribute('transform', 'translate(' + x * (1 - t) + ' ' + y * (1 - t) + ')');
    });
    connections.forEach((path, i) => { path.style.strokeDasharray = phase(p, i * .07, .65) + ' 1'; });
    code.forEach((path, i) => line(path, phase(p, .36 + i * .1, .92)));
    bars.forEach((bar, i) => bar.setAttribute('transform', 'translate(0 117) scale(1 ' + (.18 + .82 * phase(p, .32 + i * .075, .84 + i * .05)) + ') translate(0 -117)'));
    $('.js-cloud', mini).setAttribute('transform', 'translate(' + (-15 * (1 - phase(p, .22, .70))) + ' 0)');
    $('.js-sun', mini).style.opacity = .35 + .65 * phase(p, .15, .60);
    const ring = $('.js-click', mini), tap = phase(p, .80, 1);
    ring.setAttribute('r', String(9 + tap * 33));
    ring.style.opacity = p > .8 ? .85 * Math.sin(Math.PI * tap) : 0;
  }, artRange);
  // Technology labels remain at their exact layout coordinates at every scroll position.
  const hills = $('.landscape');
  const stars = $('.starlight', hills), birds = $('.birds', hills), moon = $('.moon', hills);
  const ridges = all('.hill-layer polyline'), layers = all('.hill-layer');
  const mists = $('.hill-mists', hills), comet = $('.sky-comet', hills);
  track(hills, p => {
    stars.style.opacity = .18 + .82 * phase(p, .14, 1);
    layers.forEach((layer, i) => layer.setAttribute('transform', 'translate(0 ' + ((12 - i * 2) * (1 - phase(p, .05 + i * .07, .83))) + ')'));
    mists.setAttribute('transform', 'translate(' + (-28 + 28 * p) + ' ' + (4 * (1 - p)) + ')');
    mists.style.opacity = .12 + .11 * p;
    comet.setAttribute('transform', 'translate(' + (130 * p) + ' ' + (25 * p) + ')');
    comet.style.opacity = .75 * Math.sin(Math.PI * p);
    const craters = $('.moon-craters', hills); if (craters) { craters.style.transform = 'translate(' + (-22 * (1 - p)) + 'px,' + (32 * (1 - p)) + 'px)'; craters.style.opacity = .20 * p; }
    moon.style.opacity = .18 + .82 * p;
    moon.style.transform = 'translate(' + (-22 * (1 - p)) + 'px,' + (32 * (1 - p)) + 'px)';
    birds.style.transform = 'translate(' + (-62 * (1 - p)) + 'px,' + (15 * (1 - p)) + 'px)';
    ridges.forEach((ridge, i) => line(ridge, phase(p - .08 * i, 0, .75)));
  });
  const paper = $('.paper'), trace = $('.trace rect', paper);
  track(paper, p => {
    line(trace, phase(p, 0, .84));
    trace.style.opacity = phase(p, 0, .2) * (1 - phase(p, .83, 1));
    paper.style.setProperty('--glow', .52 * pulse(p));
  });
  const socials = $('.contact .socials');
  const icons = [...socials.querySelectorAll('svg')];
  track(socials, p => icons.forEach((icon, i) => {
    const t = phase(p - .09 * i, 0, .67);
    icon.style.opacity = .64 + .36 * t;
    icon.style.transform = 'rotate(' + (-13 * (1 - t)) + 'deg)';
  }));

  function draw(y) {
    const hero = phase(y, 0, heroHeight);
    if (hero !== lastHero) {
      lastHero = hero;
      names.forEach((name, i) => {
        name.style.transform = 'translate3d(0,' + (-1 * (i ? 12 : 20) * hero) + 'px,0)';
      });
    }
    for (const scene of scenes) {
      const p = phase(y, scene.start, scene.end);
      if (scene.last === p) continue;
      scene.paint(p);
      scene.last = p;
    }
  }
  function measure() {
    scheduled = 0;
    const y = window.scrollY, viewport = window.innerHeight;
    const bar = $('.header').offsetHeight;
    const limit = Math.max(0, document.documentElement.scrollHeight - viewport);
    heroHeight = Math.max(1, $('#home').offsetHeight * .65);
    for (const scene of scenes) {
      const r = scene.target.getBoundingClientRect();
      Object.assign(scene, scene.range(r.top + y, r.height, viewport, bar, limit));
    }
    draw(y);
  }
  const update = () => { if (!scheduled) scheduled = requestAnimationFrame(measure); };
  measure();
  const stop = scroll((_, info) => draw(info.y.current));
  const observer = window.ResizeObserver && new ResizeObserver(update);
  for (const element of [...all('main > section'), ...scenes.map(s => s.target)]) observer?.observe(element);
  addEventListener('resize', update);
  reduceMotion.addEventListener('change', () => {
    stop();
    observer?.disconnect();
    removeEventListener('resize', update);
    cancelAnimationFrame(scheduled);
    scenes.forEach(s => s.paint(1));
    names.forEach(el => el.style.removeProperty('transform'));
    reduceMotion.addEventListener('change', reveals, { once: true });
  }, { once: true });
}

function buttonDetails() {
  for (const link of all('.socials a')) {
    // Keep the native link so mobile, keyboard and modifier clicks work.
    let reset;
    const fill = () => {
      if (reduceMotion.matches) return;
      clearTimeout(reset);
      link.classList.add('wet');
      reset = setTimeout(() => link.classList.remove('wet'), 610);
    };
    link.addEventListener('pointerdown', fill);
    link.addEventListener('click', fill);
  }
}

// A native viewer cannot report its rendering progress. "Ready" means we
// received the whole file, checked its header and handed it to the new tab.
function openPdf() {
  const open = $('.open-pdf');
  const label = $('.pdf-state', open);
  let reset, busy = false, readyUrl = null;
  function show(phase, text) {
    clearTimeout(reset);
    if (phase) open.dataset.phase = phase;
    else delete open.dataset.phase;
    label.textContent = text;
    open.setAttribute('aria-label', text === 'Open PDF' ? text : 'Open PDF, ' + text);
    if (!reduceMotion.matches && window.Motion) Motion.animate(label,
      { opacity: [.3, 1], transform: ['scale(.92)', 'scale(1)'] }, { duration: .27, ease: 'easeOut' });
  }
  function restore() {
    if (busy || document.hidden || !open.dataset.phase || readyUrl) return;
    clearTimeout(reset);
    reset = setTimeout(() => show('', 'Open PDF'), open.dataset.phase === 'failed' ? 3600 : 1950);
  }
  function launch(url) {
    let target;
    try { target = window.open('', '_blank'); } catch { }
    if (!target) return false;
    try {
      target.opener = null;
      target.document.title = 'Aditya Gaur - Resume';
      if (target.document.body) target.document.body.textContent = 'Opening Aditya Gaur’s resume…';
      target.location.replace(url);
      return true;
    } catch { try { target.close(); } catch { } return false; }
  }
  function useReady() {
    if (!readyUrl) return false;
    if (!launch(readyUrl)) return false;
    readyUrl = null;
    show('ready', 'PDF ready');
    return true;
  }
  document.addEventListener('visibilitychange', restore);
  window.addEventListener('focus', restore);
  open.addEventListener('click', async event => {
    if (!plainClick(event)) return;
    if (busy) { event.preventDefault(); return; }
    if (readyUrl) {
      // A second, explicit click always has fresh user activation.
      if (useReady()) event.preventDefault();
      else {
        // If a popup policy still blocks window.open, follow the native link.
        readyUrl = null;
        show('ready', 'PDF ready');
      }
      restore();
      return;
    }
    if (open.protocol === 'file:' || !window.fetch) return;
    event.preventDefault();
    busy = true;
    show('busy', 'Preparing');
    open.setAttribute('aria-busy', 'true');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const began = performance.now();
    try {
      const pdf = await readResume(open.href, () => { }, controller.signal);
      if (await pdf.slice(0, 5).text() !== '%PDF-') throw Error('Invalid PDF header');
      readyUrl = URL.createObjectURL(pdf);
      const url = readyUrl;
      setTimeout(() => {
        URL.revokeObjectURL(url);
        if (readyUrl === url) { readyUrl = null; show('', 'Open PDF'); }
      }, 120000);
      // Give the preparing and ready states time to become visible before
      // transferring focus. If browser activation expires, offer one more click.
      if (!reduceMotion.matches) await new Promise(resolve => setTimeout(resolve, Math.max(0, 360 - (performance.now() - began))));
      show('ready', 'PDF ready');
      if (!reduceMotion.matches) await new Promise(resolve => setTimeout(resolve, 900));
      if (document.visibilityState === 'visible' && readyUrl && (!navigator.userActivation || navigator.userActivation.isActive)) {
        if (!useReady()) show('ready', 'Ready · Open');
      } else show('ready', 'Ready · Open');
    } catch {
      show('failed', 'Try again');
    } finally {
      clearTimeout(timeout);
      busy = false;
      open.removeAttribute('aria-busy');
      restore();
    }
  });
}

// Measure the received PDF bytes when a length is available. Otherwise use
// an indeterminate state. A browser doesn't tell us when a disk write finishes.
async function readResume(url, report, signal) {
  const response = await fetch(url, { signal, redirect: 'error', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw Error('PDF unavailable');
  const length = Number(response.headers.get('Content-Length'));
  const reader = response.body?.getReader();
  const chunks = [];
  if (!reader) return response.blob();
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    if (length > 0) report(Math.min(1, received / length));
  }
  return new Blob(chunks, { type: 'application/pdf' });
}

function downloads() {
  const link = $('.download');
  const status = $('.download-status');
  const result = $('.dl-result span');
  let resetTimer;
  let completionTimer;
  let errorTimer;

  function reset() {
    clearTimeout(resetTimer);
    clearTimeout(completionTimer);
    clearTimeout(errorTimer);
    status.classList.remove('problem');
    delete link.dataset.state;
    link.removeAttribute('aria-busy');
    link.style.setProperty('--amount', '0');
  }

  function sent(message) {
    link.dataset.state = 'busy';
    link.style.setProperty('--amount', '1');
    link.removeAttribute('aria-busy');
    status.textContent = 'PDF download requested.';
    result.textContent = message;
    completionTimer = setTimeout(() => {
      link.dataset.state = 'sent';
      resetTimer = setTimeout(reset, 1800);
    }, reduceMotion.matches ? 0 : 720);
  }

  link.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button) return;
    if (['busy', 'pending'].includes(link.dataset.state)) {
      event.preventDefault();
      return;
    }
    reset();
    link.dataset.state = 'pending';
    link.setAttribute('aria-busy', 'true');
    status.textContent = 'Preparing the PDF.';
    if (link.protocol === 'file:' || !window.fetch) {
      sent('PDF ready');
      return; // Let the original link handle local files without a fetch.
    }
    event.preventDefault();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const pdf = await readResume(link.href, amount => {
        link.dataset.state = 'busy';
        link.style.setProperty('--amount', String(amount));
      }, controller.signal);
      if (await pdf.slice(0, 5).text() !== '%PDF-') throw Error('Unexpected document');
      const save = document.createElement('a');
      save.href = URL.createObjectURL(pdf);
      save.download = 'Aditya-Gaur-Resume.pdf';
      document.body.append(save);
      save.click();
      save.remove();
      setTimeout(() => URL.revokeObjectURL(save.href), 60000);
      sent('PDF ready');
    } catch {
      reset();
      status.textContent = 'Could not prepare the download. Try Open PDF.';
      status.classList.add('problem');
      errorTimer = setTimeout(() => status.classList.remove('problem'), 6000);
    } finally {
      clearTimeout(timeout);
    }
  });
}

function viewers() {
  const dialog = $('.project-viewer');
  if (!dialog.showModal) return;
  const panel = $('.viewer-window', dialog);
  const body = $('.viewer-body', dialog);
  const external = $('.viewer-head a', dialog);
  const close = $('.viewer-head button', dialog);
  const title = $('#viewer-title');
  let source, timeline, shell, closeLimit, closing = false, changed = false;

  function cleanup() {
    clearTimeout(closeLimit);
    timeline?.kill();
    timeline = null;
    shell?.remove();
    shell = null;
    if (source) {
      source.style.opacity = '';
      source.classList.remove('unfolded');
      source.removeAttribute('aria-expanded');
    }
    panel.removeAttribute('style');
    dialog.removeAttribute('style');
    dialog.classList.remove('phone', 'document');
    body.replaceChildren();
    closing = false;
    source?.focus({ preventScroll: true });
    source = null;
  }

  // Animate a copy in the dialog's top layer, leaving a stationary link
  // behind it. The same playhead can reverse even halfway through opening.
  function transition() {
    const start = source.getBoundingClientRect();
    const finish = panel.getBoundingClientRect();
    const size = start.height;
    const circle = start.left + (start.width - size) / 2;
    const finalRadius = parseFloat(getComputedStyle(panel).borderTopLeftRadius);
    shell = document.createElement('div');
    shell.className = 'launch-shell';
    shell.setAttribute('aria-hidden', 'true');
    shell.append(...Array.from($('.demo-face', source).children, n => n.cloneNode(true)));
    dialog.append(shell);
    const icon = $('.icon', shell);
    const text = $('span', shell);
    const dx = $('.icon', source).getBoundingClientRect().left - start.left + 8 - start.width / 2;
    gsap.set(shell, { left: start.left, top: start.top, width: start.width, height: size, borderRadius: 12 });
    gsap.set(icon, { x: dx });
    gsap.set(panel, { opacity: 0, scale: .962 });
    gsap.set(dialog, { '--shade': 0 });
    const path = gsap.timeline({ paused: true, onReverseComplete: () => dialog.close() });
    path.to(text, { autoAlpha: 0, scale: .83, duration: .15 }, 0)
      .to(icon, { x: 0, duration: .26, ease: 'power2.inOut' }, 0)
      .to(shell, { left: circle, width: size, borderRadius: size / 2, duration: .31, ease: 'power3.inOut' }, 0)
      .to(dialog, { '--shade': .84, duration: .42, ease: 'power2.inOut' }, .05)
      .to(icon, { scale: 1.32, rotation: 90, opacity: 0, duration: .29 }, .32)
      .to(shell, {
        left: finish.left, top: finish.top, width: finish.width, height: finish.height,
        backgroundColor: getComputedStyle($('.viewer-window')).backgroundColor, borderColor: getComputedStyle($('.viewer-window')).borderColor, borderRadius: finalRadius, duration: .55, ease: 'power3.inOut'
      }, .32)
      .to(panel, { opacity: 1, scale: 1, duration: .25, ease: 'power2.out' }, .68)
      .to(shell, { autoAlpha: 0, duration: .18 }, .7);
    return path;
  }

  function paperMetrics() {
    const sheet = $('img', source);
    const rect = sheet.getBoundingClientRect();
    const transform = getComputedStyle(sheet).transform;
    const angle = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform);
    return {
      card: source.getBoundingClientRect(), rect,
      radius: parseFloat(getComputedStyle(source).borderTopLeftRadius),
      width: parseFloat(getComputedStyle(sheet).width),
      rotation: angle ? Math.atan2(angle.b, angle.a) * 180 / Math.PI : 0
    };
  }

  // A full-resolution clone follows the page between its two visible rectangles.
  // Tween the crop independently so even a zoomed document retains its proportions.
  function paperTransition(start) {
    const img = $('img', body);
    const dest = img.getBoundingClientRect();
    const bounds = dialog.getBoundingClientRect();
    const crop = (r, round) => 'inset(' + [r.top - bounds.top, bounds.right - r.right,
    bounds.bottom - r.bottom, r.left - bounds.left].map(n => n + 'px').join(' ') + ' round ' + round + 'px)';
    const dx = r => r.left + r.width / 2, dy = r => r.top + r.height / 2;
    shell = document.createElement('div');
    shell.className = 'paper-flight';
    shell.setAttribute('aria-hidden', 'true');
    const copy = document.createElement('img');
    copy.decoding = 'sync';
    copy.src = img.currentSrc || img.src;
    copy.alt = '';
    shell.append(copy);
    dialog.append(shell);
    gsap.set(copy, {
      autoRound: false,
      left: dest.left - bounds.left, top: dest.top - bounds.top,
      width: dest.width, height: dest.height,
      x: dx(start.rect) - dx(dest), y: dy(start.rect) - dy(dest),
      scale: start.width / dest.width, rotation: start.rotation
    });
    gsap.set(shell, { clipPath: crop(start.card, start.radius) });
    // The frame may fade in independently, but document text must never
    // crossfade between two positions. Hand it over only after alignment.
    gsap.set(panel, { opacity: 0 });
    gsap.set(img, { opacity: 0 });
    gsap.set(dialog, { '--shade': 0 });
    const duration = .68;
    const path = gsap.timeline({
      paused: true, defaults: { ease: 'sine.inOut' }, onReverseComplete: () => dialog.close()
    });
    path.to(dialog, { '--shade': .84, duration: .58 }, 0)
      .to(copy, { x: 0, y: 0, rotation: 0, scale: 1, force3D: true, duration }, 0)
      .to(shell, { clipPath: crop(body.getBoundingClientRect(), 0), duration }, 0)
      .to(panel, { opacity: 1, duration: .28 }, duration - .28)
      .set(img, { opacity: 1 }, duration)
      .to(shell, { autoAlpha: 0, duration: .055 }, duration);
    return path;
  }

  const dismiss = () => {
    if (closing || !dialog.open) return;
    closing = true;
    if (!timeline || !motionOK()) { dialog.close(); return; }
    panel.style.pointerEvents = 'none';
    const paper = dialog.classList.contains('document');
    // Re-sample after zooming, scrolling or resizing, but reverse an interrupted
    // animation on the same timeline so it never snaps to the end first.
    if (paper && timeline.progress() >= .999) {
      timeline.kill();
      shell?.remove();
      timeline = paperTransition(paperMetrics()).progress(1);
    } else if (changed && !paper) {
      timeline.kill();
      shell?.remove();
      panel.removeAttribute('style');
      timeline = transition().progress(1);
    }
    if (timeline.time() < .015) dialog.close();
    else {
      timeline.timeScale(paper ? 1.17 : 1.24).reverse();
      // Release the modal even when a browser throttles animation frames.
      closeLimit = setTimeout(() => { if (dialog.open && closing) dialog.close(); }, 1200);
    }
  };
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss() });
  dialog.addEventListener('click', e => { if (e.target === dialog) dismiss() });
  close.addEventListener('click', dismiss);
  dialog.addEventListener('close', cleanup);
  addEventListener('resize', () => { if (dialog.open) changed = true; });

  function previewImage(link) {
    const img = $('img', link).cloneNode();
    img.loading = 'eager';
    img.decoding = 'sync';
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Toggle resume zoom');
    img.setAttribute('aria-pressed', 'false');
    img.addEventListener('click', event => {
      if (closing) return;
      if (timeline && timeline.progress() < 1) timeline.progress(1);
      // Keep the same part of the document under the pointer during zoom.
      const before = img.getBoundingClientRect();
      const frame = body.getBoundingClientRect();
      const x = event.detail ? event.clientX : frame.left + body.clientWidth / 2;
      const y = event.detail ? event.clientY : frame.top + body.clientHeight / 2;
      const rx = (x - before.left) / before.width, ry = (y - before.top) / before.height;
      img.setAttribute('aria-pressed', String(img.classList.toggle('zoom')));
      body.scrollLeft = rx * img.offsetWidth - (x - frame.left);
      body.scrollTop = ry * img.offsetHeight - (y - frame.top);
    });
    img.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); img.click(); }
    });
    return img;
  }
  // Only embed the three configured, cross-origin apps. Keep browser storage
  // available to the demos without giving a same-origin page this sandbox.
  const demos = new Map([
    ['card-gati', 'https://gati-tawny-tau.vercel.app/'],
    ['card-biteloop', 'https://bite-loop.vercel.app/'],
    ['card-javascript', 'https://javascript-mini-projects-seven-alpha.vercel.app/']
  ]);
  for (const link of all('.demo,.paper')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      if (dialog.open || source) return;
      const resume = link.classList.contains('paper');
      const article = link.closest('article');
      if (!resume && (link.href !== demos.get(article?.id) || link.origin === location.origin)) return;
      source = link;
      changed = false;
      const name = resume ? 'Resume' : $('h3', article).textContent;
      title.textContent = name;
      dialog.classList.toggle('phone', article?.id === 'card-gati');
      dialog.classList.toggle('document', resume);
      external.textContent = resume ? 'Open PDF' : 'Open in new tab';
      external.href = link.href;
      if (resume) body.replaceChildren(previewImage(link));
      else {
        const frame = document.createElement('iframe');
        frame.title = name + ' live demo';
        frame.referrerPolicy = 'no-referrer';
        frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-same-origin');
        frame.allow = "camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; usb 'none'; clipboard-read 'none'; clipboard-write 'none'";
        frame.src = link.href;
        body.replaceChildren(frame);
      }
      source.setAttribute('aria-expanded', 'true');
      const start = resume && motionOK() ? paperMetrics() : null;
      dialog.showModal();
      body.scrollTop = body.scrollLeft = 0;
      if (!motionOK()) return;
      if (resume) {
        timeline = paperTransition(start);
        source.classList.add('unfolded');
        timeline.play();
      } else {
        timeline = transition();
        source.style.opacity = '0';
        timeline.play();
      }
    });
  }
}


function contact() {
  const button = $('.email button');
  const address = $('.email a');
  const message = $('.email span');
  let timeout;
  if (navigator.clipboard?.writeText) button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent);
      message.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      message.textContent = 'Select Copy to copy the address';
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { message.textContent = ''; }, 3000);
  });
  const formatter = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  function tick() {
    const now = new Date();
    $('#time').dateTime = now.toISOString();
    $('#time').textContent = formatter.format(now) + ' IST';
  }
  tick();
  setInterval(tick, 30000);
}


themes();
navigation();
openPdf();
downloads();
viewers();
contact();
buttonDetails();
opening();
toolHighlights();
reveals();
