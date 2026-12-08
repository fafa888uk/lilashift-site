// Aurora Web 4.0 desktop + emulated touch regression (real Safari is a separate release gate).
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { serve } from './serve-local.mjs';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core');
const total=JSON.parse(readFileSync(new URL('../features.json',import.meta.url),'utf8')).features.length;
const data=JSON.parse(readFileSync(new URL('../data/releases.json',import.meta.url),'utf8'));
const server=await serve();
const B=server.url.slice(0,-1);
const browser=await chromium.launch({executablePath:process.env.BROWSER_EXE});
try {
let failures = 0;
const check = (name, fn) => { try { fn(); console.log('ok -', name); } catch (e) { failures++; console.error('FAIL -', name, e.message); } };

const widths = [320, 375, 390, 402, 430, 440, 768, 1024, 1440, 1920, 2560, 3840];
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

/* Desktop: ordered chapters, bounded Sticky run and direct reverse/fast seeking. */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  await page.goto(B+'/');
  const ids=['highlights','story-title','features','app-preview','versions','help'];
  const positions=await page.evaluate(ids=>ids.map(id=>document.getElementById(id).getBoundingClientRect().top+scrollY),ids);
  check('six sections after the hero are correctly ordered',()=>assert.ok(positions.every((p,i)=>i===0||p>positions[i-1])));
  const metrics=await page.locator('[data-story]').evaluate(run=>{
    const stage=run.querySelector('[data-story-stage]');
    return {top:run.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(stage).top),range:run.offsetHeight-stage.offsetHeight,position:getComputedStyle(stage).position,scenes:[...run.querySelectorAll('[data-scene]')].map(x=>x.dataset.scene)};
  });
  check('short single Sticky story with eight scenes',()=>{assert.equal(metrics.position,'sticky');assert.ok(metrics.range>0&&metrics.range<=900);assert.equal(metrics.scenes.length,8);});
  for(const i of [0,1,2,3,4,5,6,7,2,6,0]){
    await page.locator('[data-story]').evaluate((run,i)=>{const stage=run.querySelector('[data-story-stage]');scrollTo({top:run.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(stage).top)+(run.offsetHeight-stage.offsetHeight)*(i+.5)/8,behavior:'instant'});},i);
    try{
      await page.waitForFunction(key=>document.querySelector('[data-story]').dataset.scene===key,metrics.scenes[i],{timeout:3000});
      const snapshot=await page.evaluate(()=>{
        const run=document.querySelector('[data-story]'),scene=run.querySelector('[data-active]');
        return {key:scene.dataset.scene,title:scene.querySelector('h3').textContent,art:!!scene.querySelector('img,.esim-card-art'),light:getComputedStyle(scene).getPropertyValue('--scene-light').trim(),nav:run.querySelector('[aria-current=step]').textContent,progress:run.querySelector('[data-story-progress]').textContent,count:run.querySelectorAll('[data-active]').length,visible:[...run.querySelectorAll('[data-scene]')].filter(x=>!x.inert).length};
      });
      check('scene state '+i+' drives text, image, light, progress',()=>{assert.equal(snapshot.key,metrics.scenes[i]);assert.ok(snapshot.title&&snapshot.art&&snapshot.light);assert.equal(Number(snapshot.nav),i+1);assert.equal(snapshot.progress.split(' / ')[0],snapshot.nav);assert.equal(snapshot.count,1);assert.equal(snapshot.visible,1);});
    }catch(error){check('scene seek '+i,()=>{throw error;});}
  }
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),metrics.top+metrics.range+900);
  await page.waitForTimeout(100);
  const heroLayers=await page.locator('[data-hero-devices] [data-depth]').evaluateAll(elements=>elements.map(x=>x.style.translate));
  check('off-screen hero releases parallax styles',()=>assert.deepEqual(heroLayers,['','','']));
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

  await page.route('**/assets/shots/intelligence.webp',async route=>{await new Promise(r=>setTimeout(r,450));await route.continue().catch(()=>{});});
  await page.goto(B + '/experience/');
  await page.click('[data-ai-tab="2"]');
  await page.waitForTimeout(200);
  const ai = await page.evaluate(() => ({ sel: document.querySelector('[data-ai-tab="2"]').getAttribute('aria-selected'), visible: !document.querySelector('[data-ai-panel="2"]').hidden, first: !document.querySelector('[data-ai-panel="0"]').hidden }));
  const decoded=await page.waitForFunction(()=>document.querySelector('[data-ai-shot="2"]').hasAttribute('data-front'),null,{timeout:5000}).then(()=>true,()=>false);
  check('AI tab switches text and decoded matching shot despite a delayed image', () => { assert.equal(decoded,true);assert.equal(ai.sel,'true');assert.ok(ai.visible);assert.equal(ai.first,false); });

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
    sticky: getComputedStyle(document.querySelector('[data-story-stage]')).position, scenes: [...document.querySelectorAll('[data-scene]')].filter(x=>!x.inert).length,
    backHidden: getComputedStyle(document.querySelector('.v5-device-left')).display === 'none',
    height: document.documentElement.scrollHeight,
  }));
  check('mobile all eight chapter cards use native scrolling', () => {assert.notEqual(m.sticky,'sticky');assert.equal(m.scenes,8);});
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
  check('OTA page truthfully reflects signed Aurora Stable', () => {
    assert.match(otaText, /Aurora Stable/); const c=data.ota.channels.find(x=>x.id==='aurora-stable'); if(c.packageVerified&&c.signature==='verified'){assert.ok(otaText.includes(String(c.build)));assert.match(otaText,/OTA 已推送/);}
  });
  await page.goto(B + '/downloads/', { waitUntil: 'load' });
  const dlText = await page.evaluate(() => document.body.innerText);
  check('downloads distinguish GitHub release vs OTA push', () => {
    const r=data.releases.find(r=>r.tag===data.latest.stable); if(r?.asset?.sha256)assert.ok(dlText.includes(r.asset.sha256));
    if(data.ota.channels.some(c=>c.id==='aurora-stable'&&c.build===r.build&&c.packageVerified&&c.signature==='verified'&&c.sha256===r.asset?.sha256))assert.match(dlText,/已推送 · Aurora Stable/);
    assert.match(dlText,/重新签名/);
  });
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.goto(B + '/experience/');
  const experienceText = await page.evaluate(() => document.body.innerText);
  check('experience states network truthfully (VPN 未设定, no fake connection)', () => {
    assert.match(experienceText, /未设定/); assert.match(experienceText, /交互示意/); assert.match(experienceText, /官网演示/);
  });
  await page.goto(B + '/');
  const homeText=await page.locator('body').innerText();
  check('home feature count is data-driven', () => assert.ok(homeText.includes(total + ' 项'), `total ${total}`));
  await ctx.close();
}

