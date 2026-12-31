// Website layout + emulated touch regression (real Safari is a separate release gate).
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

const widths = [320, 360, 375, 390, 402, 414, 430, 440, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560, 3840];
const pages = ['/', '/ota/', '/downloads/', '/guide/', '/tutorial/', '/community/', '/experience/', '/changelog/', '/help/', '/compatibility/', '/features/0/', '/features/51/', '/404.html', '/about/', '/legal/', '/status/', '/features/124/', '/features/125/', '/features/127/', '/features/129/', '/features/130/'];
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : w===768 ? 1024 : w===1366 ? 768 : 900 } });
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
    if(p==='/'||p==='/downloads/'||p==='/guide/'){
      const layout=await page.evaluate(()=>{
        const box=s=>document.querySelector(s).getBoundingClientRect();
        const columns=s=>{
          const items=[...document.querySelector(s).children].filter(el=>el.getClientRects().length);
          const first=items[0].getBoundingClientRect();
          return items.filter(el=>Math.abs(el.getBoundingClientRect().top-first.top)<1).length;
        };
        const result={navFits:document.querySelector('.nav-shell').scrollWidth<=box('.nav-shell').width+1};
        if(document.querySelector('.hero')){
          const copy=box('.hero-copy'),frame=box('.phone-frame'),title=box('.hero h1');
          result.hero=innerWidth<=740 ? copy.bottom<=frame.top : copy.right<=frame.left;
          result.lines=Math.round(title.height/parseFloat(getComputedStyle(document.querySelector('.hero h1')).lineHeight));
          result.quick=columns('.start-grid');result.tools=columns('.common-list');
        }else if(document.querySelector('.package-grid')){
          result.packs=columns('.package-grid');
          result.packHeights=Math.abs(box('#full').height-box('#free').height);
        }else result.catalog=columns('.feature-group:not([data-single]) .feature-grid');
        return result;
      });
      check(`w${w} ${p} responsive layout`,()=>{
        assert.ok(layout.navFits,'navigation exceeds content bounds');
        if(p==='/'){
          assert.ok(layout.hero,'hero copy overlaps phone');assert.equal(layout.lines,2);
          assert.equal(layout.quick,w<=980?2:4);assert.equal(layout.tools,layout.quick);
        }else if(p==='/downloads/'){
          assert.equal(layout.packs,w<=700?1:2);
          if(w>700)assert.ok(layout.packHeights<1);
        }else assert.equal(layout.catalog,w<=570?1:w<1120?2:3);
      });
    }
  }
  check(`w${w} no page errors`, () => assert.deepEqual(errors, []));
  await ctx.close();
}


