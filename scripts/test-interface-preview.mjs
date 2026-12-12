// Browser regression for the non-release development gallery.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { serve } from './serve-local.mjs';

const { chromium } = createRequire(import.meta.url)('playwright-core');
const folder = new URL('../experience/5.6.0/', import.meta.url);
const evidence = JSON.parse(await readFile(new URL('evidence.json', folder), 'utf8'));
assert.match(evidence.commit, /^[0-9a-f]{40}$/);
assert.match(evidence.run, /^https:\/\/github\.com\/fafa888uk\/LilaShift-3\.0\/actions\/runs\/\d+$/);
assert.match(evidence.workflowCommit, /^[0-9a-f]{40}$/);
assert.equal(evidence.version, '5.6.0');
assert.equal(evidence.build, 56000001);
for (const [name, item] of Object.entries(evidence.images)) {
  assert.match(name, /^[a-z-]+$/);
  const bytes = await readFile(new URL('screens/' + name + '.png', folder));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256, name);
  assert.equal(bytes.readUInt32BE(16), item.width, name);
  assert.equal(bytes.readUInt32BE(20), item.height, name);
  assert.equal(item.form, name.startsWith('ipad-') ? 'ipad' : 'iphone');
  assert(item.xctest.length > 0);
  assert(item.source.length > 0);
}
const site = await serve();
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
});
try {
  const src = site.url + 'experience/5.6.0/';
  for (const [width, height] of [[320, 568], [390, 844], [820, 1180], [1440, 1000]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', response => { if (!response.ok()) errors.push(response.url()); });
    await page.route('**/*', route => {
      if (route.request().url().startsWith(site.url)) return route.continue();
      errors.push('Unexpected remote fetch');
      return route.abort();
    });
    await page.goto(src);
    const result = await page.evaluate(async () => {
      const pics = Array.from(document.querySelectorAll('a.shot img'));
      for (const pic of pics) {
        pic.loading = 'eager';
        await pic.decode();
      }
      const pairs = Array.from(document.querySelectorAll('section.pair'));
      return {
        sections: pairs.map(section => section.id),
        parents: pairs.every(section => section.querySelectorAll('img').length === 1),
        ready: pics.every(pic => pic.naturalWidth > 0 && pic.alt.length > 4),
        screens: pics.map(pic => pic.getAttribute('src').split('/').pop().slice(0, -4)),
        pages: [...document.querySelectorAll('nav a')].every(link =>
          document.querySelector(link.hash) && link.offsetWidth >= 44 && link.offsetHeight >= 44),
        navRows: new Set(Array.from(document.querySelectorAll('nav a'), el => el.offsetTop)).size,
        inline: pairs.every(section => {
          const rect = section.querySelector('.shot').getBoundingClientRect();
          return rect.left >= 0 && rect.right <= window.innerWidth;
        }),
        overflow: document.documentElement.scrollWidth - innerWidth,
        body: document.body.innerText,
        publishedDownloads: document.querySelectorAll('a[download],a[href*=".ipa"],a[href*="itms-services"]').length
      };
    });
    assert.deepEqual(result.sections, ['home', 'tools', 'network', 'studio', 'profile']);
    assert(result.parents && result.ready && result.pages && result.inline);
    assert.equal(result.navRows, 1, 'Navigation wrapped at ' + width);
    assert.deepEqual(result.screens.sort(), Object.keys(evidence.images).sort());
    assert(result.overflow <= 1, 'Horizontal overflow at ' + width);
    assert.equal(result.publishedDownloads, 0);
    assert(result.body.includes(evidence.commit) && result.body.includes('模拟器'));
    assert.equal(await page.locator('footer a[target="_blank"]').getAttribute('href'), evidence.run);
    const first = page.locator('#home a.shot');
    await first.click();
    await page.waitForSelector('dialog[open]');
    assert.equal(await page.locator('#view-title').innerText(), '首页');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#view-title').innerText(), '工具');
    assert.equal(await page.locator('[data-position]').innerText(), '2 / ' + result.screens.length);
    const verifyOriginal = async () => {
      const original = await page.locator('dialog [data-original]').getAttribute('href');
      assert.equal(original, await page.locator('dialog img').getAttribute('src'));
      assert(original.startsWith(src + 'screens/'));
      const name = original.split('/').pop().slice(0, -4);
      const response = await page.request.get(original);
      assert.equal(response.status(), 200);
      assert.equal(createHash('sha256').update(await response.body()).digest('hex'), evidence.images[name].sha256);
      await page.locator('dialog img').evaluate(img => img.decode());
      assert(await page.locator('dialog').evaluate(d => d.scrollWidth <= d.clientWidth + 1));
      assert.deepEqual(await page.locator('dialog .tools button, dialog .tools a')
        .evaluateAll(els => els.map(el => el.offsetWidth >= 44 && el.offsetHeight >= 44)),
        [true, true, true, true]);
    };
    await verifyOriginal();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('#view-title').innerText(), '首页');
    await page.keyboard.press('End');
    assert.equal(await page.locator('[data-position]').innerText(), result.screens.length + ' / ' + result.screens.length);
    await verifyOriginal();
    await page.locator('[data-next]').click();
    assert.equal(await page.locator('#view-title').innerText(), '首页');
    await page.locator('[data-prev]').click();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('[data-position]').innerText(), '1 / ' + result.screens.length);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement === document.querySelector('#home a.shot'));
    await page.locator('nav a[href="#details"]').click();
    assert(page.url().endsWith('#details'));
    assert.deepEqual(errors, []);
    console.log(width + 'px', 'images, links, modal controls and keyboard focus passed');
    await page.close();
  }
  const offline = await browser.newPage({
    viewport: { width: 375, height: 812 }, hasTouch: true, offline: true, reducedMotion: 'reduce'
  });
  const requests = [];
  offline.on('request', req => {
    if (!req.url().startsWith('file:')) requests.push(req.url());
  });
  const offlineErrors = [];
  offline.on('pageerror', error => offlineErrors.push(error.message));
  await offline.goto(new URL('index.html', folder).href);
  await offline.locator('#home a.shot').tap();
  await offline.waitForSelector('dialog[open]');
  const pages = await offline.locator('a.shot img').evaluateAll(images =>
    images.map(img => [img.src, img.alt]));
  assert.equal(pages.length, Object.keys(evidence.images).length);
  for (let [file, alt] of pages) {
    const current = await offline.locator('dialog img').evaluate(async img => {
      await img.decode();
      return [img.src, img.alt, img.naturalWidth, img.naturalHeight];
    });
    const key = file.split('/').pop().slice(0, -4);
    const original = evidence.images[key];
    assert.deepEqual(current, [file, alt, original.width, original.height]);
    assert.equal(await offline.locator('dialog a[data-original]').getAttribute('href'), file);
    await offline.locator('button[data-next]').tap();
  }
  assert.equal(await offline.locator('#view-title').innerText(), '首页');
  await offline.locator('[data-close]').tap();
  await offline.waitForFunction(() => document.activeElement === document.querySelector('#home a.shot'));
  assert.deepEqual(requests, []);
  assert.deepEqual(offlineErrors, []);
  await offline.close();
  console.log('Offline file preview, 375px touch navigation and all full-resolution images passed');
} finally {
  await browser.close();
  await site.close();
}
