import { chromium, firefox, webkit } from 'playwright-core';
import { serve } from './scripts/serve-local.mjs';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import os from 'node:os';
const server=await serve(), base=server.url;
const results=[];
try{
 for(const engine of process.argv.slice(2)){
  const api=({firefox,webkit})[engine]||chromium;
  const b=await api.launch(api===chromium?{channel:engine}:{});
  const report={os:os.platform(),release:os.release(),browser:engine,version:b.version(),widths:[]};
  const ctx=await b.newContext({reducedMotion:'reduce',locale:'zh-CN'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
  try{
   for(const [width,height] of [[320,690],[360,800],[375,812],[390,844],[430,930],[568,320],[768,1024],[820,1180],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1440]]){
     await p.setViewportSize({width,height});
     for(const route of ['/','/guide/','/compatibility/','/downloads/','/experience/']){
      await p.goto(base.slice(0,-1)+route);
      const overflow=await p.evaluate(async()=>{await document.fonts.ready;return document.documentElement.scrollWidth-document.documentElement.clientWidth});
      assert.ok(overflow<=1,engine+' '+route+' '+width+' overflow '+overflow);
     }
     report.widths.push(width);
   }
   await p.setViewportSize({width:390,height:844});
   await p.goto(base);
   await p.click('.toggle');await p.keyboard.press('Escape');
   assert.equal(await p.getAttribute('.toggle','aria-expanded'),'false');
   await p.focus('[data-preview=home]');await p.keyboard.press('ArrowRight');
   assert.equal(await p.getAttribute('.gallery','data-selected'),'tools');
   await p.click('.shot-tools');await p.waitForSelector('.lightbox[open]');await p.keyboard.press('Escape');
   await p.waitForSelector('.lightbox',{state:'hidden'});
   await p.click('[data-side=after]');assert.equal(await p.getAttribute('[data-side=after]','aria-pressed'),'true');
   await p.fill('#compat-device','iPhone Air');await p.fill('#compat-ios','27.0.1');await p.selectOption('#compat-region','cn');await p.click('.compat-submit button');
   assert.equal(await p.locator('[data-compat-result] strong').count(),3);
   await p.waitForSelector('.dock',{state:'hidden'});
   const end=await p.locator('[data-compat-result] > div').last().boundingBox();
   assert.ok(end.y>=60&&end.y+end.height<=845,engine+' last result below fold '+JSON.stringify(end));
   assert.ok(await p.getAttribute('[data-ipa]','href'));
   await p.click('[data-watch]');
   await p.waitForFunction(()=>document.querySelector('video').currentTime>.2);
   report.video=await p.evaluate(async()=>{
    const v=document.querySelector('video');v.pause();
    const seek=new Promise(ok=>v.addEventListener('seeked',ok,{once:true}));v.currentTime=4;
    await Promise.race([seek,new Promise(ok=>setTimeout(ok,3500))]);
    return {type:v.currentSrc.split('.').at(-1),duration:v.duration,seek:v.currentTime,ready:v.readyState};
   });
   assert.ok(report.video.seek>=3.9&&report.video.ready>=2);
   await p.setViewportSize({width:844,height:390});await p.click('.movie .icon');
   await p.setViewportSize({width:1440,height:900});
   await p.goto(base+'guide/');await p.fill('#guide-query','网络');assert.match(await p.locator('#guide-count').innerText(),/显示/);
   assert.deepEqual(errors,[]);
   report.status='pass';
   results.push(report);
  }finally{console.log(JSON.stringify(report));await b.close()}
 }
 await writeFile('browser-'+os.platform()+'.json',JSON.stringify(results,null,2));
}finally{await server.close()}
