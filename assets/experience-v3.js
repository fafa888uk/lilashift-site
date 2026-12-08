// Showroom controller V3.2 — ONE source of truth: the scroll progress p of
// the pinned scrub zone. In scrub mode every visual (model transform,
// screenshot crossfade + Ken Burns, beat copy fade/rise, title reveal, glow
// migration, progress fill, dot fill, discrete beat state) is computed from
// the same p and written in the same animation frame. There are no
// independent timers or CSS animations driving the stage. Controls never
// set state directly: they convert a target beat into a scroll position
// and let p follow the scroll, so state and position can never drift apart.
// Fallback (prefers-reduced-motion / no IntersectionObserver): the stage
// degrades to the V3.1.1 static stack with IO-driven discrete switching.
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const desktopMQ = matchMedia('(min-width: 900px)');
const hasIO = 'IntersectionObserver' in window;

const clamp01 = v => Math.min(1, Math.max(0, v));
const ss = (x, a, b) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
const f1 = v => +v.toFixed(1);
const f2 = v => +v.toFixed(2);
const f3 = v => +v.toFixed(3);
const f4 = v => +v.toFixed(4);

/* Apple-style title reveal: a vertical ink gradient sweeps down the title,
   lines deepen from 30% ink to full ink as the reveal factor goes 0 → 1. */
function titleGradient(t) {
  const a = f1(t * 115 - 10);
  const b = f1(t * 115 + 20);
  return `linear-gradient(180deg, rgb(247 239 255) ${a}%, rgb(247 239 255 / .30) ${b}%)`;
}

/* Section reveal: one-shot IntersectionObserver, zero per-frame cost. */
if (!reduceMQ.matches && hasIO) {
  const targets = [...document.querySelectorAll('.section-head, .mast, .notice')];
  if (targets.length) {
    const revealIO = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('rv-on');
          revealIO.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const el of targets) {
      el.classList.add('rv-init');
      revealIO.observe(el);
    }
  }
}

/* Nav shrink: IO sentinel, no scroll listeners writing styles. */
{
  const top = document.querySelector('.top');
  if (top) {
    const sentinel = document.createElement('div');
    sentinel.className = 'nav-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    document.body.prepend(sentinel);
    new IntersectionObserver(([entry]) => {
      top.classList.toggle('is-scrolled', !entry.isIntersecting);
    }).observe(sentinel);
  }
}

/* Model choreography over the whole zone: enters small/tilted, grows to
   full size by p=.28, holds, settles slightly at the very end.
   Stops: [p, translateY px, scale, rotateX deg] */
const MODEL_STOPS = [
  [0, 30, .86, 7],
  [.14, 10, .955, 2.5],
  [.28, 0, 1, 0],
  [.86, 0, 1, 0],
  [1, -8, .982, 1.2],
];
function modelAt(p) {
  for (let i = 1; i < MODEL_STOPS.length; i++) {
    if (p <= MODEL_STOPS[i][0]) {
      const [p0, y0, s0, r0] = MODEL_STOPS[i - 1];
      const [p1, y1, s1, r1] = MODEL_STOPS[i];
      const t = (p - p0) / (p1 - p0 || 1);
      return [y0 + (y1 - y0) * t, s0 + (s1 - s0) * t, r0 + (r1 - r0) * t];
    }
  }
  const [, y, s, r] = MODEL_STOPS[MODEL_STOPS.length - 1];
  return [y, s, r];
}
/* Glow hue journey across beats (violet → indigo → violet → magenta →
   purple → deep violet), keyed by chapter id. */
const GLOW_RGB = {
  intelligence: [150, 84, 255],
  connectivity: [99, 102, 241],
  diagnostics: [124, 102, 255],
  creative: [217, 70, 199],
  system: [168, 85, 247],
  backup: [147, 71, 255],
};

