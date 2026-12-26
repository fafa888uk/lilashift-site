// Showcase enhancements, loaded only on /, /experience/ and /downloads/.
// - Carousels: embla-carousel (assets/vendor/embla-carousel.umd.js). The
//   static layouts stay in place until a carousel actually initialises, so
//   no-JS and vendor-failure both degrade to the original pages.
// - Tooltips: @floating-ui/dom (assets/vendor/floating-ui.*.umd.js).
// Clicking a screenshot must still open the aurora lightbox, so clicks that
// end a drag are swallowed in the capture phase, before the lightbox's own
// bubble-phase click listener runs.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function guardDragClicks(viewport) {
  let downX = 0, downY = 0;
  viewport.addEventListener('pointerdown', event => {
    downX = event.clientX; downY = event.clientY;
  }, { capture: true, passive: true });
  viewport.addEventListener('click', event => {
    if (event.detail && Math.hypot(event.clientX - downX, event.clientY - downY) > 10) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, { capture: true });
}

function wireNav(root, embla) {
  const prev = root.querySelector('[data-carousel-prev]');
  const next = root.querySelector('[data-carousel-next]');
  const dotsBox = root.querySelector('[data-carousel-dots]');
  let dots = [];
  const buildDots = () => {
    if (!dotsBox) return;
    dots = embla.scrollSnapList().map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', `第 ${i + 1} 张`);
      dot.addEventListener('click', () => embla.scrollTo(i,reducedMotion.matches));
      dotsBox?.append(dot);
      return dot;
    });
  };
  const sync = () => {
    const selected = embla.selectedScrollSnap();
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === selected);
      if (i === selected) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (prev) prev.disabled = !embla.canScrollPrev();
    if (next) next.disabled = !embla.canScrollNext();
  };
  prev?.addEventListener('click', () => embla.scrollPrev(reducedMotion.matches));
  next?.addEventListener('click', () => embla.scrollNext(reducedMotion.matches));
  embla.on('select', sync);
  embla.on('reInit', () => { dotsBox?.replaceChildren(); buildDots(); sync(); });
  buildDots();
  sync();
  return sync;
}

/* Home hero: phone frame carousel, two-way synced with the native tabs. */
const gallery = document.querySelector('.gallery[data-embla]');
if (gallery) {
  const heroMedia = gallery.closest('.hero-media');
  const group = document.querySelector('[data-previews]');
  const tabs = group ? [...group.querySelectorAll('button')] : [];
  const current = document.querySelector('[data-current-screen]');
  const viewport = gallery.querySelector('[data-embla-viewport]');
  if (window.EmblaCarousel && viewport) {
    gallery.classList.add('showcase-live');
    heroMedia?.classList.add('showcase-live');
    group?.removeAttribute('inert');
    const embla = window.EmblaCarousel(viewport, { loop: true, skipSnaps: false });
    const syncTabs = () => {
      embla.slideNodes().forEach((slide,i)=>{slide.inert=i!==embla.selectedScrollSnap()});
      const tab = tabs[embla.selectedScrollSnap()];
      if (!tab) return;
      gallery.dataset.selected = tab.dataset.preview;
      for (const b of tabs) b.setAttribute('aria-pressed', String(b === tab));
      if (current) current.textContent = tab.querySelector('span').textContent;
    };
    embla.on('select', syncTabs);
    tabs.forEach((tab, i) => tab.addEventListener('click', () => embla.scrollTo(i,reducedMotion.matches)));
    wireNav(heroMedia, embla);
    guardDragClicks(viewport);
    syncTabs();
  } else {
    // Vendor script missing: keep the pre-embla switcher behaviour so the
    // tabs aurora-4.1.js skipped (data-embla) still work.
    group?.removeAttribute('inert');
    const shots = [...gallery.querySelectorAll('[data-screen]')];
    const choose = button => {
      gallery.dataset.selected = button.dataset.preview;
      for (const shot of shots) shot.hidden = shot.dataset.screen !== button.dataset.preview;
      for (const b of tabs) b.setAttribute('aria-pressed', String(b === button));
      if (current) current.textContent = button.querySelector('span').textContent;
    };
    tabs.forEach(button => button.addEventListener('click', () => choose(button)));
    if (tabs[0]) choose(tabs[0]);
  }
}

/* The additional home screenshots only need a carousel on small screens. */
const tour = document.querySelector('.tour[data-embla],.frame-tour[data-embla]');
if (tour && window.EmblaCarousel) {
  const viewport = tour.querySelector('[data-embla-viewport]');
  if (viewport) {
    tour.classList.add('showcase-live');
    const mobileOnly=tour.classList.contains('frame-tour');
    const embla = window.EmblaCarousel(viewport, {
      loop:false, align:'start', skipSnaps:false,
      active:!mobileOnly, breakpoints:mobileOnly?{'(max-width: 640px)':{active:true}}:{}
    });
    // A fragment can point to a panel outside the initial carousel viewport.
    const selectPanel = () => {
      if(mobileOnly||!location.hash)return;
      const i=embla.slideNodes().findIndex(s=>'#'+s.id===location.hash);
      if(i>=0) embla.scrollTo(i,true);
    };
    if(!mobileOnly)addEventListener('hashchange',selectPanel);
    embla.on('reInit',selectPanel);
    selectPanel();
    wireNav(tour, embla);
    guardDragClicks(viewport);
  }
}

/* Downloads: explanation tooltips next to version facts. */
const tipButtons = [...document.querySelectorAll('[data-tip]')];
if (tipButtons.length && window.FloatingUIDOM) {
  const { computePosition, autoUpdate, offset, flip, shift } = window.FloatingUIDOM;
  const pop = document.createElement('div');
  pop.className = 'tip-pop';
  pop.id = 'tip-pop';
  pop.setAttribute('role', 'tooltip');
  pop.hidden = true;
  document.body.append(pop);
  let openBtn = null, cleanup = null;
  const show = button => {
    if (openBtn === button) return;
    hide();
    openBtn = button;
    pop.textContent = button.dataset.tip;
    pop.hidden = false;
    button.setAttribute('aria-describedby', 'tip-pop');
    const update = async () => {
      if (openBtn !== button) return;
      const { x, y } = await computePosition(button, pop, {
        placement: 'top',
        middleware: [offset(8), flip(), shift({ padding: 8 })]
      });
      Object.assign(pop.style, { left: `${x}px`, top: `${y}px` });
    };
    cleanup = autoUpdate(button, pop, update);
  };
  const hide = () => {
    if (!openBtn) return;
    openBtn.removeAttribute('aria-describedby');
    openBtn = null;
    pop.hidden = true;
    cleanup?.();
    cleanup = null;
  };
  for (const button of tipButtons) {
    button.addEventListener('pointerenter', e => {if(e.pointerType==='mouse')show(button)});
    button.addEventListener('mouseleave', hide);
    button.addEventListener('focus', () => {if(button.matches(':focus-visible'))show(button)});
    button.addEventListener('blur', hide);
    button.addEventListener('click', event => {
      event.preventDefault();
      if (openBtn === button) hide(); else show(button);
    });
  }
  addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  document.addEventListener('pointerdown', event => {
    if (openBtn && !openBtn.contains(event.target)) hide();
  });
}
