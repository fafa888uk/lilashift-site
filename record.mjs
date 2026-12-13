import { chromium } from 'playwright-core';
import { serve } from './scripts/serve-local.mjs';
import assert from 'node:assert/strict';
import { writeFile, rename } from 'node:fs/promises';
const local=!process.env.SITE_ORIGIN;
const server=local?await serve():null,base=process.env.SITE_ORIGIN||server.url;
const root=process.env.OUT_DIR||'../evidence/review/';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const size={width:1440,height:900},context=await browser.newContext({locale:'zh-CN',viewport:size,recordVideo:{dir:'../capture',size}});
const page=await context.newPage(), clip=page.video();
const errors=[],events=[];
page.setDefaultTimeout(12000);
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400) errors.push([r.status(),r.url()])});
const rest=ms=>page.waitForTimeout(ms);
const move=async(sel,click=true)=>{
 const el=page.locator(sel).first();
 await el.waitFor({state:'visible'});
 let box=await el.boundingBox();
 if(box.y<73||box.y+box.height>size.height){await el.evaluate(e=>e.scrollIntoView({block:'center',behavior:'smooth'}));await rest(840);box=await el.boundingBox()}
 const x=box.x+box.width/2,y=box.y+box.height/2;
 await page.mouse.move(x,y,{steps:14});await rest(160);
 if(click)await page.mouse.click(x,y);
 events.push([Date.now(),sel]);
 await rest(520);
};
const scroll=async(sel,wait=1150)=>{
 await page.locator(sel).first().evaluate(el=>el.scrollIntoView({block:'start',behavior:'smooth'}));
 await rest(wait);
};
try{
 // A visible pointer records actual mouse events. It never intercepts or changes the controls.
 await page.addInitScript(()=>{
   addEventListener('DOMContentLoaded',()=>{
     const dot=document.createElement('span');
     dot.style.cssText='pointer-events:none;position:fixed;margin:-7px;width:14px;height:14px;border:2px solid white;border-radius:50%;background:#0974fa;box-shadow:0 1px 4px #0003,0 0 0 8px #0075ff25;z-index:2000;left:-40px';
     document.body.append(dot);
     addEventListener('mousemove',e=>{dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px'});
     addEventListener('pointerdown',()=>dot.animate([{transform:'scale(1.6)'},{transform:'scale(.83)'},{transform:'scale(1)'}],{duration:420}));
   })
 });
 await page.goto(base); await page.evaluate(()=>document.fonts.ready); await rest(1350);
 await move('[data-preview=tools]');await move('[data-preview=network]');await move('[data-preview=home]');
 await move('[data-watch]');await page.waitForFunction(()=>document.querySelector('video').currentTime>4.8);
 await page.keyboard.press('Escape');await rest(700);
 await scroll('#highlights',1050);await move('.overview-link');await rest(500);
 await scroll('#esim');await scroll('#create',1400);
 await move('[data-side=after]');await rest(630);await move('[data-side=before]');await move('[data-side=after]');
 await scroll('#video',1250);await scroll('#tools');await scroll('#compatibility');
 await move('#compat-device');await page.keyboard.type('iPhone Air',{delay:60});await page.keyboard.press('Escape');
 await move('#compat-ios');await page.keyboard.type('27.0.1',{delay:90});
 await move('#compat-region',false);await page.locator('#compat-region').selectOption('cn');await rest(500);
 await move('.compat-submit button');await page.waitForSelector('[data-compat-result] strong');await rest(1800);
 await scroll('#versions',1550);await move('[data-ipa]',false);await rest(800);
 await move('#main-nav a[href="/guide/"]');await page.waitForSelector('#guide-query');
 await move('#guide-query');await page.keyboard.type('eSIM',{delay:190});await rest(800);
 await move('.nav-actions a[href="/downloads/"]');await page.waitForSelector('.featured [data-ipa]');
 await move('.featured [data-ipa]',false);await rest(1400);
 assert.deepEqual(errors,[]);
 await writeFile(root+'recording.json',JSON.stringify({site:base,browser:browser.version(),size,events,errors},null,2));
}finally{
 await context.close();await browser.close();await server?.close();
}
await rename(await clip.path(),'../capture/interaction.webm');