for (const tour of document.querySelectorAll('[data-showroom]')) {
  const articles = [...tour.querySelectorAll('[data-chapter]')];
  const copies = [...tour.querySelectorAll('[data-beat-copy]')];
  const screens = [...tour.querySelectorAll('[data-screen]')];
  const picker = [...tour.querySelectorAll('[data-jump]')];
  const dots = [...tour.querySelectorAll('[data-dot]')];
  const display = tour.querySelector('[data-showroom-index]');
  const caption = tour.querySelector('[data-showroom-caption]');
  const learn = tour.querySelector('[data-showroom-link]');
  const model = tour.querySelector('[data-model]');
  const scrubEl = tour.querySelector('[data-scrub-zone]');
  const stage = tour.querySelector('.scrub-stage');
  const fill = tour.querySelector('[data-progress-fill]');
  const dialog = tour.querySelector('dialog');
  const zoom = tour.querySelector('[data-showroom-zoom]');
  const count = screens.length;
  if (!count || count !== copies.length || count !== articles.length || count !== picker.length || !scrubEl || !stage || !model) continue;

  const imgs = screens.map(s => s.querySelector('.device-shot'));
  const copyTitles = copies.map(c => c.querySelector('h3'));
  const copyLinks = copies.map(c => c.querySelector('.text-link'));
  const dotFills = dots.map(d => d.querySelector('[data-dot-fill]'));
  const anchorIds = picker.map(link => (link.getAttribute('href') || '').slice(1));
  const glowColors = screens.map(s => GLOW_RGB[s.dataset.scene] || [150, 84, 255]);
  const wrap = n => ((n % count) + count) % count;

  let current = -1;
  let dialogPaused = false;

  /* Discrete sync shared by both modes: index, caption, learn link,
     picker position, dot highlight, screen aria. In scrub mode this is
     only ever called with the beat derived from p — never from clicks. */
  function syncDiscrete(idx) {
    if (idx === current) return;
    current = idx;
    tour.dataset.scene = String(idx);
    if (display) display.textContent = (idx + 1) + ' / ' + count;
    if (caption) caption.textContent = articles[idx].dataset.chapterLabel;
    if (learn) learn.href = articles[idx].querySelector('.text-link').getAttribute('href');
    for (let i = 0; i < count; i++) {
      const on = i === idx;
      screens[i].toggleAttribute('data-current', on);
      screens[i].setAttribute('aria-hidden', String(!on));
      if (on) picker[i].setAttribute('aria-current', 'step');
      else picker[i].removeAttribute('aria-current');
      if (dots[i]) dots[i].toggleAttribute('data-on', on);
    }
    /* Title ink gradient is set once per beat change, never per frame. */
    if (copyTitles[idx]) copyTitles[idx].style.backgroundImage = titleGradient(.92);
  }

  /* Detail-title reveal (after the pinned zone): same ink-gradient reveal
     as the stage titles, driven by IO intersection ratios — no scroll
     listeners, no per-frame reads. Skipped under reduced motion. */
  let titleIO = null;
  if (hasIO && !reduceMQ.matches) {
    const steps = [];
    for (let t = 0; t <= 1.0001; t += .05) steps.push(+t.toFixed(2));
    titleIO = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.style.backgroundImage = titleGradient(clamp01(entry.intersectionRatio * 1.6));
      }
    }, { threshold: steps, rootMargin: '0px 0px -6% 0px' });
    for (const article of articles) {
      const h = article.querySelector('h3');
      if (h) { h.classList.add('h3-reveal'); titleIO.observe(h); }
    }
  }

  /* ================= scrub mode ================= */
  function initScrub() {
    tour.dataset.enhanced = '';
    tour.dataset.scrub = '';
    for (const screen of screens) screen.hidden = false;

    /* Diffed style writer: a value is only written when it changes, and
       the whole cache is dropped whenever a full repaint is required
       (dialog resume, mode switch), so a repaint can never be skipped. */
    let cache = new WeakMap();
    const write = (el, prop, val) => {
      if (!el) return;
      let m = cache.get(el);
      if (!m) { m = new Map(); cache.set(el, m); }
      if (m.get(prop) === val) return;
      m.set(prop, val);
      if (prop.startsWith('--')) el.style.setProperty(prop, val);
      else el.style[prop] = val;
    };

    let stageH = stage.offsetHeight || innerHeight;
    let raf = 0;
    let zoneNear = false;
    let prefetched = false;
    let prog = null;

    function glowAt(pos) {
      const u = pos - .5;
      if (u <= 0) return glowColors[0];
      if (u >= count - 1) return glowColors[count - 1];
      const i = Math.floor(u), t = u - i;
      const A = glowColors[i], B = glowColors[i + 1];
      return [Math.round(A[0] + (B[0] - A[0]) * t), Math.round(A[1] + (B[1] - A[1]) * t), Math.round(A[2] + (B[2] - A[2]) * t)];
    }

    /* THE paint: everything below is a pure function of p, computed and
       written in this one frame. Exactly one layout read (the zone rect). */
    function paint() {
      raf = 0;
      if (dialogPaused) return;
      const r = scrubEl.getBoundingClientRect();
      const total = r.height - stageH;
      const p = total > 0 ? clamp01(-r.top / total) : 0;
      const pos = p * count;
      const [my, ms, mr] = modelAt(p);
      write(model, 'transform', `translateY(${f2(my)}px) scale(${f4(ms)}) rotateX(${f2(mr)}deg)`);
      const [gr, gg, gb] = glowAt(pos);
      write(tour, '--glow-rgb', `${gr} ${gg} ${gb}`);
      write(tour, '--glow-x', `${f1(44 + 12 * p)}%`);
      if (fill) write(fill, 'transform', `scaleX(${f4(p)})`);
      for (let i = 0; i < count; i++) {
        const op = i === 0 ? 1 : ss(pos, i - .16, i + .16);
        write(screens[i], 'opacity', String(f3(op)));
        write(screens[i], 'visibility', op <= .001 ? 'hidden' : 'visible');
        write(screens[i], 'transform', `translateY(${f1((1 - op) * 14)}px)`);
        if (imgs[i]) write(imgs[i], 'transform', `scale(${f4(1 + .045 * clamp01(pos - i))})`);
        const d = pos - (i + .5);
        const cop = ss(d, -.88, -.48) * (1 - ss(d, .48, .88));
        write(copies[i], 'opacity', String(f3(cop)));
        write(copies[i], 'visibility', cop <= .01 ? 'hidden' : 'visible');
        write(copies[i], 'transform', `translateY(${f1(Math.max(-1, Math.min(1, d)) * 24)}px)`);
        if (copyLinks[i]) write(copyLinks[i], 'pointerEvents', cop > .55 ? 'auto' : 'none');
        if (dotFills[i]) write(dotFills[i], 'transform', `scale(${f3(clamp01(pos - i))})`);
      }
      syncDiscrete(Math.min(count - 1, Math.floor(pos)));
    }
    function queuePaint(force = false) {
      if (dialogPaused || raf) return;
      if (!force && !zoneNear) return;
      raf = requestAnimationFrame(paint);
    }
    function measure() {
      stageH = stage.offsetHeight || innerHeight;
      queuePaint(true);
    }
    function prefetch() {
      if (prefetched) return;
      prefetched = true;
      for (let i = 2; i < count; i++) {
        if (imgs[i] && imgs[i].src) { const im = new Image(); im.src = imgs[i].src; }
      }
    }

    /* State → scroll: the only way controls act. A click computes the
       target beat's midpoint scroll position; p (and therefore every
       visual) follows the real scroll from there. Retargeting mid-flight
       simply issues a new scrollTo — no queue, no competing state. */
    function goToBeat(i) {
      const idx = wrap(i);
      const r = scrubEl.getBoundingClientRect();
      const total = r.height - stageH;
      if (total <= 0) return;
      const target = Math.round(r.top + scrollY + ((idx + .5) / count) * total);
      prog = { target, beat: idx };
      scrollTo({ top: target, behavior: 'smooth' });
      queuePaint(true);
    }
    function cancelProg() {
      if (!prog) return;
      prog = null;
      /* Stop the in-flight smooth scroll where the user grabbed it;
         paint keeps deriving from the real position, so nothing jumps. */
      scrollTo({ top: Math.round(scrollY), behavior: 'instant' });
    }
    function endProg() { prog = null; queuePaint(true); }
    /* Relative controls step from the in-flight target while a programmatic
       scroll is running (rapid clicks accumulate onto the destination, not
       onto the lagging painted beat), and from the painted beat otherwise.
       State itself still only ever comes from p. */
    const stepBase = () => (prog ? prog.beat : current);

    const onScroll = () => queuePaint();
    const onResize = () => measure();
    const onHash = () => queuePaint(true);
    const onVis = () => { if (!document.hidden) queuePaint(true); };
    const viewIO = new IntersectionObserver(([entry]) => {
      zoneNear = entry.isIntersecting;
      if (zoneNear) { prefetch(); queuePaint(true); }
    }, { rootMargin: '45% 0px 45% 0px' });
    viewIO.observe(scrubEl);
    /* Only six small WebPs: start warming the cache at init so a deep
       link or a fast scroll never lands on an unloaded screenshot. */
    prefetch();

    /* First detail card after the zone: Apple-style grow-in (small card
       scales up to a full large-radius card), IO-triggered CSS transition. */
    let cardIO = null;
    const firstCard = articles[0];
    if (firstCard) {
      firstCard.classList.add('card-init');
      cardIO = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          firstCard.classList.add('card-on');
          cardIO.disconnect();
        }
      }, { rootMargin: '0px 0px -12% 0px' });
      cardIO.observe(firstCard);
    }

    const clickHandlers = [];
    const on = (el, fn) => { el.addEventListener('click', fn); clickHandlers.push([el, fn]); };
    picker.forEach((link, idx) => on(link, event => {
      event.preventDefault();
      goToBeat(idx);
      history.replaceState(null, '', '#' + anchorIds[idx]);
    }));
    dots.forEach((dot, idx) => { if (dot) on(dot, () => goToBeat(idx)); });
    const prev = tour.querySelector('[data-showroom-prev]');
    const next = tour.querySelector('[data-showroom-next]');
    if (prev) on(prev, () => goToBeat(stepBase() - 1));
    if (next) on(next, () => goToBeat(stepBase() + 1));
    const navEl = tour.querySelector('.showroom-nav');
    const onKey = event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      goToBeat(stepBase() + (event.key === 'ArrowRight' ? 1 : -1));
    };
    if (navEl) navEl.addEventListener('keydown', onKey);

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize, { passive: true });
    addEventListener('orientationchange', onResize);
    addEventListener('scrollend', endProg);
    addEventListener('wheel', cancelProg, { passive: true });
    addEventListener('touchstart', cancelProg, { passive: true });
    addEventListener('hashchange', onHash);
    document.addEventListener('visibilitychange', onVis);
    queuePaint(true);

    return {
      pause() {
        dialogPaused = true;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
      },
      resume() {
        dialogPaused = false;
        cache = new WeakMap(); // force a full repaint from the live position
        queuePaint(true);
      },
      destroy() {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onResize);
        removeEventListener('orientationchange', onResize);
        removeEventListener('scrollend', endProg);
        removeEventListener('wheel', cancelProg);
        removeEventListener('touchstart', cancelProg);
        removeEventListener('hashchange', onHash);
        document.removeEventListener('visibilitychange', onVis);
        viewIO.disconnect();
        if (cardIO) cardIO.disconnect();
        if (firstCard) firstCard.classList.remove('card-init', 'card-on');
        for (const [el, fn] of clickHandlers) el.removeEventListener('click', fn);
        if (navEl) navEl.removeEventListener('keydown', onKey);
        if (raf) cancelAnimationFrame(raf);
        for (const el of [model, fill, ...screens, ...imgs, ...copies, ...copyTitles, ...copyLinks, ...dotFills]) {
          if (el) el.removeAttribute('style');
        }
        tour.style.removeProperty('--glow-rgb');
        tour.style.removeProperty('--glow-x');
        delete tour.dataset.scrub;
      },
    };
  }

  /* ================= fallback mode ================= */
  function initFallback() {
    tour.dataset.enhanced = '';
    for (const screen of screens) screen.hidden = false;
    let programmatic = false;
    let progTimer = 0;
    let deskIO = null, mobIO = null;

    function setScene(idx) {
      syncDiscrete(idx);
      for (let i = 0; i < count; i++) articles[i].toggleAttribute('data-active', i === idx);
      if (fill) fill.style.transform = `scaleX(${((idx + 1) / count).toFixed(4)})`;
      if (dotFills[idx]) dotFills[idx].style.transform = 'scale(1)';
    }
    function releaseProgrammatic() { programmatic = false; clearTimeout(progTimer); }
    function armProgrammatic() {
      programmatic = true;
      clearTimeout(progTimer);
      progTimer = setTimeout(releaseProgrammatic, 1200);
    }
    function go(n, move = false) {
      const idx = wrap(n);
      setScene(idx);
      if (!move) return;
      armProgrammatic();
      const behavior = reduceMQ.matches ? 'instant' : 'smooth';
      articles[idx].scrollIntoView({ block: 'center', behavior });
    }
    function setupObservers() {
      if (deskIO) { deskIO.disconnect(); deskIO = null; }
      if (mobIO) { mobIO.disconnect(); mobIO = null; }
      if (!hasIO) return;
      if (desktopMQ.matches) {
        deskIO = new IntersectionObserver(entries => {
          if (programmatic) return;
          let best = null, bestDist = Infinity;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const r = entry.boundingClientRect;
            const d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
            if (d < bestDist) { bestDist = d; best = entry.target; }
          }
          if (best) setScene(articles.indexOf(best));
        }, { rootMargin: '-46% 0px -46% 0px', threshold: 0 });
        articles.forEach(a => deskIO.observe(a));
      } else {
        mobIO = new IntersectionObserver(entries => {
          if (programmatic) return;
          let best = null, bestDist = Infinity;
          const mid = innerHeight * .55;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const r = entry.boundingClientRect;
            const d = Math.abs(r.top + r.height / 2 - mid);
            if (d < bestDist) { bestDist = d; best = entry.target; }
          }
          if (best) setScene(articles.indexOf(best));
        }, { rootMargin: '-30% 0px -30% 0px', threshold: 0 });
        articles.forEach(a => mobIO.observe(a));
      }
    }
    const clickHandlers = [];
    const on = (el, fn) => { el.addEventListener('click', fn); clickHandlers.push([el, fn]); };
    picker.forEach((link, idx) => on(link, event => { event.preventDefault(); go(idx, true); }));
    dots.forEach((dot, idx) => { if (dot) on(dot, () => go(idx, true)); });
    const prev = tour.querySelector('[data-showroom-prev]');
    const next = tour.querySelector('[data-showroom-next]');
    if (prev) on(prev, () => go(current - 1, true));
    if (next) on(next, () => go(current + 1, true));
    const navEl = tour.querySelector('.showroom-nav');
    const onKey = event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      go(current + (event.key === 'ArrowRight' ? 1 : -1), true);
    };
    if (navEl) navEl.addEventListener('keydown', onKey);
    const onScrollEnd = () => releaseProgrammatic();
    const onMode = () => setupObservers();
    addEventListener('scrollend', onScrollEnd);
    desktopMQ.addEventListener('change', onMode);
    setScene(0);
    setupObservers();
    return {
      pause() {},
      resume() {},
      destroy() {
        if (deskIO) deskIO.disconnect();
        if (mobIO) mobIO.disconnect();
        removeEventListener('scrollend', onScrollEnd);
        desktopMQ.removeEventListener('change', onMode);
        for (const [el, fn] of clickHandlers) el.removeEventListener('click', fn);
        if (navEl) navEl.removeEventListener('keydown', onKey);
        clearTimeout(progTimer);
      },
    };
  }

  /* ================= static mode (mobile / small screens) =================
     Aurora Web V4: below 900px there is NO pinned scrub zone. The stage
     is hidden by CSS ([data-static] .scrub) and the chapters below it —
     each with its own real screenshot — form a normal vertical flow.
     The picker becomes plain in-page navigation; an IO reading band
     keeps the picker highlight honest. No scroll listeners, no pinning,
     no hijacking. */
  function initStatic() {
    tour.dataset.enhanced = '';
    tour.dataset.static = '';
    const clickHandlers = [];
    const on = (el, fn) => { el.addEventListener('click', fn); clickHandlers.push([el, fn]); };
    picker.forEach((link, idx) => on(link, event => {
      event.preventDefault();
      articles[idx].scrollIntoView({ block: 'center', behavior: reduceMQ.matches ? 'instant' : 'smooth' });
      history.replaceState(null, '', '#' + articles[idx].id);
    }));
    let io = null;
    if (hasIO) {
      io = new IntersectionObserver(entries => {
        let best = null, bestDist = Infinity;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const r = entry.boundingClientRect;
          const d = Math.abs(r.top + r.height / 2 - innerHeight * .5);
          if (d < bestDist) { bestDist = d; best = entry.target; }
        }
        if (best) {
          const idx = articles.indexOf(best);
          syncDiscrete(idx);
          articles.forEach((art, i) => art.toggleAttribute('data-active', i === idx));
        }
      }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
      articles.forEach(art => io.observe(art));
    }
    syncDiscrete(0);
    articles.forEach((art, i) => art.toggleAttribute('data-active', i === 0));
    return {
      pause() {},
      resume() {},
      destroy() {
        if (io) io.disconnect();
        for (const [el, fn] of clickHandlers) el.removeEventListener('click', fn);
        delete tour.dataset.static;
      },
    };
  }

  /* ================= mode lifecycle ================= */
  let mode = null;
  function start() {
    current = -1;
    if (hasIO && !reduceMQ.matches && desktopMQ.matches) mode = initScrub();
    else if (!desktopMQ.matches && !reduceMQ.matches) mode = initStatic();
    else mode = initFallback();
  }
  function stop() {
    if (mode) mode.destroy();
    mode = null;
  }
  start();
  reduceMQ.addEventListener('change', () => { stop(); start(); });
  desktopMQ.addEventListener('change', () => { stop(); start(); });
  addEventListener('pagehide', () => { stop(); if (titleIO) titleIO.disconnect(); });
  addEventListener('pageshow', () => { if (!mode) start(); });

  /* Zoom dialog: in scrub mode the progress driver pauses while the
     dialog is open and resumes from the live scroll position on close —
     the scroll position cannot change behind a modal, so the repainted
     frame is identical to the pre-dialog frame (no jump, no reset). */
  if (dialog && zoom) {
    if (typeof dialog.showModal !== 'function') zoom.hidden = true;
    else {
      zoom.addEventListener('click', () => {
        const art = screens[current < 0 ? 0 : current].querySelector('.device-stack');
        dialog.querySelector('[data-showroom-dialog-body]').replaceChildren(art.cloneNode(true));
        if (mode) mode.pause();
        dialog.showModal();
      });
      dialog.querySelector('[data-showroom-close]').addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => {
        dialog.querySelector('[data-showroom-dialog-body]').replaceChildren();
        if (mode) mode.resume();
        zoom.focus({ preventScroll: true });
      });
    }
  }
}
