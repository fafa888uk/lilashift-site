// Progressive enhancement. Every capture also opens as a regular PNG link.
(() => {
  const links = [...document.querySelectorAll('a.shot')];
  const dialog = document.getElementById('viewer');
  if (!dialog?.showModal) return;
  const picture = dialog.querySelector('img');
  const title = dialog.querySelector('strong');
  const source = dialog.querySelector('[data-original]');
  const number = dialog.querySelector('[data-position]');
  let current = 0;
  let trigger;
  const show = delta => {
    current = (current + delta + links.length) % links.length;
    const link = links[current];
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    title.textContent = link.dataset.title;
    source.href = picture.src;
    number.textContent = (current + 1) + ' / ' + links.length;
  };
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    trigger = link;
    current = index;
    show(0);
    dialog.showModal();
    dialog.querySelector('[data-close]').focus({ preventScroll: true });
  }));
  dialog.querySelector('[data-prev]').addEventListener('click', () => show(-1));
  dialog.querySelector('[data-next]').addEventListener('click', () => show(1));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      show((event.key === 'End' ? links.length - 1 : 0) - current);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    picture.removeAttribute('src');
    source.removeAttribute('href');
    trigger?.focus({ preventScroll: true });
  });
})();
