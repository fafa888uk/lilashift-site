import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { serve } from './scripts/serve-local.mjs';
import { writeFile } from 'node:fs/promises';
const server={url:'https://fafa888.uk/',close:async()=>{}};
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:false,args:['--window-size=1440,900']});
const out='../evidence/review/';
try{
 const ctx=await b.newContext({viewport:null,reducedMotion:'reduce'});
 const p=await ctx.newPage();
 await p.goto(server.url);await p.bringToFront();
 const result=async()=>p.evaluate(async()=>{await document.fonts.ready;return {outerWidth,innerWidth,dpr:devicePixelRatio,overflow:document.documentElement.scrollWidth-innerWidth}});
 await p.waitForTimeout(800);const original=await result();console.log('Initial size',original);
 for(let i=0;i<7;i++){
  if((await result()).dpr>=original.dpr*2-.01)break;
  execFileSync('xdotool',['key','--clearmodifiers','ctrl+plus']);await p.waitForTimeout(360);
  console.log('Zoom step',await result());
 }
 const results={original,pages:{}};
 for(const route of ['','guide/','downloads/','compatibility/','experience/','features/1/','help/','legal/','changelog/']){
   await p.goto(server.url+route);
   const info=await result();
   console.log('Zoomed',route,info);
   results.pages[route||'/']=info;
   assert.ok(info.overflow<=1);
   assert.ok(Math.abs(info.dpr/original.dpr-2)<.02);
   if(!route){await p.waitForTimeout(1100);
    const rect=await p.evaluate(()=>({x:screenX,y:screenY+outerHeight-innerHeight*devicePixelRatio,w:innerWidth*devicePixelRatio,h:innerHeight*devicePixelRatio}));
    console.log('Browser content area',rect);
    execFileSync('ffmpeg',['-v','error','-f','x11grab','-video_size',rect.w+'x'+rect.h,'-i',process.env.DISPLAY+'+'+rect.x+','+rect.y,'-frames:v','1','-q:v','2','-y',out+'zoom.jpg']);}
 }
 await writeFile(out+'zoom.json',JSON.stringify(results,null,2));
}finally{await b.close();await server.close()}