/* Editorial Product Story: one image + copy per module, normal flow. */
{
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(B+'/',{waitUntil:'load'});
  const m=await page.evaluate(()=>{
    const mods=[...document.querySelectorAll('[data-story-module]')];
    return {
      ids:mods.map(x=>x.dataset.storyModule),
      duplicateIDs:Array.from(document.querySelectorAll('[id]'), el=>el.id)
        .filter((id, index, ids)=>id && ids.indexOf(id)!==index),
      oneImg:mods.every(x=>x.querySelectorAll('.story-media img').length===1),
      captions:mods.every(x=>x.querySelector('figcaption')?.textContent.length>4),
      alts:mods.every(x=>x.querySelector('.story-media img').alt.length>4),
      positions:mods.map(x=>{const img=x.querySelector('.story-media img');const copy=x.querySelector('.story-copy');return {img:getComputedStyle(img).position,mod:getComputedStyle(x).position,imgLeft:img.getBoundingClientRect().left<copy.getBoundingClientRect().left};}),
      cards:mods.map(x=>x.getBoundingClientRect().toJSON()),
      actions:mods.map(x=>x.querySelector('.story-action a').getBoundingClientRect().bottom),
      lazy:mods.map(x=>x.querySelector('.story-media img').loading),
      links:mods.map(x=>x.querySelector('.story-action a')?.getAttribute('href')),
      legacy:!!document.querySelector('[data-story-stage],[data-rail],[data-app-tour]'),
      anchors:['brand','aurora','highlights','intelligence','network','esim','tools','create','engine','security','app-preview','features','versions','help','signing','community'].filter(id=>!document.getElementById(id)),
      srcs:mods.map(x=>x.querySelector('.story-media img').getAttribute('src')),
    };
  });
  check('three featured tools in order',()=>assert.deepEqual(m.ids,['intelligence','esim','create']));
  check('each module has exactly one main image with caption+alt',()=>{assert.ok(m.oneImg);assert.ok(m.captions);assert.ok(m.alts);});
  check('no image repeats across home modules',()=>assert.equal(new Set(m.srcs).size,m.srcs.length));
  check('images in normal flow, never sticky/fixed',()=>{for(const p of m.positions){assert.ok(!['sticky','fixed'].includes(p.img));assert.ok(!['sticky','fixed'].includes(p.mod));}});
  check('three equal-height desktop story cards with aligned actions',()=>{
    const first=m.cards[0];
    for(const [i,c] of m.cards.entries()){
      assert.equal(c.top,first.top);assert.equal(c.height,first.height);
      assert.ok(!i||c.left>m.cards[i-1].right);
      assert.ok(Math.abs(m.actions[i]-m.actions[0])<1);
    }
  });
  check('below-fold images lazy-load',()=>assert.ok(m.lazy.every(x=>x==='lazy')));
  check('every module has a detail link',()=>assert.ok(m.links.every(Boolean)));
  check('legacy sticky/rail/tab stage removed',()=>assert.equal(m.legacy,false));
  check('legacy anchors still resolve',()=>assert.deepEqual(m.anchors,[]));
  check('home anchors are unique',()=>assert.deepEqual(m.duplicateIDs,[]));
  // image leaves with scroll: module image top moves up by scroll delta
  const before=await page.evaluate(()=>document.querySelector('#intelligence .story-media img').getBoundingClientRect().top);
  await page.evaluate(()=>scrollTo(0,1200));await page.waitForTimeout(150);
  const after=await page.evaluate(()=>document.querySelector('#intelligence .story-media img').getBoundingClientRect().top);
  check('image scrolls away naturally (not pinned)',()=>assert.ok(Math.abs((before-after)-1200)<80,`${before} -> ${after}`));
  // lightbox: click opens, ESC closes, focus returns
  await page.evaluate(()=>document.querySelector('#intelligence').scrollIntoView());
  await page.click('#intelligence [data-lightbox]');
  await page.waitForTimeout(200);
  const open=await page.evaluate(()=>document.querySelector('[data-lightbox-dialog]').open);
  check('lightbox opens on user click',()=>assert.equal(open,true));
  await page.keyboard.press('Escape');await page.waitForTimeout(150);
  const closed=await page.evaluate(()=>({open:document.querySelector('[data-lightbox-dialog]').open,focus:document.activeElement?.hasAttribute('data-lightbox')}));
  check('lightbox ESC closes and focus returns',()=>{assert.equal(closed.open,false);assert.equal(closed.focus,true);});
  check('no page errors on home',()=>assert.deepEqual(errors,[]));
  await ctx.close();
}

/* Mobile: single column, title/copy -> image -> action, no horizontal scroll needed. */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  await page.goto(B+'/',{waitUntil:'load'});await page.waitForTimeout(400);
  const m=await page.evaluate(()=>{
    const mod=document.querySelector('#intelligence');
    const img=mod.querySelector('.story-media img').getBoundingClientRect();
    const copy=mod.querySelector('.story-copy').getBoundingClientRect();
    return {inOrder:img.top>copy.bottom&&img.bottom<mod.querySelector('.story-action a').getBoundingClientRect().top,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,height:document.documentElement.scrollHeight};
  });
  check('mobile title and copy precede image and action',()=>assert.ok(m.inOrder));
  check('mobile no horizontal overflow',()=>assert.ok(m.overflow<=1));
  console.log('info - mobile home height',m.height);
  await ctx.close();
}

