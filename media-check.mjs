import { chromium } from 'playwright-core';
import { serve } from './scripts/serve-local.mjs';
import assert from 'node:assert/strict';
const server=await serve(),base=server.url;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
try{
  for(const mode of ['blocked','missing','delayed']){
    const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const p=await c.newPage(),errors=[],media=[];
    p.setDefaultTimeout(8500);
    p.on('pageerror',e=>errors.push(e.message));
    if(mode==='blocked')await p.addInitScript(()=>{
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        HTMLMediaElement.prototype.play=play;
        return Promise.reject(new DOMException('Gesture required','NotAllowedError'));
      };
    });
    let offline=true;
    await p.route(/app-preview\.(mp4|webm)(\?|$)/,async route=>{
      media.push(route.request().url());
      if(mode==='delayed')await new Promise(ok=>setTimeout(ok,1300));
      if(mode==='missing'&&offline)return route.fulfill({status:503,contentType:'text/plain',body:'Unavailable'});
      return route.continue();
    });
    await p.goto(base);
    assert.equal(media.length,0);
    await p.tap('[data-watch]');
    if(mode!=='delayed'){
      await p.waitForSelector('.media-recovery:visible');
      assert.ok(await p.locator('[data-failed]').count());
      assert.equal(await p.innerText('[data-toggle-play]'),'播放');
      offline=false;
      await p.tap('[data-retry]');
    }else{
      await p.waitForTimeout(330);assert.equal(await p.innerText('[data-toggle-play]'),'播放');
    }
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.15);
    assert.equal(await p.innerText('[data-toggle-play]'),'暂停');
    await p.tap('.movie .icon');
    await p.tap('.toggle');await p.keyboard.press('Escape');
    assert.ok(await p.getAttribute('[data-ipa]','href'));
    assert.deepEqual(errors,[]);
    console.log('Passed media case: '+mode+'; requests: '+media.length);
    await c.close();
  }
  const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const p=await c.newPage();p.setDefaultTimeout(8000);
  await p.goto(base);await p.click('[data-play]');await p.waitForFunction(()=>document.querySelector('video').currentTime>.4);
  await p.mouse.wheel(0,170);await p.waitForTimeout(400);
  assert.ok(await p.locator('video').evaluate(v=>!v.paused&&v.currentTime>.62));
  await p.locator('video').evaluate(v=>{v.pause();v.currentTime=4});
  await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.readyState>1});
  await p.click('[data-toggle-play]');await p.waitForFunction(()=>document.querySelector('video').currentTime>4.1);
  await p.click('[data-toggle-play]');
  await c.close();
  const p2=await b.newPage({viewport:{width:320,height:720},userAgent:'MicroMessenger/8.0'});
  await p2.goto(base+'downloads/');assert.ok(await p2.isVisible('.browser-tip'));
  await p2.goto(base);await p2.getByRole('link',{name:'查看兼容性',exact:true}).first().click();
  await p2.goBack();assert.equal(p2.url(),base);
  console.log('Passed inline playback, pause, seek, in-app browser hint and Back');
}finally{await b.close();await server.close()}
import { mkdtemp, mkdir, writeFile as save } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const profile=await mkdtemp(join(tmpdir(),'lila-layout-'));
await mkdir(join(profile,'Default'));
await save(join(profile,'Default','Preferences'),JSON.stringify({partition:{default_zoom_level:Math.log(2)/Math.log(1.2)}}));
const srv=await serve();
const zoomBrowser=await chromium.launchPersistentContext(profile,{executablePath:'/usr/bin/google-chrome',viewport:null,args:['--window-size=1440,900']});
try{
 const tab=await zoomBrowser.newPage();
 for(const route of ['','guide/','downloads/','compatibility/','help/','experience/']){
  await tab.goto(srv.url+route);
  const result=await tab.evaluate(async()=>{await document.fonts.ready;return {outerWidth,innerWidth,dpr:devicePixelRatio,overflow:document.documentElement.scrollWidth-window.innerWidth}});
  console.log('Default browser zoom '+route+' '+JSON.stringify(result));
  assert.ok(result.overflow<=1);
  if(!route)await tab.screenshot({path:'../evidence/review/zoom.jpg',quality:90});
 }
}finally{await zoomBrowser.close();await srv.close()}
