// Aurora Web 3.0 acceptance tests (Playwright, local static server).
// Covers: 11 viewport widths x key pages (overflow, console/page errors,
// single h1), removal of the pinned showroom (no scrub zone, no sticky
// stage), the 14-act home order, highlights rail, AI/eSIM tab linkage,
// network topology interaction, five-tab app preview, FAQ search and
// category filter, feature detail pages, guide search, theme toggle,
// reduced motion, touch targets, OTA/version truthfulness, and lab
// performance (LCP/CLS) — lab numbers are software-rendered sandbox
// figures, NOT real-device results.
import { chromium } from '/home/hatch/workspace/tools/omniroute/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url).pathname;
const total = JSON.parse(readFileSync(root + 'features.json', 'utf8')).features.length;
const server = spawn('python3', ['-m', 'http.server', '8937', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));
const exe = ['/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'].find(p => existsSync(p));
const browser = await chromium.launch({ executablePath: exe });
const B = 'http://127.0.0.1:8937';
let failures = 0;
const check = (name, fn) => { try { fn(); console.log('ok -', name); } catch (e) { failures++; console.error('FAIL -', name, e.message); } };

const widths = [320, 375, 390, 402, 430, 440, 768, 1024, 1440, 1920, 2560];
const pages = ['/', '/ota/', '/downloads/', '/guide/', '/experience/', '/changelog/', '/help/', '/compatibility/', '/features/0/', '/features/' + (total - 1) + '/'];
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  for (const p of pages) {
    await page.goto(B + p, { waitUntil: 'load' });
    const m = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      h1: document.querySelectorAll('h1').length,
    }));
    check(`w${w} ${p} no overflow`, () => assert.ok(m.overflow <= 1, `overflow ${m.overflow}px`));
    check(`w${w} ${p} single h1`, () => assert.equal(m.h1, 1));
  }
  check(`w${w} no page errors`, () => assert.deepEqual(errors, []));
  await ctx.close();
}

/* Home: pinned showroom gone, 14 acts in order, normal flow. */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const acts = ['highlights', 'intelligence', 'esim', 'network', 'engine', 'tools', 'create', 'security', 'app-preview', 'versions', 'features', 'signing', 'help', 'community'];
    const pos = acts.map(id => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : -1; });
    const sticky = [...document.querySelectorAll('main *')].filter(el => getComputedStyle(el).position === 'sticky').length;
    return {
      scrub: document.querySelectorAll('[data-scrub-zone],[data-showroom],.scrub-stage').length,
      pos, sticky,
      heroDevices: document.querySelectorAll('.v5-hero .device-shell').length,
      height: document.documentElement.scrollHeight,
    };
  });
  check('no scrub/showroom stage anywhere on home', () => assert.equal(m.scrub, 0));
  check('no sticky elements inside main', () => assert.equal(m.sticky, 0));
  check('hero shows three staggered devices', () => assert.equal(m.heroDevices, 3));
  check('all 14 acts present', () => assert.ok(m.pos.every(p => p >= 0), JSON.stringify(m.pos)));
  check('acts in directive order', () => assert.ok(m.pos.every((p, i) => i === 0 || p > m.pos[i - 1]), JSON.stringify(m.pos)));
  console.log('info - desktop home height', m.height);
  await ctx.close();
}

/* Interactions: rail, AI tabs, topology, preview tabs */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const rail = await page.evaluate(() => { const r = document.querySelector('[data-rail]'); return { sw: r.scrollWidth, cw: r.clientWidth, cards: r.querySelectorAll('.rail-card').length }; });
  check('rail has 7 cards and overflows horizontally', () => { assert.equal(rail.cards, 7); assert.ok(rail.sw > rail.cw); });
  const before = await page.evaluate(() => document.querySelector('[data-rail]').scrollLeft);
  await page.click('[data-rail-next]');
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => document.querySelector('[data-rail]').scrollLeft);
  check('rail next button scrolls', () => assert.ok(after > before, `${before} -> ${after}`));

  await page.click('[data-ai-tab="2"]');
  await page.waitForTimeout(200);
  const ai = await page.evaluate(() => ({ sel: document.querySelector('[data-ai-tab="2"]').getAttribute('aria-selected'), visible: !document.querySelector('[data-ai-panel="2"]').hidden, first: !document.querySelector('[data-ai-panel="0"]').hidden }));
  check('AI tab switches panel', () => { assert.equal(ai.sel, 'true'); assert.ok(ai.visible); assert.equal(ai.first, false); });

  await page.click('[data-net-node="dns"]');
  await page.waitForTimeout(200);
  const net = await page.evaluate(() => document.querySelector('[data-net-panel] h3').textContent);
  check('topology click updates panel', () => assert.equal(net, 'DNS 检测'));

  await page.click('[data-flow-step="3"]');
  const flow = await page.evaluate(() => !document.querySelector('[data-flow-panel="3"]').hidden);
  check('engine flow step switches panel', () => assert.ok(flow));

  await page.click('[data-preview-tab="network"]');
  await page.waitForTimeout(200);
  const pv = await page.evaluate(() => ({ src: document.querySelector('.preview-device .device-shot').getAttribute('src'), panel: !document.querySelector('[data-preview-panel="network"]').hidden }));
  check('preview tab switches screenshot + panel', () => { assert.match(pv.src, /tab-network\.webp/); assert.ok(pv.panel); });
  await ctx.close();
}

