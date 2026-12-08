// Aurora Web 2.0 acceptance tests (Playwright, local static server).
// Covers: 12 viewport widths x key pages (overflow, console/page errors,
// single h1), desktop scrub sync, mobile static mode, guide search,
// theme toggle, reduced motion, touch targets, OTA/version truthfulness,
// and lab performance (LCP/CLS) — lab numbers are software-rendered
// sandbox figures, NOT real-device results.
import { chromium } from '/home/hatch/workspace/tools/omniroute/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url).pathname;
const server = spawn('python3', ['-m', 'http.server', '8937', '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));
const exe = ['/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'].find(p => existsSync(p));
const browser = await chromium.launch({ executablePath: exe });
const B = 'http://127.0.0.1:8937';
let failures = 0;
const check = (name, fn) => { try { fn(); console.log('ok -', name); } catch (e) { failures++; console.error('FAIL -', name, e.message); } };

const widths = [320, 375, 390, 402, 430, 440, 768, 1024, 1280, 1440, 1920, 2560];
const pages = ['/', '/ota/', '/downloads/', '/guide/', '/experience/', '/changelog/', '/help/', '/compatibility/'];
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

/* Desktop scrub: one short zone, state follows scroll. */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const zone = await page.evaluate(() => {
    const z = document.querySelector('[data-scrub-zone]');
    const tour = document.querySelector('[data-showroom]');
    return { scrub: tour.hasAttribute('data-scrub'), h: z.getBoundingClientRect().height + scrollY - z.getBoundingClientRect().top ? z.offsetHeight : 0, vh: innerHeight };
  });
  check('desktop scrub active', () => assert.ok(zone.scrub));
  check('desktop scrub zone <= 280svh', () => assert.ok(zone.h / zone.vh <= 2.8, `${(zone.h / zone.vh).toFixed(2)}svh`));
  await page.evaluate(() => document.querySelector('[data-scrub-zone]').scrollIntoView());
  await page.waitForTimeout(400);
  const beat0 = await page.evaluate(() => document.querySelector('[data-showroom]').dataset.scene);
  await page.evaluate(() => window.scrollBy(0, innerHeight * 1.2));
  await page.waitForTimeout(500);
  const beat1 = await page.evaluate(() => document.querySelector('[data-showroom]').dataset.scene);
  check('scroll advances beat', () => assert.notEqual(beat0, beat1));
  const cap = await page.evaluate(() => ({
    caption: document.querySelector('[data-showroom-caption]').textContent,
    idx: document.querySelector('[data-showroom]').dataset.scene,
    label: document.querySelectorAll('.showroom-chapter')[+document.querySelector('[data-showroom]').dataset.scene].dataset.chapterLabel,
  }));
  check('caption matches beat', () => assert.equal(cap.caption, cap.label));
  await ctx.close();
}

/* Mobile: static vertical flow, no pinning. */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const tour = document.querySelector('[data-showroom]');
    const scrub = document.querySelector('[data-scrub-zone]');
    const shot = document.querySelector('.chapter-shot img');
    return {
      staticMode: tour.hasAttribute('data-static'), scrubMode: tour.hasAttribute('data-scrub'),
      scrubVisible: scrub.offsetParent !== null && getComputedStyle(scrub).display !== 'none',
      shotVisible: Boolean(shot && shot.offsetParent !== null),
      height: document.documentElement.scrollHeight,
    };
  });
  check('mobile static mode', () => assert.ok(m.staticMode && !m.scrubMode));
  check('mobile scrub stage hidden', () => assert.equal(m.scrubVisible, false));
  check('mobile chapters carry screenshots', () => assert.ok(m.shotVisible));
  check('mobile page height < 21000px (content-grown, zero pinned travel)', () => assert.ok(m.height < 21000, `${m.height}`));
  console.log('info - mobile home height', m.height);
  /* Touch targets on key controls */
  const small = await page.evaluate(() => [...document.querySelectorAll('a,button,input,select,summary')]
    .filter(el => el.offsetParent !== null)
    .map(el => ({ tag: el.tagName, cls: el.className && el.className.baseVal !== undefined ? '' : String(el.className).slice(0, 30), r: el.getBoundingClientRect() }))
    .filter(x => x.r.width > 0 && (x.r.height < 43 || x.r.width < 43 && x.tag === 'BUTTON'))
    .slice(0, 12));
  console.log('info - small touch targets (first 12):', JSON.stringify(small.map(x => `${x.tag}.${x.cls} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`)));
  await ctx.close();
}

/* Guide search + filter */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/guide/', { waitUntil: 'load' });
  await page.fill('#guide-query', 'eSIM');
  await page.waitForTimeout(350);
  const count = await page.evaluate(() => document.querySelector('#guide-count').textContent);
  check('guide search narrows results', () => assert.match(count, /[1-9]\d* 项/));
  const total = await page.evaluate(() => [...document.querySelectorAll('[data-feature]')].filter(el => !el.hidden && el.offsetParent !== null).length);
  check('guide search shows < 91', () => assert.ok(total < 91, `${total}`));
  await page.click('#guide-clear');
  await page.waitForTimeout(300);
  const all = await page.evaluate(() => document.querySelector('#guide-count').textContent);
  check('guide clear restores 91', () => assert.match(all, /91/));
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
  const hasScrub = await rp.evaluate(() => document.querySelector('[data-showroom]').hasAttribute('data-scrub'));
  check('reduced motion disables scrub', () => assert.equal(hasScrub, false));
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
  check(`lab ${name} CLS <= 0.1`, () => assert.ok(perf.cls <= 0.1, `CLS ${perf.cls}`));
  await ctx.close();
}

await browser.close();
server.kill();
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log('\nAll Aurora Web acceptance checks passed.');