/* OTA filters, deep links and history (the real data is the fixture). */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const p=await ctx.newPage();
  await p.goto(B+'/ota/');
  const groups={stable:['stable','aurora-stable'],beta:['beta','aurora-beta'],nightly:['nightly']};
  for(const [track,expected] of Object.entries(groups)){
   await p.click('[data-filter='+track+']');
   const ids=await p.locator('[data-channel]:visible').evaluateAll(items=>items.map(x=>x.dataset.channel));
   check('OTA '+track+' groups channels',()=>assert.deepEqual(ids.sort(),expected.sort()));
  }
  await p.goBack();
  check('Back restores the Beta OTA filter',()=>assert.match(p.url(),/track=beta/));
  await p.goto(B+'/ota/?track=beta#channel-aurora-stable');
  check('OTA Aurora Stable deep link chooses its own visible group',()=>assert.match(p.url(),/#channel-aurora-stable$/));
  const shown=await p.locator('[data-channel]:visible').evaluateAll(els=>els.map(x=>x.dataset.channel));
  check('Deep-link group matches Aurora Stable',()=>assert.deepEqual(shown.sort(),groups.stable.sort()));
  await p.goto(B+'/downloads/');
  const folded=await p.locator('#history').evaluate(x=>!x.open);
  check('archive really begins closed',()=>assert.equal(folded,true));
  const official=await p.locator('.release-featured a[href*="/releases/download/"]').getAttribute('href');
  check('formal download points to the real IPA asset, not the Release page',()=>assert.match(official,/\/releases\/download\/[^/]+\/[^/]+\.ipa$/));
  const betaId=data.latest.beta?'release-'+encodeURIComponent(data.latest.beta):null;
  if(betaId){
   await p.goto(B+'/downloads/#'+betaId);
   const open=await p.locator('#history').evaluate(x=>x.open);
   check('direct Beta detail opens archive',()=>assert.equal(open,true));
  }
  await p.goto(B+'/help/#feedback');
  const reporting=await p.locator('#feedback a[href^="mailto:"]').count();
  check('feedback begins in same-site help with official mail option',()=>assert.equal(reporting,1));
  await ctx.close();
}

/* Selection races, horizontal swipe, dialog and mobile topology. */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const p=await ctx.newPage();
  await p.route('**/assets/shots/tab-network.webp',async route=>{await new Promise(r=>setTimeout(r,500));await route.continue().catch(()=>{});});
  await p.goto(B+'/experience/');
  const tour=p.locator('[data-app-tour]');
  await tour.scrollIntoViewIfNeeded();
  const y0=await p.locator('.preview-side .actions').evaluate(x=>x.offsetTop);
  await p.locator('[data-preview-tab]').evaluateAll(buttons=>{buttons[2].click();buttons[1].click();buttons[3].click();});
  await p.waitForFunction(()=>document.querySelector('[data-app-tour]').dataset.active==='studio');
  await p.waitForTimeout(610);
  const state=await tour.evaluate(el=>({current:el.dataset.active,src:el.querySelector('.device-shot[data-front]').getAttribute('src'),panel:el.querySelector('.preview-panel:not([hidden]) h3').textContent,y:el.querySelector('.preview-side .actions').offsetTop}));
  check('rapid selection stays on the last image, background, copy and height',()=>{assert.equal(state.current,'studio');assert.match(state.src,/tab-studio/);assert.equal(state.panel,'个性');assert.ok(Math.abs(y0-state.y)<=1);});
  const screen=p.locator('.preview-device .device-screen');
  await screen.scrollIntoViewIfNeeded();
  const r=await screen.boundingBox();
  const cdp=await ctx.newCDPSession(p);
  const x=Math.round(r.x+r.width*.74),y=Math.round(r.y+r.height*.42);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=7;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-i*11,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  try{
   await p.waitForFunction(()=>document.querySelector('[data-app-tour]').dataset.active==='profile',null,{timeout:1800});
   check('native mobile-style horizontal touch switches App tabs',()=>assert.ok(true));
  }catch(e){check('native mobile-style horizontal touch switches App tabs',()=>{throw e;});}
  await p.locator('[data-preview-zoom]').scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  await p.locator('[data-preview-zoom]').tap();
  const big=await p.locator('[data-preview-dialog] img').waitFor({state:'visible',timeout:3000}).then(()=>1,()=>0);
  check('fullscreen dialog uses current screenshot',()=>assert.equal(big,1));
  if(big)await p.locator('[data-preview-close]').tap();
  const rects=await p.locator('[data-net-node]').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
  check('nine touch targets fit, are 44px+, and do not overlap',()=>{
   assert.equal(rects.length,9);
   for(const [i,r] of rects.entries()){
     assert.ok(r.width>=44&&r.height>=44&&r.left>=0&&r.right<=390);
     for(const q of rects.slice(i+1))assert.ok(r.right<=q.left||q.right<=r.left||r.bottom<=q.top||q.bottom<=r.top);
   }
  });
  await p.locator('[data-net-node=dns]').tap();
  const netTitle=await p.locator('[data-net-panel] h3').textContent();
  check('mobile network tap updates node panel',()=>assert.equal(netTitle,'DNS 检测'));
  await ctx.close();
}

/* Lab performance (headless Chromium; not real-device figures) */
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
  console.log(`info - lab perf ${name}: LCP ${perf.lcp}ms CLS ${perf.cls} (headless Chromium; not Safari)`);
  check(`lab ${name} LCP <= 2500ms`, () => assert.ok(perf.lcp <= 2500, `LCP ${perf.lcp}`));
  check(`lab ${name} CLS <= 0.1`, () => assert.ok(perf.cls <= 0.1, `CLS ${perf.cls}`));
  await ctx.close();
}


if (failures) { console.error(`\n${failures} check(s) failed`); process.exitCode=1; }
if(!failures)console.log('\nAll Aurora Web 4.0 acceptance checks passed.');

}finally{await browser.close();await server.close();}
