// 官方社群：首次访问邀请弹窗 + 社群页「点击申请加入 / 保存二维码 / 打开微信」。
// joinUrl 是群二维码解码出的入群申请链接，与二维码同为 7 天有效，换二维码时必须同步更新 data/community.json 的 joinUrl。
// 二维码配置来自 data/community.json（构建时嵌入页面），弹窗与社群页共用同一份。
// 展示记录只存 localStorage 的固定键，换二维码、改版都不会重置，老用户不会被重复打扰。
const SEEN_KEY = 'lilashift_community_popup_seen';
const configEl = document.getElementById('lilashift-community-config');
let config = null;
try { config = JSON.parse(configEl?.textContent || 'null'); } catch { config = null; }
const qrImage = typeof config?.qrImage === 'string' && config.qrImage.startsWith('/assets/') ? config.qrImage : null;
const joinUrl = /^https:\/\/weixin\.qq\.com\/g\/[\w-]+$/.test(config?.joinUrl || '') ? config.joinUrl : null;
const expiresAt = Date.parse(config?.qrExpiresAt || '');
const qrExpired = () => !qrImage || !Number.isFinite(expiresAt) || Date.now() >= expiresAt;
const isCommunityPage = /\/community\/(index\.html)?$/.test(location.pathname);
const inWeChat = /MicroMessenger/i.test(navigator.userAgent);
const isTouchDevice = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

// 维护提醒：二维码临近过期或已过期时在控制台提示，不打扰访客。
if (Number.isFinite(expiresAt) && expiresAt - Date.now() < 48 * 3600 * 1000) {
  console.warn('[紫序官网] 官方社群二维码%s（%s），请更新 data/community.json 与二维码图片。',
    qrExpired() ? '已过期，弹窗已停用' : '将在 48 小时内过期', config?.qrExpiresLabel || config?.qrExpiresAt);
}

function storageWorks() {
  try {
    const probe = SEEN_KEY + '__probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    return true;
  } catch { return false; }
}
const canStore = storageWorks();
const hasSeen = () => { try { return canStore && localStorage.getItem(SEEN_KEY) !== null; } catch { return true; } };
function markSeen(source) {
  try { localStorage.setItem(SEEN_KEY, JSON.stringify({ seenAt: new Date().toISOString(), source })); } catch { /* 存储不可用时静默 */ }
}

const WECHAT_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
  + '<path d="M8.7 4.2C4.9 4.2 1.8 6.9 1.8 10.2c0 1.9 1 3.6 2.7 4.7L3.9 17l2.5-1.3c.7.2 1.5.3 2.3.3.3 0 .7 0 1-.1-.2-.5-.3-1-.3-1.6 0-3.2 3-5.8 6.7-5.8.4 0 .8 0 1.2.1C16.2 5.9 12.8 4.2 8.7 4.2Z"/>'
  + '<path d="M22.2 14.6c0-3-2.8-5.4-6.2-5.4s-6.2 2.4-6.2 5.4 2.8 5.4 6.2 5.4c.7 0 1.4-.1 2-.3l2.1 1.1-.5-1.9c1.6-1 2.6-2.5 2.6-4.3Z"/>'
  + '<circle cx="6.4" cy="9.3" r="1" fill="#07c160"/><circle cx="11.2" cy="9.3" r="1" fill="#07c160"/>'
  + '<circle cx="13.9" cy="13.9" r=".9" fill="#07c160"/><circle cx="18.3" cy="13.9" r=".9" fill="#07c160"/></svg>';

function hintText() {
  if (inWeChat) return '点「点击申请加入」跳到微信入群申请页；也可以长按上方二维码，选择「识别图中二维码」。';
  if (isTouchDevice) return '点「点击申请加入」会复制入群链接并打开微信，粘贴到任意聊天后点链接即可申请；也可以保存群二维码后用微信「扫一扫」从相册识别。';
  return '用手机微信扫一扫上方二维码，或在手机上打开本页点「点击申请加入」。';
}

