// Showroom controller: one discrete active state (setScene) + one continuous
// progress driver for the device model. Continuous progress prefers CSS
// scroll-driven animations; the JS fallback reads ONE rect (the stage grid)
// per animation frame and writes only transform. No per-chapter measuring,
// no per-frame CSS variable writes.
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const desktopMQ = matchMedia('(min-width: 900px)');
const supportsScrollDriven = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

const STOPS = [
  [0, 16, .93, -1.2],
  [.22, 2, .995, 0],
  [.5, -6, 1.03, .6],
  [.78, 0, 1, 0],
  [1, -12, .96, -.8],
];
function driftAt(p) {
  for (let i = 1; i < STOPS.length; i++) {
    if (p <= STOPS[i][0]) {
      const [p0, y0, s0, r0] = STOPS[i - 1];
      const [p1, y1, s1, r1] = STOPS[i];
      const t = (p - p0) / (p1 - p0 || 1);
      return [y0 + (y1 - y0) * t, s0 + (s1 - s0) * t, r0 + (r1 - r0) * t];
    }
  }
  const [, y, s, r] = STOPS[STOPS.length - 1];
  return [y, s, r];
}

/* Section reveal: one-shot IntersectionObserver, zero per-frame cost. */
if (!reduceMQ.matches && 'IntersectionObserver' in window) {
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

for (const tour of document.querySelectorAll('[data-showroom]')) {
  const chapters = [...tour.querySelectorAll('[data-chapter]')];
  const screens = [...tour.querySelectorAll('[data-screen]')];
  const picker = [...tour.querySelectorAll('[data-jump]')];
  const dots = [...tour.querySelectorAll('[data-dot]')];
  const display = tour.querySelector('[data-showroom-index]');
  const caption = tour.querySelector('[data-showroom-caption]');
  const learn = tour.querySelector('[data-showroom-link]');
  const model = tour.querySelector('[data-model]');
  const grid = tour.querySelector('.showroom-grid');
  const track = tour.querySelector('[data-track]');
  const fill = tour.querySelector('[data-progress-fill]');
  const dialog = tour.querySelector('dialog');
  const zoom = tour.querySelector('[data-showroom-zoom]');
  const count = chapters.length;
  if (!count || count !== screens.length || count !== picker.length) continue;

  let current = -1;
  let programmatic = false;
  let progTimer = 0;
  let raf = 0;
  let stageInView = false;
  let lastP = -1;
  let deskIO = null;
  let mobIO = null;
  let viewIO = null;
  let listening = false;

  const wrap = n => ((n % count) + count) % count;

  function setScene(n) {
    const idx = wrap(n);
    if (idx === current) return;
    current = idx;
    tour.dataset.scene = String(idx);
    if (display) display.textContent = (idx + 1) + ' / ' + count;
    if (caption) caption.textContent = chapters[idx].dataset.chapterLabel;
    if (learn) learn.href = chapters[idx].querySelector('.text-link').getAttribute('href');
    for (let i = 0; i < count; i++) {
      const on = i === idx;
      screens[i].toggleAttribute('data-current', on);
      screens[i].setAttribute('aria-hidden', String(!on));
      chapters[i].toggleAttribute('data-active', on);
      if (on) picker[i].setAttribute('aria-current', 'step');
      else picker[i].removeAttribute('aria-current');
      if (dots[i]) dots[i].toggleAttribute('data-on', on);
    }
  }

  function releaseProgrammatic() {
    programmatic = false;
    clearTimeout(progTimer);
  }
  function armProgrammatic() {
    programmatic = true;
    clearTimeout(progTimer);
    progTimer = setTimeout(releaseProgrammatic, 1200);
  }

  function go(n, move = false) {
    const idx = wrap(n);
    setScene(idx); // last click wins: state retargets immediately, no queue
    if (!move) return;
    armProgrammatic();
    const behavior = reduceMQ.matches ? 'instant' : 'smooth';
    if (desktopMQ.matches) {
      chapters[idx].scrollIntoView({ block: 'center', behavior });
    } else if (track) {
      const left = chapters[idx].offsetLeft - (track.clientWidth - chapters[idx].offsetWidth) / 2;
      track.scrollTo({ left, behavior });
    }
  }

  /* --- discrete state from scrolling (IntersectionObserver only) --- */
  function setupObservers() {
    if (deskIO) { deskIO.disconnect(); deskIO = null; }
    if (mobIO) { mobIO.disconnect(); mobIO = null; }
    if (desktopMQ.matches) {
      deskIO = new IntersectionObserver(entries => {
        if (programmatic) return;
        // A chapter boundary can sit inside the midline band: pick the
        // intersecting chapter whose center is closest to viewport center.
        // boundingClientRect comes from the IO entry itself (no extra reads).
        let best = null, bestDist = Infinity;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const r = entry.boundingClientRect;
          const d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
          if (d < bestDist) { bestDist = d; best = entry.target; }
        }
        if (best) setScene(chapters.indexOf(best));
      }, { rootMargin: '-46% 0px -46% 0px', threshold: 0 });
      chapters.forEach(c => deskIO.observe(c));
    } else if (track) {
      mobIO = new IntersectionObserver(entries => {
        if (programmatic) return;
        let best = null, bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            best = entry.target;
          }
        }
        if (best) setScene(chapters.indexOf(best));
      }, { root: track, threshold: [.4, .55, .7] });
      chapters.forEach(c => mobIO.observe(c));
    }
  }

  /* --- continuous progress, JS fallback (skipped when CSS drives it) --- */
  const jsProgress = () => !supportsScrollDriven && !reduceMQ.matches;
  function paintProgress() {
    raf = 0;
    if (!stageInView || !desktopMQ.matches || !jsProgress() || !grid || !model) return;
    const r = grid.getBoundingClientRect(); // the single layout read per frame
    const vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh || 1)));
    if (Math.abs(p - lastP) < .0008) return;
    lastP = p;
    const [y, s, rot] = driftAt(p);
    model.style.transform = `translateY(${y.toFixed(2)}px) scale(${s.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`;
    if (fill) fill.style.transform = `scaleX(${p.toFixed(4)})`;
  }
  function queueProgress() {
    if (!raf) raf = requestAnimationFrame(paintProgress);
  }
  function clearProgressStyles() {
    lastP = -1;
    if (model) model.style.removeProperty('transform');
    if (fill) fill.style.removeProperty('transform');
  }

  function onModeChange() {
    setupObservers();
    clearProgressStyles();
    queueProgress();
  }

  function addListeners() {
    if (listening) return;
    listening = true;
    addEventListener('scroll', queueProgress, { passive: true });
    addEventListener('resize', queueProgress, { passive: true });
    addEventListener('scrollend', releaseProgrammatic);
    addEventListener('hashchange', onHash);
    desktopMQ.addEventListener('change', onModeChange);
    reduceMQ.addEventListener('change', onModeChange);
  }
  function removeListeners() {
    listening = false;
    removeEventListener('scroll', queueProgress);
    removeEventListener('resize', queueProgress);
    removeEventListener('scrollend', releaseProgrammatic);
    removeEventListener('hashchange', onHash);
    desktopMQ.removeEventListener('change', onModeChange);
    reduceMQ.removeEventListener('change', onModeChange);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    clearTimeout(progTimer);
  }

  function onHash() {
    const idx = chapters.findIndex(chapter => location.hash === '#' + chapter.id);
    if (idx >= 0) setScene(idx);
  }

  /* --- enhance --- */
  tour.dataset.enhanced = '';
  for (const screen of screens) screen.hidden = false;
  setScene(0);
  onHash();
  setupObservers();
  viewIO = new IntersectionObserver(([entry]) => {
    stageInView = entry.isIntersecting;
    if (stageInView) queueProgress();
  });
  if (grid) viewIO.observe(grid);
  addListeners();
  addEventListener('pagehide', () => {
    removeListeners();
    if (deskIO) deskIO.disconnect();
    if (mobIO) mobIO.disconnect();
    if (viewIO) viewIO.disconnect();
  });
  addEventListener('pageshow', () => {
    setupObservers();
    if (grid && viewIO) viewIO.observe(grid);
    addListeners();
    queueProgress();
  });

  /* --- controls: every input funnels into go()/setScene() --- */
  for (const [idx, link] of picker.entries()) {
    link.addEventListener('click', event => {
      // Center the chapter (matches the midline IO band) instead of the
      // anchor's top-aligned jump; keep the hash in sync without a jump.
      event.preventDefault();
      go(idx, true);
      history.replaceState(null, '', '#' + chapters[idx].id);
    });
  }
  for (const [idx, dot] of dots.entries()) {
    dot.addEventListener('click', () => go(idx, true));
  }
  tour.querySelector('[data-showroom-prev]').addEventListener('click', () => go(current - 1, true));
  tour.querySelector('[data-showroom-next]').addEventListener('click', () => go(current + 1, true));
  tour.querySelector('.showroom-nav').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  if (dialog && zoom) {
    if (typeof dialog.showModal !== 'function') zoom.hidden = true;
    else {
      zoom.addEventListener('click', () => {
        const art = screens[current].querySelector('.device-stack');
        dialog.querySelector('[data-showroom-dialog-body]').replaceChildren(art.cloneNode(true));
        dialog.showModal();
      });
      dialog.querySelector('[data-showroom-close]').addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => {
        dialog.querySelector('[data-showroom-dialog-body]').replaceChildren();
        zoom.focus({ preventScroll: true });
      });
    }
  }
}
