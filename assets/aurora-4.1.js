/* Aurora Web 4.1 — FAQ filter (help) + compatibility checker.
   Small page-scoped module loaded site-wide; each block no-ops when
   its markup is absent. No device detection is performed: the
   compatibility result is a lookup over published data only. */

/* FAQ search + category filter (moved out of experience-v3.js so the
   help page no longer ships the whole experience bundle). */
{
  const input = document.querySelector('#faq-query');
  const items = [...document.querySelectorAll('[data-faq-item]')];
  if (input && items.length) {
    const chips = [...document.querySelectorAll('[data-faq-cat]')];
    const norm = v => v.normalize('NFKC').toLowerCase();
    const texts = new Map(items.map(it => [it, norm(it.textContent)]));
    let cat = '';
    const apply = () => {
      const terms = norm(input.value.trim()).split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const it of items) {
        const ok = (!cat || it.dataset.faqItem === cat) && terms.every(t => texts.get(it).includes(t));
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

/* Compatibility checker: form -> published-data lookup.
   Data comes from the JSON embedded by the build (channel minimum
   iOS, release/OTA state, feature-condition summaries). Anything
   without a real-device record is labelled 未验证. */
{
  const form = document.querySelector('[data-compat-form]');
  const dataEl = document.querySelector('#compat-data');
  if (form && dataEl) {
    let data = null;
    try { data = JSON.parse(dataEl.textContent); } catch { data = null; }
    const out = document.querySelector('[data-compat-result]');
    const fields = {
      device: form.querySelector('[name=device]'),
      ios: form.querySelector('[name=ios]'),
      region: form.querySelector('[name=region]'),
      install: form.querySelector('[name=install]'),
      channel: form.querySelector('[name=channel]'),
    };
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const cmpVer = (a, b) => {
      const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
      for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
      }
      return 0;
    };
    function render() {
      if (!data) { out.innerHTML = '<p>兼容性数据暂不可用，请以版本中心与功能条目为准。</p>'; return; }
      const ch = data.channels[fields.channel.value] || data.channels.stable;
      const ios = fields.ios.value;
      const meets = ios && ch.minimumIOS ? cmpVer(ios, ch.minimumIOS) >= 0 : null;
      const lines = [];
      if (meets === true) lines.push(`系统版本 iOS ${ios} 达到${ch.label}清单标注的最低系统 iOS ${ch.minimumIOS}。`);
      else if (meets === false) lines.push(`系统版本 iOS ${ios} 低于${ch.label}清单标注的最低系统 iOS ${ch.minimumIOS}，该通道版本不适用；请勿强行安装。`);
      else lines.push(`${ch.label}最低系统：${ch.minimumIOS ? 'iOS ' + ch.minimumIOS : '未公开'}（以对应版本清单为准）。`);
      lines.push(`推荐版本：${ch.recommendation}`);
      lines.push(`GitHub 发布状态：${ch.releaseState}；OTA 推送状态：${ch.otaState}（两者分开核对，发布不等于已推送）。`);
      if (fields.device.value === 'ipad') lines.push('iPad：功能目录以 iPhone 真机素材为主，iPad 逐项真机验证记录未公开，标注为未验证；布局与能力可用性以 App 内兼容性页读数为准。');
      else lines.push('iPhone：正式版已经过发布方真机验收（见版本发布说明）；但每一项功能并非都在所有机型上逐项验证，单项以功能条目的验证情况为准。');
      if (fields.region.value === 'cn') lines.push('地区（中国大陆）：Apple 智能、Siri AI、eSIM 等能力受地区、账户与服务资格限制，能力开关开启不等于服务必然可用。');
      else if (fields.region.value === 'other') lines.push('地区（其他）：部分能力仍受 Apple 服务地区与账户资格限制，以 App 内就绪检查为准。');
      if (fields.install.value === 'ota') lines.push('安装方式（App 内 OTA）：是否可更新由 App 按已安装构建、iOS 版本、通道与灰度判断；官网不读取设备信息。');
      else if (fields.install.value === 'ipa') lines.push('安装方式（IPA 自行签名）：下载后先核对 SHA-256，再用可信方式为自己的设备签名；不要将测试版直接覆盖正式版。');
      lines.push('硬件条件：eSIM 需要带真实 eUICC 的机型，Apple 智能需要满足 Apple 公布的机型条件；软件开关不能增加不存在的硬件。');
      lines.push('已知限制：功能目录中多数条目标注「未单独真机验证」；不支持、读取失败或校验不通过时应停止操作并保留备份。');
      const verdict = meets === false ? '不适用该通道' : meets === true ? '系统条件满足，功能仍需逐项核对' : '请补齐系统版本后判断';
      out.innerHTML = `<div class="compat-verdict"><strong>${esc(verdict)}</strong><span class="badge soft">数据查询 · 非设备检测</span></div>` +
        `<ul class="compat-list">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` +
        `<p class="compat-src">数据来源：${esc(data.source)}。本页不会读取你的设备型号、系统版本或任何标识；以上结论只依据你选择的条件与公开数据。</p>`;
      const url = new URL(location.href);
      for (const [k, el] of Object.entries(fields)) {
        if (el.value) url.searchParams.set(k, el.value); else url.searchParams.delete(k);
      }
      history.replaceState(null, '', url);
    }
    const params = new URLSearchParams(location.search);
    for (const [k, el] of Object.entries(fields)) {
      const v = params.get(k);
      if (v && [...el.options].some(o => o.value === v)) el.value = v;
      el.addEventListener('change', render);
    }
    form.addEventListener('submit', e => { e.preventDefault(); render(); });
    render();
  }
}

/* Editorial story: one-shot entrance + lazy video + lightbox.
   Everything is in normal flow; nothing is pinned or scrubbed. */
{
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const modules = [...document.querySelectorAll('[data-story-module] .story-inner, .story-hero-inner')];
  if (modules.length && 'IntersectionObserver' in window && !reduced.matches) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('reveal-in'); io.unobserve(en.target); }
    }, { threshold: 0.12 });
    for (const m of modules) { m.classList.add('reveal-init'); io.observe(m); }
  }
  for (const video of document.querySelectorAll('[data-lazy-video]')) {
    let loaded = false;
    const load = () => { if (!loaded) { loaded = true; video.querySelectorAll('source[data-src]').forEach(s => { s.src = s.dataset.src; }); video.load(); } };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting) { load(); if (!reduced.matches && !document.hidden) video.play().catch(() => {}); }
        else if (!video.paused) video.pause();
      }, { threshold: 0.25 }).observe(video);
    } else {
      video.addEventListener('play', load, { once: true });
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden && !video.paused) video.pause(); });
  }
  const dialog = document.querySelector('[data-lightbox-dialog]');
  if (dialog && typeof dialog.showModal === 'function') {
    const img = dialog.querySelector('[data-lightbox-img]');
    const caption = dialog.querySelector('[data-lightbox-caption]');
    const stage = dialog.querySelector('[data-lightbox-stage]');
    let scale = 1, tx = 0, ty = 0;
    const pointers = new Map();
    let startDist = 0, startScale = 1, lastX = 0, lastY = 0;
    const apply = () => { img.style.transform = `translate(${tx}px,${ty}px) scale(${scale})`; };
    const reset = () => { scale = 1; tx = 0; ty = 0; apply(); };
    let opener = null;
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-lightbox]');
      if (!btn) return;
      opener = btn;
      img.src = btn.dataset.full;
      img.alt = btn.dataset.caption || '';
      caption.textContent = btn.dataset.caption || '';
      reset();
      dialog.showModal();
    });
    dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { img.removeAttribute('src'); opener?.focus({ preventScroll: true }); });
    stage.addEventListener('pointerdown', e => {
      stage.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      lastX = e.clientX; lastY = e.clientY;
      if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        startDist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); startScale = scale;
      }
    });
    stage.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) {
        const [p1, p2] = [...pointers.values()];
        const d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
        if (startDist > 0) { scale = Math.min(4, Math.max(1, startScale * d / startDist)); apply(); }
      } else if (scale > 1) {
        tx += e.clientX - lastX; ty += e.clientY - lastY; apply();
      }
      lastX = e.clientX; lastY = e.clientY;
    });
    const endPointer = e => { pointers.delete(e.pointerId); if (scale <= 1) reset(); };
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('dblclick', () => { scale = scale > 1 ? 1 : 2; if (scale === 1) { tx = 0; ty = 0; } apply(); });
    dialog.addEventListener('keydown', e => {
      if (e.key === '+' || e.key === '=') { scale = Math.min(4, scale * 1.25); apply(); }
      else if (e.key === '-') { scale = Math.max(1, scale / 1.25); if (scale === 1) { tx = 0; ty = 0; } apply(); }
      else if (e.key === '0') reset();
    });
  }
}
