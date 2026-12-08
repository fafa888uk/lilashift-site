// Aurora Web 3.0 interactions.
// Principles: normal document flow; user-driven switching only (nothing
// auto-rotates over the user's choice); transform/opacity motion only;
// everything degrades to static content with JS off or reduced motion.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Reveal on first entry (one-shot; never re-triggers on scroll back). */
{
  const els = document.querySelectorAll('.v5-act, .v5-hero');
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach(el => el.toggleAttribute('data-reveal', false));
  } else {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }, { threshold: 0.08 });
    els.forEach(el => { el.setAttribute('data-reveal', ''); io.observe(el); });
  }
}

/* Hero device parallax: a few px of transform tied to scroll position,
   rAF-throttled, transform-only, off for reduced motion / small screens. */
{
  const wrap = document.querySelector('[data-hero-devices]');
  if (wrap && !reduced && matchMedia('(min-width: 900px)').matches) {
    const layers = [...wrap.querySelectorAll('[data-depth]')];
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = wrap.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height || 1)));
      for (const el of layers) {
        const d = +el.dataset.depth || 0;
        el.style.translate = `0 ${(-p * d).toFixed(1)}px`;
      }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
}

/* 03 AI tabs */
{
  const btns = [...document.querySelectorAll('[data-ai-tab]')];
  const panels = [...document.querySelectorAll('[data-ai-panel]')];
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-selected', String(x === b)));
    panels.forEach(p => { p.hidden = p.dataset.aiPanel !== b.dataset.aiTab; });
  }));
}
/* 04 eSIM tabs */
{
  const btns = [...document.querySelectorAll('[data-esim-tab]')];
  const panels = [...document.querySelectorAll('[data-esim-panel]')];
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-selected', String(x === b)));
    panels.forEach(p => { p.hidden = p.dataset.esimPanel !== b.dataset.esimTab; });
  }));
}
/* 06 engine flow steps */
{
  const btns = [...document.querySelectorAll('[data-flow-step]')];
  const panels = [...document.querySelectorAll('[data-flow-panel]')];
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    panels.forEach(p => { p.hidden = p.dataset.flowPanel !== b.dataset.flowStep; });
  }));
}
/* 05 network topology */
{
  const panel = document.querySelector('[data-net-panel]');
  if (panel) {
    const title = panel.querySelector('h3');
    const desc = panel.querySelector('p:not(.net-example)');
    const ex = panel.querySelector('.net-example');
    const data = {};
    document.querySelectorAll('[data-net-data]').forEach(d => { data[d.dataset.netData] = d.dataset; });
    document.querySelectorAll('[data-net-node]').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('[data-net-node]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const d = data[b.dataset.netNode];
      if (d) { title.textContent = d.title; desc.textContent = d.desc; ex.textContent = d.example; }
    }));
  }
}
/* 02 highlights rail: drag to scroll + buttons + arrow keys */
{
  const rail = document.querySelector('[data-rail]');
  if (rail) {
    const step = () => Math.min(rail.clientWidth * 0.85, 640);
    document.querySelector('[data-rail-prev]')?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
    document.querySelector('[data-rail-next]')?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
    rail.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { rail.scrollBy({ left: step() }); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { rail.scrollBy({ left: -step() }); e.preventDefault(); }
    });
    let down = false, startX = 0, startL = 0;
    rail.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { down = true; startX = e.clientX; startL = rail.scrollLeft; rail.classList.add('dragging'); } });
    addEventListener('pointermove', e => { if (down) rail.scrollLeft = startL - (e.clientX - startX); });
    addEventListener('pointerup', () => { down = false; rail.classList.remove('dragging'); });
  }
}
/* 08 day/night toggle + 3D tilt (pointer-local, reduced-motion safe) */
{
  const dn = document.querySelector('[data-daynight]');
  const btn = document.querySelector('[data-dn-toggle]');
  btn?.addEventListener('click', () => {
    const night = dn.toggleAttribute('data-night');
    btn.setAttribute('aria-pressed', String(night));
    btn.textContent = night ? '切换到昼景' : '切换到夜景';
  });
  const tilt = document.querySelector('[data-tilt]');
  if (tilt && !reduced && matchMedia('(pointer: fine)').matches) {
    const layers = [...tilt.querySelectorAll('.tilt-layer')];
    tilt.addEventListener('pointermove', e => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach((l, i) => { l.style.transform = `rotateY(${(x * (6 + i * 5)).toFixed(1)}deg) rotateX(${(-y * (6 + i * 5)).toFixed(1)}deg) translateZ(${i * 8}px)`; });
    });
    tilt.addEventListener('pointerleave', () => layers.forEach(l => { l.style.transform = ''; }));
  }
}
/* 10 five-tab app preview: switch screenshot + panel, zoom dialog */
{
  const shots = { home: '/assets/shots/tab-home.webp', tools: '/assets/shots/tab-tools.webp', network: '/assets/shots/tab-network.webp', studio: '/assets/shots/tab-studio.webp', profile: '/assets/shots/tab-profile.webp' };
  const labels = { home: '首页', tools: '工具', network: '网络', studio: '个性', profile: '我的' };
  const btns = [...document.querySelectorAll('[data-preview-tab]')];
  const panels = [...document.querySelectorAll('[data-preview-panel]')];
  const img = document.querySelector('.preview-device .device-shot');
  let current = 'home';
  btns.forEach(b => b.addEventListener('click', () => {
    current = b.dataset.previewTab;
    btns.forEach(x => x.setAttribute('aria-selected', String(x === b)));
    panels.forEach(p => { p.hidden = p.dataset.previewPanel !== current; });
    if (img) { img.src = shots[current]; img.alt = `紫序「${labels[current]}」真机截图`; }
  }));
  const dialog = document.querySelector('[data-preview-dialog]');
  const openBtn = document.querySelector('[data-preview-zoom]');
  if (dialog && openBtn) {
    openBtn.addEventListener('click', () => {
      const body = dialog.querySelector('[data-preview-dialog-body]');
      body.innerHTML = '';
      const big = document.createElement('img');
      big.src = shots[current]; big.alt = `紫序「${labels[current]}」真机截图（全屏预览）`;
      body.appendChild(big);
      dialog.querySelector('[data-preview-dialog-title]').textContent = `真机截图 · ${labels[current]} · iPhone Air · 紫序 5.5.0`;
      dialog.showModal();
    });
    dialog.querySelector('[data-preview-close]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  }
}
/* Lazy video: load + play only while in view; pause off-screen. */
{
  const video = document.querySelector('[data-lazy-video]');
  if (video) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (en.isIntersecting) {
          if (!video.dataset.loaded) {
            video.querySelectorAll('source[data-src]').forEach(s => { s.src = s.dataset.src; });
            video.load(); video.dataset.loaded = '1';
          }
          if (!reduced) video.play().catch(() => {});
        } else if (!video.paused) video.pause();
      }
    }, { threshold: 0.25 });
    io.observe(video);
  }
}
/* FAQ search + category filter (help page) */
{
  const input = document.querySelector('#faq-query');
  const items = [...document.querySelectorAll('[data-faq-item]')];
  if (input && items.length) {
    const chips = [...document.querySelectorAll('[data-faq-cat]')];
    let cat = '';
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      for (const it of items) {
        const ok = (!cat || it.dataset.faqItem === cat) && (!q || it.textContent.toLowerCase().includes(q));
        it.hidden = !ok; if (ok) shown++;
      }
      const empty = document.querySelector('#faq-empty');
      if (empty) empty.hidden = shown > 0;
      const count = document.querySelector('#faq-count');
      if (count) count.textContent = `共 ${shown} 条`;
    };
    input.addEventListener('input', apply);
    chips.forEach(c => c.addEventListener('click', () => {
      cat = c.dataset.faqCat;
      chips.forEach(x => x.setAttribute('aria-pressed', String(x === c)));
      apply();
    }));
    apply();
  }
}