// 保存二维码：转成照片格式（JPG）。手机打开照片视图长按直存相册，电脑直接下载照片文件。
async function qrPhotoFile() {
  const img = new Image();
  await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = qrImage; });
  const scale = Math.max(1, Math.round(1080 / img.naturalWidth));
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth * scale;
  canvas.height = img.naturalHeight * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false; // 整数倍放大，二维码模块保持锐利
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
  if (!blob) throw new Error('jpeg encode failed');
  return new File([blob], 'lilashift-official-group-qr.jpg', { type: 'image/jpeg' });
}
// iOS 不允许网页直接写入相册：打开二维码照片视图，长按图片选「存储到照片」即直存相册。
function showPhotoView(file, status) {
  const url = URL.createObjectURL(file);
  const dialog = document.createElement('dialog');
  dialog.className = 'community-popup community-photo-view';
  dialog.setAttribute('aria-labelledby', 'community-photo-title');
  dialog.tabIndex = -1;
  dialog.innerHTML = `
    <div class="community-popup-card">
      <button class="community-popup-close" type="button" data-photo-close aria-label="关闭">✕</button>
      <h2 id="community-photo-title">保存到相册</h2>
      <p class="community-popup-sub">长按下方二维码图片，选择「存储到照片」，即可直接保存到手机相册。</p>
      <img class="community-photo-img" alt="紫序 LilaShift 官方交流群微信群二维码照片">
      <div class="community-actions">
        <button class="community-btn community-btn-wechat" type="button" data-photo-open>${WECHAT_ICON}打开微信</button>
        <button class="community-btn community-btn-continue" type="button" data-photo-close>完成</button>
      </div>
      <p class="community-status" data-photo-status aria-live="polite"></p>
    </div>`;
  dialog.querySelector('.community-photo-img').src = url;
  document.body.append(dialog);
  const photoStatus = dialog.querySelector('[data-photo-status]');
  dialog.querySelector('[data-photo-open]').addEventListener('click', () => openWeChat(photoStatus));
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    dialog.classList.remove('is-open');
    dialog.classList.add('is-closing');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { dialog.close(); dialog.remove(); URL.revokeObjectURL(url); }, reduced ? 0 : 300);
    if (status) status.textContent = '保存到相册后，打开微信「扫一扫」，从相册选择这张二维码即可加入。';
  };
  dialog.addEventListener('click', e => {
    if (e.target.closest('[data-photo-close]')) close();
    else if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  });
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.showModal();
  requestAnimationFrame(() => dialog.classList.add('is-open'));
  dialog.focus({ preventScroll: true });
}
async function saveQr(status) {
  if (qrExpired()) { status.textContent = '二维码已过期，正在更新，请稍后再来。'; return; }
  try {
    const file = await qrPhotoFile();
    if (isTouchDevice) { showPhotoView(file, status); return; }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = file.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    status.textContent = '二维码照片已开始保存。保存后打开微信「扫一扫」，从相册识别即可加入。';
  } catch (err) {
    if (err?.name === 'AbortError') return;
    status.textContent = '保存失败，可以长按二维码保存，或截图后用微信扫一扫识别。';
  }
}

// 打开微信：仅由用户点击触发；唤起失败时保留二维码与手动说明，不误报已加群。
function openWeChat(status) {
  status.textContent = '正在尝试打开微信。打开后请选择「扫一扫」，从相册识别已保存的二维码。';
  let leftPage = false;
  const onHide = () => { if (document.visibilityState === 'hidden') leftPage = true; };
  document.addEventListener('visibilitychange', onHide);
  setTimeout(() => {
    document.removeEventListener('visibilitychange', onHide);
    if (!leftPage && document.visibilityState === 'visible') {
      status.textContent = '没有打开微信也没关系：先点「保存二维码」，再手动打开微信「扫一扫」，从相册识别即可加入。';
    }
  }, 1800);
  location.href = 'weixin://';
}