/* No-JS: content fully visible without scripts. */
{
  const ctx=await browser.newContext({viewport:{width:1280,height:900},javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(B+'/',{waitUntil:'load'});
  const m=await page.evaluate(()=>({mods:document.querySelectorAll('[data-story-module]').length,visible:[...document.querySelectorAll('[data-story-module] img')].every(i=>getComputedStyle(i).opacity==='1')}));
  check('no-JS home shows all modules',()=>{assert.equal(m.mods,3);assert.ok(m.visible);});
  await ctx.close();
}

/* Image failure: alt text + caption remain, layout keeps aspect box. */
{
  const ctx=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await ctx.newPage();
  await page.route('**/assets/shots/native-display.webp',r=>r.abort());

  await page.goto(B+'/',{waitUntil:'load'});await page.waitForTimeout(400);
  await page.locator('#intelligence img').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('#intelligence img').complete&&!document.querySelector('#intelligence img').naturalWidth);
  const m=await page.evaluate(()=>{const img=document.querySelector('#intelligence .story-media img');return {alt:img.alt,h:img.getBoundingClientRect().height,cap:document.querySelector('#intelligence figcaption').textContent};});
  check('failed image keeps alt, caption and reserved box',()=>{assert.ok(m.alt.length>4);assert.ok(m.cap.length>4);assert.ok(m.h>50);});
  await ctx.close();
}

/* Nav ESC focus return + guide URL state + compat checker. */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage();
  await page.goto(B+'/',{waitUntil:'load'});
  await page.click('.toggle');await page.waitForTimeout(150);
  await page.click('.extra-nav summary');
  const menuBottom=(await page.locator('#main-nav').boundingBox()).height;
  assert.ok((await page.locator('main').boundingBox()).y>=menuBottom,'menu stays in flow');
  await page.mouse.click(5,650);
  assert.equal(await page.getAttribute('.toggle','aria-expanded'),'false');
  assert.equal(await page.locator('.extra-nav').evaluate(el=>el.open),false);
  await page.click('.toggle');
  await page.keyboard.press('Escape');await page.waitForTimeout(150);
  const nav=await page.evaluate(()=>({expanded:document.querySelector('.toggle').getAttribute('aria-expanded'),focus:document.activeElement?.classList.contains('toggle')}));
  check('nav ESC closes and focus returns to toggle',()=>{assert.equal(nav.expanded,'false');assert.equal(nav.focus,true);});
  await ctx.close();
  const ctx2=await browser.newContext({viewport:{width:1280,height:900}});
  const p2=await ctx2.newPage();
  await p2.goto(B+'/guide/?q=eSIM&status=conditional',{waitUntil:'load'});await p2.waitForTimeout(300);
  const g=await p2.evaluate(()=>({q:document.querySelector('#guide-query').value,count:document.querySelector('#guide-count').textContent}));
  check('guide restores shared URL state',()=>{assert.equal(g.q,'eSIM');assert.match(g.count,/显示/);});
  await p2.fill('#guide-query','备份');await p2.waitForTimeout(300);
  check('guide writes search state to URL',()=>assert.match(p2.url(),/q=%E5%A4%87%E4%BB%BD/));
  await p2.goto(B+'/guide/#feature-3',{waitUntil:'load'});await p2.waitForTimeout(300);
  const sheet=await p2.evaluate(()=>document.querySelector('#guide-sheet')?.open??false);
  check('guide deep link does not auto-open modal sheet',()=>assert.equal(sheet,false));
  await p2.goto(B+'/compatibility/?device=iPad%20Pro&ios=17.0&region=cn&feature=apple',{waitUntil:'load'});await p2.waitForTimeout(300);
  const compat=await p2.evaluate(()=>document.querySelector('[data-compat-result]').textContent);
  check('compat checker labels below-minimum for old iOS',()=>{assert.doesNotMatch(compat,/可安装|范围内/);assert.match(compat,/低于正式版安装要求/);});
  await ctx2.close();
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
  await page.fill('#guide-query','没有这项功能');
  assert.ok(await page.locator('#guide-empty').isVisible());
  await page.click('#guide-empty-clear');
  assert.equal(await page.locator('[data-feature]:visible').count(),total);
  await page.click('[data-guide-category="备份与恢复"]');
  await page.click('#feature-86 summary');
  await page.locator('#guide-reader[data-selection]').waitFor();
  assert.equal(await page.innerText('#guide-reader-title'),'配置备份');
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

/* Installation on a narrow screen, including local checksum verification. */
{
  const ctx=await browser.newContext({viewport:{width:320,height:800},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[],unexpected=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(B+'/'))unexpected.push(r.url());});
  const account='https://t.me/steam8871';
  const noOverflow=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.goto(B+'/');
  await p.tap('.hero-actions a[href="/tutorial/#install"]');
  await p.waitForURL('**/tutorial/#install');
  await p.goto(B+'/help/#install');
  await p.waitForURL('**/help/#install');
  assert.equal(await p.getAttribute('#certificate .primary','href'),account);
  assert.equal(await p.getAttribute('#certificate [data-copy]','data-copy'),'@steam8871');
  assert.match(await p.innerText('#certificate'),/联系开发者购买证书/);
  assert.equal(await p.locator('#first-use img').count(),3);
  for(const [id,label] of [['computer','AltStore Classic'],['phone','Feather'],['other','SideStore']]){
    await p.goto(B+'/downloads/');
    assert.equal(await p.getAttribute('.release-featured a[href^="https://t.me/"]','href'),account);
    await p.tap('.waypoints a[href="/help/#install-'+id+'"]');
    await p.waitForURL('**/help/#install-'+id);
    const method=p.locator('#install-'+id);
    await method.locator('.method-body').waitFor({state:'visible'});
    assert.ok((await method.innerText()).includes(label));
    if(id==='phone')assert.equal(await method.locator('.method-contact a').getAttribute('href'),account);
    await noOverflow();
    await method.locator('summary').tap();
    assert.equal(await method.evaluate(x=>x.open),false);
  }
  await p.goto(B+'/help/#install-check');
  const release=data.releases.find(r=>r.tag===data.latest.stable);
  const panel=p.locator('[data-ipa-check]');
  const file=p.locator('#ipa-file');
  const choose=async (name,body)=>file.setInputFiles({name,mimeType:'application/octet-stream',buffer:Buffer.from(body)});
  if(release?.status==='released'&&release.asset?.status==='verified'&&release.asset.sha256){
    assert.equal(await panel.getAttribute('data-sha256'),release.asset.sha256);
    assert.equal(await panel.getAttribute('data-bytes'),String(release.asset.bytes));
    assert.equal(await p.getAttribute('#install [data-ipa]','href'),release.asset.url);
    if(release.freeAsset?.status==='verified'){
      assert.equal(await panel.getAttribute('data-free-sha256'),release.freeAsset.sha256);
      assert.equal(await panel.getAttribute('data-free-bytes'),String(release.freeAsset.bytes));
      assert.equal(await p.locator('#install [data-ipa]').last().getAttribute('href'),release.freeAsset.url);
    }
    await choose('short.ipa','abc');
    assert.match(await panel.innerText(),/大小不符/);
    await noOverflow();

    // Inject a known three-byte fixture in the test browser only. Exercise real Web Crypto.
    const sample='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
    await p.route('**/help/',async route=>{
      const r=await route.fetch();
      const html=(await r.text()).replace('data-bytes="'+release.asset.bytes+'" data-sha256="'+release.asset.sha256+'"','data-bytes="3" data-sha256="'+sample+'"');
      await route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html});
    });
    await p.reload();
    await choose('valid.ipa','abc');
    await panel.locator('[data-result="match"]').waitFor();
    await choose('changed.ipa','abd');
    await panel.locator('[data-result="error"]').waitFor();
    assert.match(await panel.innerText(),/SHA-256 不一致/);
    await choose('wrong-type.txt','abc');
    assert.match(await panel.innerText(),/请选择从官网下载/);
  }else{
    assert.equal(await panel.count(),0);
  }
  await p.tap('.help-jumps [href="#first-use"]');
  await p.waitForURL('**/help/#first-use');
  await noOverflow();
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  await ctx.close();
  console.log('ok - installation deep links, direct purchase contact, offline IPA size and digest checks');
}

