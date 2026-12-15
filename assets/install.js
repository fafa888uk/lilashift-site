// Match the unmodified download only. Never send, execute or persist the selected file.
const panel = document.querySelector('[data-ipa-check]');
if (panel && globalThis.crypto?.subtle && globalThis.File?.prototype.arrayBuffer) {
  const input = panel.querySelector('input');
  const status = panel.querySelector('[role="status"]');
  const bytes = Number(panel.dataset.bytes);
  const expected = panel.dataset.sha256.toLowerCase();
  const report = (result, text) => {
    status.dataset.result = result;
    status.textContent = text;
  };
  let selection = 0;
  input.addEventListener('change', async () => {
    const current = ++selection;
    const file = input.files[0];
    if (!file) return report('', '');
    if (!/\.ipa$/i.test(file.name)) return report('error', '请选择从官网下载的原始 .ipa 文件。');
    if (file.size !== bytes) return report('error', '大小不符。请确认选的是当前正式版、尚未签名的完整 IPA，暂时不要安装。');
    report('pending', '正在本机校验 SHA-256…');
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      if (current !== selection) return;
      const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      if (actual === expected) report('match', '文件大小与 SHA-256 均与当前正式版一致。下一步是签名安装。');
      else report('error', 'SHA-256 不一致。请停止安装，从下载中心重新获取原始 IPA。');
    } catch {
      if (current === selection) report('error', '浏览器无法完成校验。请重新选取文件，或在电脑上核对 SHA-256。');
    }
  });
  panel.hidden = false;
}