// 给一组按钮（弹窗或社群页）接上行为，并按环境调整显隐与提示。
function wireActions(root) {
  const status = root.querySelector('[data-community-status]');
  const joinBtn = root.querySelector('[data-community-join]');
  const saveBtn = root.querySelector('[data-community-save]');
  const openBtn = root.querySelector('[data-community-open]');
  if (joinBtn) {
    if (joinUrl && !qrExpired()) joinBtn.href = joinUrl;
    else { joinBtn.removeAttribute('href'); joinBtn.setAttribute('aria-disabled', 'true'); }
  }
  const hint = root.querySelector('[data-community-hint]');
  if (hint) hint.textContent = hintText();
  if (inWeChat) { saveBtn?.remove(); openBtn?.remove(); }
  else if (!isTouchDevice) openBtn?.remove(); // 电脑端直接扫码，不需要唤起微信
  saveBtn?.addEventListener('click', () => saveQr(status));
  openBtn?.addEventListener('click', () => openWeChat(status));
  // 微信外直接打开入群链接会被系统跳到应用商店：改为复制链接并唤起微信，粘贴到聊天点链接申请。
  // 同步复制优先，保住点击手势再唤起微信；复制失败也绝不跳原链接（那正是跳商店的路径），
  // 改为把链接显示出来供长按复制。链接过期后不复制死链接。
  const copySync = text => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.readOnly = true;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      document.body.append(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length); // iOS 需要显式选区
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  };
  if (joinBtn && joinUrl && !inWeChat && isTouchDevice) {
    joinBtn.addEventListener('click', async e => {
      e.preventDefault();
      if (qrExpired()) {
        if (status) status.textContent = '当前申请链接已过期，正在更新，请稍后再来。';
        return;
      }
      let copied = copySync(joinUrl);
      if (!copied && navigator.clipboard?.writeText) {
        try { await navigator.clipboard.writeText(joinUrl); copied = true; } catch { /* 落到下方手动复制 */ }
      }
      if (!copied) {
        if (status) status.textContent = '自动复制失败。长按复制入群链接，粘贴到微信任意聊天后点链接即可申请：' + joinUrl;
        return;
      }
      if (status) status.textContent = '入群链接已复制，正在打开微信。粘贴到任意聊天，点链接即可申请加入。';
      location.href = 'weixin://';
    });
  }
  return { status, joinBtn, saveBtn, openBtn };
}

// 社群页：主动访问即记录已看过社群内容；过期或加载失败时给出明确状态。
function enhanceCommunityPage() {
  markSeen('community-page');
  const section = document.querySelector('[data-community-page]');
  if (!section) return;
  const { joinBtn, saveBtn, openBtn } = wireActions(section);
  const img = section.querySelector('[data-community-qr]');
  const expiredBox = section.querySelector('[data-community-expired]');
  const showUnavailable = () => {
    if (img) img.hidden = true;
    if (expiredBox) expiredBox.hidden = false;
    for (const b of [saveBtn, openBtn]) if (b) b.disabled = true;
    if (joinBtn) { joinBtn.removeAttribute('href'); joinBtn.setAttribute('aria-disabled', 'true'); }
  };
  if (qrExpired()) showUnavailable();
  else if (img) {
    img.addEventListener('error', showUnavailable);
    if (img.complete && img.naturalWidth === 0) showUnavailable();
  }
}

function buildPopup() {
  const dialog = document.createElement('dialog');
  dialog.className = 'community-popup';
  dialog.setAttribute('aria-labelledby', 'community-popup-title');
  dialog.setAttribute('aria-describedby', 'community-popup-sub');
  dialog.tabIndex = -1;
  dialog.innerHTML = `
    <div class="community-popup-card">
      <button class="community-popup-close" type="button" data-community-close aria-label="关闭">✕</button>
      <img class="community-popup-logo" src="/assets/lila-icon.webp" width="54" height="54" alt="">
      <h2 id="community-popup-title">加入紫序官方交流群</h2>
      <p class="community-popup-sub" id="community-popup-sub">第一时间获取版本更新、安装教程与使用帮助，和更多紫序用户一起交流。</p>
      <img class="community-popup-qr" data-community-qr alt="紫序 LilaShift 官方交流群微信群二维码">
      <p class="community-popup-hint" data-community-hint></p>
      <div class="community-actions">
        <a class="community-btn community-btn-join" data-community-join>${WECHAT_ICON}点击申请加入</a>
        <button class="community-btn community-btn-save" type="button" data-community-save>保存二维码</button>
        <button class="community-btn community-btn-wechat" type="button" data-community-open>${WECHAT_ICON}打开微信</button>
        <button class="community-btn community-btn-continue" type="button" data-community-close>继续浏览</button>
      </div>
      <p class="community-status" data-community-status aria-live="polite"></p>
      <p class="community-popup-foot">随时可通过顶部「官方社群」再次进入。</p>
    </div>`;
  dialog.querySelector('[data-community-qr]').src = qrImage;
  return dialog;
}