/* Feature detail page carries the full field set */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/features/0/', { waitUntil: 'load' });
  const t = await page.evaluate(() => document.body.innerText);
  check('feature page has purpose/conditions/verification', () => {
    assert.ok(t.includes(JSON.parse(readFileSync(new URL('../features.json',import.meta.url),'utf8')).features.find(f=>f.route===0).purpose)); assert.match(t, /适用条件/); assert.match(t, /验证依据/); assert.match(t, /恢复方法/);
  });
  await ctx.close();
}

/* Theme follows system; manual override persists. */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.emulateMedia({colorScheme:'dark'});
  await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  const t = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  check('respects system dark appearance', () => assert.equal(t,'rgb(19, 20, 21)'));
  await page.click('[data-mode]');await page.reload();
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor),'rgb(246, 246, 244)');
  await ctx.close();
  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const rp = await rm.newPage();
  await rp.goto(B + '/', { waitUntil: 'load' });
  await rp.waitForTimeout(400);
  const op = await rp.evaluate(() => getComputedStyle(document.querySelector('#intelligence')).opacity);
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
  for(const summary of await page.locator('.verification summary,.release-info summary').all())await summary.click();
  const dlText = await page.evaluate(() => document.body.innerText);
  check('downloads distinguish GitHub release vs OTA push', () => {
    const r=data.releases.find(r=>r.tag===data.latest.stable); if(r?.asset?.status==='verified')assert.ok(dlText.includes(r.asset.sha256));if(r?.freeAsset?.status==='verified')assert.ok(dlText.includes(r.freeAsset.sha256));
    if(data.ota.channels.some(c=>c.id==='aurora-stable'&&c.build===r.build&&c.packageVerified&&c.signature==='verified'&&c.sha256===r.asset?.sha256))assert.match(dlText,/已推送 · Aurora Stable/);
    assert.match(dlText,/重新签名/);
  });
  await page.goto(B + '/', { waitUntil: 'load' });
  await page.goto(B + '/experience/');
  const network=page.locator('#tab-network');
  const caption=await network.locator('figcaption').innerText();
  const shot=await network.locator('img').getAttribute('src');
  check('network example uses the reviewed 5.8 capture, without a simulated live status', () => {
    assert.equal(shot,'/assets/shots/native-network.webp');
    assert.match(caption,/订阅与节点/);
    assert.match(caption,/系统 VPN 状态/);
    assert.doesNotMatch(caption,/已连接|未设定|订阅和节点均为 0/);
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
  const published=data.releases.find(r=>r.tag===data.latest.stable);
  const official=await p.locator('.release-featured #full a[data-ipa]').getAttribute('href');
  if(published.freeAsset?.status==='verified')assert.equal(await p.locator('.release-featured #free a[data-ipa]').getAttribute('href'),published.freeAsset.url);
  check('formal download points to the real IPA asset, not the Release page',()=>assert.match(official,/\/releases\/download\/[^/]+\/[^/]+\.ipa$/));
  const betaId=data.latest.beta?'release-'+encodeURIComponent(data.latest.beta):null;
  if(betaId){
   await p.goto(B+'/downloads/#'+betaId);
   const open=await p.locator('#history').evaluate(x=>x.open);
   check('direct Beta detail opens archive',()=>assert.equal(open,true));
   assert.ok(await p.evaluate(id=>document.getElementById(id).open,betaId));
  }
  await p.goto(B+'/help/#feedback');
  const reporting=await p.locator('#feedback a[href^="mailto:"]').count();
  check('feedback begins in same-site help with official mail option',()=>assert.equal(reporting,1));
  await ctx.close();
}

/* Real navigation, focus, media, local comparisons and exact matching. */
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const p=await ctx.newPage(),errors=[],external=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(/^https:/.test(r.url()))external.push(r.url())});
  await p.goto(B+'/');
  await p.tap('.toggle');
  assert.deepEqual(await p.locator('#main-nav a').allTextContents(),['产品体验','功能中心','下载中心','使用教程','兼容性','更新日志','帮助中心','官方社群','OTA 更新','服务状态','高速原生家庭节点','AI 中转站']);
  await p.tap('#main-nav a[href="/compatibility/"]');
  await p.waitForURL('**/compatibility/');
  await p.goto(B+'/');
  assert.equal(await p.locator('video').evaluate(v=>v.paused),true);
  const gallery=p.locator('.gallery');
  const height=(await gallery.boundingBox()).height;
  for(const tab of ['tools','network','studio','profile','home']){
    await p.tap('[data-preview="'+tab+'"]');
    const active=gallery.locator('.device:not([inert])');
    assert.equal(await active.getAttribute('data-screen'),tab);
    assert.ok(await active.evaluate(el=>Math.abs(el.getBoundingClientRect().left-el.closest('.embla-viewport').getBoundingClientRect().left)<1));
    assert.ok(Math.abs((await gallery.boundingBox()).height-height)<1);
  }
  await p.tap('.frame-tour [data-carousel-next]');
  assert.ok(await p.locator('.frame-grid figure').nth(1).evaluate(el=>Math.abs(el.getBoundingClientRect().left-el.closest('.embla-viewport').getBoundingClientRect().left)<1));
  await p.tap('[data-watch]');
  await p.waitForFunction(()=>document.querySelector('video').currentTime>0,{},{timeout:7000});
  assert.ok(await p.locator('video').evaluate(v=>v.muted&&v.controls&&!v.paused));
  await p.tap('[data-captions]');
  await p.locator('video').evaluate(v=>v.pause());
  assert.ok(await p.locator('video').evaluate(v=>v.textTracks[0].mode==='disabled'&&v.paused));
  await p.tap('[data-captions]');
  assert.ok(await p.locator('video').evaluate(v=>v.textTracks[0].mode==='showing'&&v.paused));
  await p.keyboard.press('Escape');
  assert.ok(await p.locator('[data-watch]').evaluate(el=>el===document.activeElement));
  await p.tap('.hero-actions a[href="#compatibility"]');
  await p.waitForURL('**/#compatibility');
  const bounds=await p.locator('#compatibility').boundingBox();
  assert.ok(bounds.y>=60&&bounds.y<110,`anchored at ${bounds.y}`);
  for(const [key,value] of Object.entries({device:'iPhone Air',ios:'27.0.1',region:'cn',feature:'plan'})){
   const item=p.locator('#compat-'+key);
   if(key==='device'||key==='ios')await item.fill(value);else await item.selectOption(value);
  }
  await p.tap('.compat-submit button');
  assert.match(await p.innerText('[data-system-support]'),/全面支持 iOS 27\.0\.1。已达到安装门槛/);assert.match(await p.innerText('[data-compat-result]'),/由运营商确认/);
  await p.reload();
  assert.equal(await p.inputValue('#compat-ios'),'27.0.1');
  assert.match(await p.innerText('[data-compat-result]'),/运营商/);
  await p.fill('#compat-ios','27');
  assert.equal(await p.locator('form').evaluate(el=>el.checkValidity()),false);
  await p.fill('#compat-ios','17.0');
  await p.selectOption('#compat-feature','all');
  await p.tap('.compat-submit button');
  assert.equal(await p.locator('[data-compat-result] strong').count(),3);
  assert.equal(await p.locator('.dock:visible').count(),0);
  const lastResult=await p.locator('[data-compat-result] > div').last().boundingBox();
  assert.ok(lastResult.y>=60&&lastResult.y+lastResult.height<=845,'all of the last result is visible');
  assert.match(await p.innerText('[data-compat-result]'),/低于正式版安装要求/);
  await p.goto(B+'/#create');
  const capture=p.locator('#create .device img');
  const imageName=()=>capture.getAttribute('src');
  const orig=await imageName();
  await p.tap('[data-side=after]');
  assert.equal(await imageName(),orig);
  assert.equal(orig,'/assets/shots/native-launch.webp');
  assert.match(await p.innerText('#create figcaption'),/应用启动图.*5\.8\.0.*真机录屏截帧/);
  assert.equal(await p.locator('[data-sample-note]').isVisible(),true);
  assert.match(await p.innerText('[data-sample-note]'),/仅演示对比操作，非 App 实拍/);
  for(const [state,name] of [['after','tab-home'],['before','tab-tools']]){
   await p.tap(`[data-side=${state}]`);
   await p.locator('[data-art] input').setInputFiles({name:name+'.webp',mimeType:'image/webp',buffer:readFileSync(new URL(`../assets/shots/360/${name}.webp`,import.meta.url))});
   await p.waitForFunction(state=>document.querySelector('#create .device img').hasAttribute('data-local')&&document.querySelector('#create figcaption').textContent.includes(state==='after'?'修改后':'修改前'),state);
   await capture.evaluate(el=>el.decode());
   assert.match(await imageName(),/^blob:/);
   assert.equal(await p.locator('[data-sample-note]').isVisible(),false);
  }
  const first=await imageName();
  await p.tap('[data-side=after]');
  assert.notEqual(await imageName(),first);
  await p.tap('[data-clear]');assert.equal(await imageName(),orig);
  await p.tap('#create [data-lightbox]');
  await p.tap('[data-zoom]');
  assert.equal(await p.getAttribute('[data-zoom]','aria-pressed'),'true');
  await p.tap('[data-lightbox-close]');
  await p.tap('#help summary:first-of-type >> nth=0');
  assert.equal(await p.locator('#help details[open]').count(),1);
  await p.goto(B+'/');
  assert.equal(await p.getAttribute('.hero-actions [data-primary]','href'),'https://install.fafa888.uk/');
  assert.equal(await p.getAttribute('header [data-header-ipa]','href'),data.releases.find(r=>r.tag===data.latest.stable).asset.url);
  await p.locator('#versions').scrollIntoViewIfNeeded();
  assert.equal(await p.getAttribute('[data-ipa]','href'),data.releases.find(r=>r.tag===data.latest.stable).asset.url);
  await p.goto(B+'/manual/#feature-51');
  await p.waitForURL('**/guide/#feature-51');
  await p.goto(B+'/#tab-studio');
  await p.waitForURL('**/experience/#tab-studio');
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await ctx.close();
  console.log('ok - touch, video controls, navigation, image privacy, comparison, queries and IPA link');
}