/* Mobile: static vertical flow, no fixed device, tabs usable */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => ({
    scrub: document.querySelectorAll('[data-scrub-zone],[data-showroom]').length,
    backHidden: getComputedStyle(document.querySelector('.v5-device-left')).display === 'none',
    height: document.documentElement.scrollHeight,
  }));
  check('mobile has no scrub stage', () => assert.equal(m.scrub, 0));
  check('mobile hero keeps only the main device', () => assert.ok(m.backHidden));
  console.log('info - mobile home height', m.height);
  const small = await page.evaluate(() => [...document.querySelectorAll('a,button,input,select,summary')]
    .filter(el => el.offsetParent !== null)
    .map(el => ({ tag: el.tagName, cls: String(el.className).slice(0, 30), r: el.getBoundingClientRect() }))
    .filter(x => x.r.width > 0 && (x.r.height < 43 || (x.r.width < 43 && x.tag === 'BUTTON')))
    .slice(0, 12));
  console.log('info - small touch targets (first 12):', JSON.stringify(small.map(x => `${x.tag}.${x.cls} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`)));
  await ctx.close();
}

/* Guide search + filter with dynamic total */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/guide/', { waitUntil: 'load' });
  await page.fill('#guide-query', 'eSIM');
  await page.waitForTimeout(350);
  const count = await page.evaluate(() => document.querySelector('#guide-count').textContent);
  check('guide search narrows results', () => assert.match(count, /[1-9]\d* 项/));
  const shown = await page.evaluate(() => [...document.querySelectorAll('[data-feature]')].filter(el => !el.hidden && el.offsetParent !== null).length);
  check('guide search shows < total', () => assert.ok(shown < total, `${shown} < ${total}`));
  await page.click('#guide-clear');
  await page.waitForTimeout(300);
  const all = await page.evaluate(() => document.querySelector('#guide-count').textContent);
  check('guide clear restores total', () => assert.ok(all.includes(String(total)), all));
  await ctx.close();
}

/* FAQ search + category filter */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/help/', { waitUntil: 'load' });
  await page.fill('#faq-query', 'eSIM');
  await page.waitForTimeout(250);
  const m = await page.evaluate(() => ({
    visible: [...document.querySelectorAll('[data-faq-item]')].filter(el => !el.hidden).length,
    count: document.querySelector('#faq-count').textContent,
  }));
  check('FAQ search narrows to the eSIM item', () => { assert.equal(m.visible, 1); assert.match(m.count, /1 条/); });
  await page.fill('#faq-query', '');
  await page.click('[data-faq-cat="安装与签名"]');
  await page.waitForTimeout(250);
  const c = await page.evaluate(() => [...document.querySelectorAll('[data-faq-item]')].filter(el => !el.hidden).length);
  check('FAQ category filter works', () => assert.equal(c, 2));
  await ctx.close();
}

/* Feature detail page carries the full field set */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/features/0/', { waitUntil: 'load' });
  const t = await page.evaluate(() => document.body.innerText);
  check('feature page has purpose/conditions/verification', () => {
    assert.match(t, /用途/); assert.match(t, /适用条件/); assert.match(t, /验证依据/); assert.match(t, /恢复方法/);
  });
  await ctx.close();
}

/* Theme toggle + reduced motion */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.click('[data-theme-toggle]');
  const t = await page.evaluate(() => document.documentElement.dataset.theme || 'system');
  check('theme toggle sets explicit theme', () => assert.ok(['light', 'dark'].includes(t)));
  await ctx.close();
  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const rp = await rm.newPage();
  await rp.goto(B + '/', { waitUntil: 'load' });
  await rp.waitForTimeout(400);
  const op = await rp.evaluate(() => getComputedStyle(document.querySelector('#network')).opacity);
  check('reduced motion keeps acts fully visible', () => assert.equal(op, '1'));
  await rm.close();
}

/* Data truthfulness on rendered pages */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/ota/', { waitUntil: 'load' });
  const otaText = await page.evaluate(() => document.body.innerText);
  check('OTA page shows aurora-stable 55000020 pushed', () => {
    assert.match(otaText, /Aurora Stable/); assert.match(otaText, /55000020/); assert.match(otaText, /OTA 已推送/);
  });
  await page.goto(B + '/downloads/', { waitUntil: 'load' });
  const dlText = await page.evaluate(() => document.body.innerText);
  check('downloads distinguish GitHub release vs OTA push', () => {
    assert.match(dlText, /537bef92b61a7cbda1fd5f0cf4ea6c19cfe0a0aa8db9027e76035e829b3a3f69/);
    assert.match(dlText, /已推送 · Aurora Stable/);
    assert.match(dlText, /需重新签名/);
  });
  await page.goto(B + '/', { waitUntil: 'load' });
  const homeText = await page.evaluate(() => document.body.innerText);
  check('home states network truthfully (VPN 未设定, no fake connection)', () => {
    assert.match(homeText, /未设定/); assert.match(homeText, /交互示意/); assert.match(homeText, /官网演示/);
  });
  check('home feature count is data-driven', () => assert.ok(homeText.includes(total + ' 项'), `total ${total}`));
  await ctx.close();
}

/* Lab performance (software rendering; not real-device figures) */
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page.waitForTimeout(800);
  const perf = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3) }));
  console.log(`info - lab perf ${name}: LCP ${perf.lcp}ms CLS ${perf.cls} (sandbox software rendering)`);
  check(`lab ${name} LCP <= 2500ms`, () => assert.ok(perf.lcp <= 2500, `LCP ${perf.lcp}`));
  check(`lab ${name} CLS <= 0.1`, () => assert.ok(perf.cls <= 0.1, `CLS ${perf.cls}`));
  await ctx.close();
}

await browser.close();
server.kill();
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log('\nAll Aurora Web 3.0 acceptance checks passed.');
