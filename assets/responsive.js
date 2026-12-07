// UI enhancement for the deployed React bundle; feature content stays in features.json.
const root = document.getElementById('root');
const initialHash = location.hash;
const narrow = matchMedia('(max-width: 899px)');

function anchor(hash) {
  try { return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; }
  catch { return null; }
}

function addBrandCard() {
  const stats = root.querySelector('main > section:first-child > div:last-child');
  if (!stats) return;
  const identity = document.createElement('figure');
  identity.className = 'ls-product-identity';
  const art = document.createElement('span');
  art.className = 'ls-product-art';
  art.setAttribute('aria-hidden', 'true');
  const logo = root.querySelector('header img');
  if (logo) {
    const icon = logo.cloneNode(false);
    icon.removeAttribute('class');
    icon.alt = '';
    icon.width = icon.height = 72;
    art.append(icon);
  }
  const caption = document.createElement('figcaption');
  caption.innerHTML = '<span class="ls-product-eyebrow">开源工具箱</span><strong>紫序 <span>LilaShift</span></strong><small>适用于 iPhone 与 iPad</small>';
  identity.append(art, caption);
  stats.prepend(identity);
  stats.classList.add('ls-product-card');
}

function mount() {
  const nav = root.querySelector('header nav');
  const guide = root.querySelector('#guide');
  if (!nav || !guide) return false;

  addBrandCard();
  nav.id = 'ls-site-navigation';
  nav.setAttribute('aria-label', '主导航');
  const menu = document.createElement('button');
  menu.type = 'button';
  menu.className = 'ls-menu-toggle';
  menu.setAttribute('aria-controls', nav.id);
  menu.setAttribute('aria-label', '打开导航');
  menu.setAttribute('aria-expanded', 'false');
  menu.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  nav.parentElement.append(menu);

  function setMenu(open, returnFocus = false) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    nav.classList.toggle('ls-menu-open', open);
    if (returnFocus) menu.focus();
  }
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
  menu.addEventListener('click', () => {
    const open = !isOpen();
    setMenu(open);
    if (open) nav.querySelector('a')?.focus();
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !narrow.matches) return;
    const target = anchor(link.getAttribute('href') ?? '');
    setMenu(false, !target);
    if (target) {
      const heading = target.querySelector('h2') ?? target;
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
  });
  document.addEventListener('pointerdown', event => {
    if (isOpen() && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (isOpen() && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      setMenu(false, true);
    }
  });
  narrow.addEventListener('change', () => setMenu(false));
  const updateNav = () => {
    for (const link of nav.querySelectorAll('a')) {
      if (link.getAttribute('href') === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  addEventListener('hashchange', updateNav);
  updateNav();

  function updateGuide() {
    const result = [...guide.children].find(el => el.tagName === 'P' && el.textContent.startsWith('当前分类共'));
    result?.setAttribute('role', 'status');
    for (const row of guide.querySelectorAll('[id^="feature-"]')) {
      const button = row.firstElementChild;
      if (button?.tagName !== 'BUTTON') continue;
      const detail = row.children[1];
      button.setAttribute('aria-expanded', String(Boolean(detail)));
      if (detail) {
        detail.id = 'ls-detail-' + row.id;
        button.setAttribute('aria-controls', detail.id);
      } else button.removeAttribute('aria-controls');
      const risk = button.querySelector('span');
      if (risk) risk.dataset.risk = risk.textContent.trim();
    }
  }
  new MutationObserver(updateGuide).observe(guide, {childList:true, subtree:true});
  updateGuide();

  // A cold /#guide request can arrive before React inserts its target.
  // Fix the initial fragment only; later clicks and history remain native.
  const target = anchor(initialHash);
  if (target && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (location.hash === initialHash && target.isConnected) {
        target.scrollIntoView({block:'start', behavior:'instant'});
      }
    }));
  }
  return true;
}

if (root && !mount()) {
  const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); });
  observer.observe(root, {childList:true, subtree:true});
}