/* v5.8: first visit, search, step callouts, media and exact version boundaries. */
{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const p=await ctx.newPage(),errors=[],external=[];
 p.setDefaultTimeout(9000);
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('request',r=>{if(!r.url().startsWith(B+'/')&&/^https?:/.test(r.url()))external.push(r.url());});
 await p.goto(B+'/');
 await p.waitForTimeout(1050);
 assert.equal(await p.locator('dialog[open]').count(),0,'the first visit must not interrupt reading');
 const cfg=JSON.parse(await p.locator('#lilashift-community-config').textContent());
 if(Date.now()<Date.parse(cfg.qrExpiresAt)){
   await p.locator('.community-popup[open]').waitFor();
   assert.equal(await p.locator('#community-popup-title').textContent(),'加入'+cfg.groupName);
   await p.keyboard.press('Escape');
   await p.locator('.community-popup').waitFor({state:'detached'});
   await p.reload();
   await p.waitForTimeout(4000);
   assert.equal(await p.locator('.community-popup[open]').count(),0,'no repeated automatic invitation');
   await p.tap('[data-community-invite]');
   await p.locator('.community-popup[open]').waitFor();
   await p.keyboard.press('Escape');
   await p.locator('.community-popup').waitFor({state:'detached'});
 }
 await p.goto(B+'/tutorial/');
 assert.equal(await p.locator('#list [data-lesson-index]').count(),total);
 for(const [query,path] of [['120帧',104],['风控',75],['抖音全屏',101],['微信液态玻璃',97],['签名体检',122]]){
   await p.fill('#q',query);
   assert.equal(await p.locator('.lookup-links a').first().getAttribute('href'),'/features/'+path+'/',query);
 }
 // Safari may focus the surrounding main instead of the link on a touch.
 await p.fill('#q','Duo');
 await p.locator('main').dispatchEvent('focusin',{bubbles:true});
 assert.ok(await p.locator('.lookup-links a').first().isVisible());
 await p.locator('.lookup-links a').first().tap();
 await p.waitForURL('**/features/101/');
 await p.goto(B+'/tutorial/');
 await p.fill('#q','不是一个存在的功能');
 assert.match(await p.innerText('#count'),/没有匹配/);
 await p.fill('#q','AltStore');
 await p.keyboard.press('Enter');
 await p.waitForURL('**/tutorial/#altstore');
 await p.locator('#altstore[open]').waitFor();
 const anchor=await p.locator('#altstore').boundingBox();
 assert.ok(anchor.y>105,'anchor cleared both sticky bars');
 await p.selectOption('[data-chapter-select]','siri');
 await p.waitForURL('**/tutorial/#siri');
 await p.locator('.ios-diagram').waitFor();
 await p.goto(B+'/features/53/');
 assert.equal(await p.locator('[data-frame]:visible').count(),1);
 await p.tap('[data-frame-index="1"]');
 await p.tap('[data-frame="1"] button');
 await p.locator('.lightbox-overlay:not([hidden]) .reticle').waitFor();
 await p.tap('[data-next-image]');
 await p.waitForFunction(()=>document.querySelector('[data-lightbox-img]').getAttribute('src').endsWith('native-beauty.webp'));
 await p.keyboard.press('ArrowLeft');
 await p.tap('[data-zoom]');
 await p.waitForTimeout(100);
 const pos=await p.locator('.lightbox-overlay .reticle').boundingBox();
 assert.ok(pos&&pos.y>0&&pos.y+pos.height<844,'callout in view after zoom');
 await p.keyboard.press('Escape');
 assert.ok(await p.locator('[data-frame="1"] button').evaluate(el=>el===document.activeElement));
 for(const [alias,to] of [[102,75],[103,97]]){
   await p.goto(B+'/guide/#feature-'+alias);
   await p.locator('#feature-'+to+'[open]').waitFor();
   assert.ok(p.url().endsWith('#feature-'+to));
 }
 await p.goto(B+'/guide/');
 assert.equal(await p.locator('#old-entries a[id^=feature-]').count(),7);
 assert.equal(await p.locator('#guide-status option[value=legacy]').count(),0);
 await p.selectOption('#guide-status','readonly');
 const current=JSON.parse(readFileSync(new URL('../features.json',import.meta.url),'utf8')).features;
 assert.equal(await p.locator('[data-feature]:visible').count(),current.filter(f=>f.status==='readonly').length);
 await p.goto(B+'/tutorial/');
 for(const [term,dest] of [['充电速率','/features/127/'],['健康中心','/features/129/'],['远程协助','#service'],['环境不干净','#environment']]){
   await p.fill('#q',term);
   assert.equal(await p.locator('.lookup-links a').first().getAttribute('href'),dest);
 }
 await p.fill('#q','');
 await p.tap('.book-invite .we-join');
 await p.waitForURL('**/community/#wechat-join');
 if(Date.now()<Date.parse(cfg.qrExpiresAt)){
   assert.equal(await p.locator('[data-community-page] [data-community-join]').getAttribute('href'),cfg.joinUrl);
 }
 await p.goto(B+'/features/127/');
 const item=p.locator('[data-practice] input').first();
 await item.check();await p.reload();assert.ok(await item.isChecked());
 await p.locator('[data-reset]').click();assert.ok(!await item.isChecked());
 await p.goto(B+'/compatibility/');
 await p.fill('#compat-device','iPhone Air');
 await p.selectOption('#compat-region','cn');
 await p.selectOption('#compat-feature','all');
 const historicalLimit='不支持核心新写入';
 for(const [os,fullySupported,legacyText] of [
   ['25.9',false,null],
   ['26.0',false,'不在核心预设主要适用范围'],
   ['27.0',true,'处于核心预设主要适用范围'],
   ['27.1',true,'处于核心预设主要适用范围'],
   ['27.2.1',true,'处于核心预设主要适用范围'],
   ['27.2.10',true,'不在核心预设主要适用范围'],
   ['27.3 beta 1',false,'仅单独列出 beta 1'],
   ['27.3 beta 2',false,historicalLimit],
   ['27.3',true,historicalLimit],
   ['27.3.1',true,historicalLimit],
   ['27.4 beta 1',false,historicalLimit],
   ['27.4',true,historicalLimit],
   ['27.4.1',true,historicalLimit],
   ['27.5',false,historicalLimit],
   ['27.10',false,historicalLimit],
 ]){
   await p.fill('#compat-ios',os);
   await p.tap('.compat-submit button');
   const states=await p.locator('[data-compat-result] strong').allTextContents();
   assert.equal(states.length,3,os);
   const status=await p.innerText('[data-system-support]');
   assert.equal(status.includes(`全面支持 iOS ${os}。`),fullySupported,os+' '+status);
   if(os==='27.4 beta 1')assert.match(status,/27\.4 Beta 在支持范围内/);
   if(['26.0','27.5','27.10'].includes(os))assert.match(status,/不在当前公布的全面支持范围/);
   const current=os==='25.9'?'未达到安装要求':['27.3','27.3.1'].includes(os)?'有系统版本记录 · 机型待核对':os.includes('beta')?'Beta · 需本机验证':'需核对本机条件';
   assert.deepEqual(states.slice(0,2),[current,current],os);
   const legacy=p.locator('[data-compat-result] details');
   assert.doesNotMatch(await p.innerText('[data-compat-result]'),/不支持核心新写入/);
   if(legacyText){
     assert.equal(await legacy.locator('p').isVisible(),false);
     await legacy.locator('summary').click();
     const text=await legacy.innerText();
     assert.ok(text.includes('仅适用于紫序 5.8')&&text.includes(legacyText),os+' '+text);
   }else assert.equal(await legacy.count(),0);
   assert.equal(states[2],os==='25.9'?'未达到安装要求':'单项条件另查');
 }
 await p.goto(B+'/experience/#video');
 await p.tap('[data-jump-time="26.5"]');
 await p.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>=26.45&&!v.paused&&v.textTracks[0].cues?.length===11});
 await p.locator('video').evaluate(v=>v.pause());
 assert.equal(await p.getAttribute('[data-jump-time="26.5"]','aria-current'),'true');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await ctx.close();
 console.log('ok - opt-in community, tutorial search, 5.8 step highlights, legacy URLs, version boundaries and chapter seeks');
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
  await page.waitForTimeout(2000);
  const lcpBeforeScroll = await page.evaluate(() => Math.round(window.__lcp));
  await page.evaluate(() => window.scrollTo(0, 3000));
  await page.waitForTimeout(800);
  await page.evaluate(v => { window.__lcp = v; }, lcpBeforeScroll);
  const perf = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3) }));
  console.log(`info - lab perf ${name}: LCP ${perf.lcp}ms CLS ${perf.cls} (headless Chromium; not Safari)`);
  check(`lab ${name} LCP <= 2500ms`, () => assert.ok(perf.lcp > 0 && perf.lcp <= 2500, `LCP ${perf.lcp}`));
  check(`lab ${name} CLS <= 0.1`, () => assert.ok(perf.cls <= 0.1, `CLS ${perf.cls}`));
  await ctx.close();
}


if (failures) { console.error(`\n${failures} check(s) failed`); process.exitCode=1; }
if(!failures)console.log('\nAll website acceptance checks passed.');

}finally{await browser.close();await server.close();}