let popupDialog = null;
let popupInteracted = false;

function showPopup() {
  return new Promise(resolve => {
    const previousFocus = document.activeElement;
    const dialog = buildPopup();
    popupDialog = dialog;
    popupInteracted = false;
    document.body.append(dialog);
    wireActions(dialog);
    document.body.classList.add('community-scroll-lock');
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      dialog.classList.remove('is-open');
      dialog.classList.add('is-closing');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => {
        dialog.close();
        dialog.remove();
        document.body.classList.remove('community-scroll-lock');
        if (popupDialog === dialog) popupDialog = null;
        if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
        resolve();
      }, reduced ? 0 : 300);
    };
    dialog.__communityClose = close;
    dialog.addEventListener('click', e => {
      popupInteracted = true;
      if (e.target.closest('[data-community-close]')) close();
      else if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
      }
    });
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); }); // Esc
    dialog.showModal();
    markSeen('popup'); // 成功展示后立即记录，之后任何页面都不再自动弹出
    requestAnimationFrame(() => dialog.classList.add('is-open'));
    dialog.focus({ preventScroll: true }); // 焦点进弹窗，Tab 依次到关闭/保存/打开微信/继续浏览
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
function preloadQr() {
  return new Promise(resolve => {
    const img = new Image();
    const timer = setTimeout(() => resolve(false), 8000);
    img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0); };
    img.onerror = () => { clearTimeout(timer); resolve(false); };
    img.src = qrImage;
  });
}
const otherOverlayOpen = () => Boolean(document.querySelector('dialog[open], #main-nav[data-open]'));

async function maybeShowPopup() {
  // 存储不可用时不自动弹，避免每次访问都打扰；顶部「官方社群」入口始终可用。
  if (!canStore || hasSeen() || qrExpired()) return;
  await sleep(800); // 首屏正常显示约 800 毫秒后再展示
  if (hasSeen() || qrExpired()) return;
  if (!(await preloadQr())) return; // 二维码没加载成功就不展示、也不记录
  // 等其他弹窗/导航菜单关闭、页面可见后再弹，最多等 90 秒。
  for (let waited = 0; waited < 90000; waited += 400) {
    if (hasSeen() || qrExpired()) return;
    if (document.visibilityState === 'visible' && !otherOverlayOpen()) break;
    await sleep(400);
  }
  if (document.visibilityState !== 'visible' || otherOverlayOpen() || hasSeen() || qrExpired()) return;
  const attempt = async () => {
    if (hasSeen() || qrExpired() || otherOverlayOpen()) return;
    await showPopup();
  };
  // 多标签页：用 Web Locks 抢占，只有一个标签页能展示；不支持时靠同步记录 + storage 事件兜底。
  if (navigator.locks?.request) {
    await navigator.locks.request('lilashift-community-popup', { ifAvailable: true }, async lock => {
      if (lock) await attempt();
    }).catch(() => attempt());
  } else {
    await attempt();
  }
}

// 其他标签页已展示时，本页不再弹；若本页刚弹出且用户还没操作，自动收起避免重复。
addEventListener('storage', e => {
  if (e.key !== SEEN_KEY || !e.newValue) return;
  if (popupDialog?.open && !popupInteracted) popupDialog.__communityClose?.();
});

if (isCommunityPage) enhanceCommunityPage();
else maybeShowPopup();
