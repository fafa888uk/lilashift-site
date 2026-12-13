import {chromium} from 'playwright-core';
import {serve} from './scripts/serve-local.mjs';
import assert from 'node:assert/strict';
const server=await serve(),browser=await chromium.launch({executablePath:process.env.BROWSER_EXE});
const dir='../evidence/review/';
const errors=[];
try{
 for(const [width,height,role] of [[1440,900,'desktop'],[390,844,'mobile'],[820,1180,'tablet'],[320,700,'narrow'],[1024,768,'laptop']]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',locale:'zh-CN',isMobile:width<=820,hasTouch:width<=820});
  const p=await context.newPage();
  p.on('pageerror',err=>errors.push(err.stack));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const shot=async(name)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:dir+name+'.jpg',quality:91})};
  await p.goto(server.url);await shot(role);
  for(const section of ['highlights','intelligence','esim','create','video','compatibility','versions']){
    const el=p.locator('#'+section);await el.evaluate(el=>el.scrollIntoView({block:'start'}));
    if(width===1440||width===390&&['create','compatibility'].includes(section))await shot(role+'-'+section);
  }
  if(width===1440||width===390||width===820){
    for(const path of ['guide','downloads','experience','help','changelog','compatibility','features/1','legal','about','ota','status','404.html']){
      await p.goto(server.url+path+(path==='404.html'?'':'/'));await shot(role+'-'+path.replace('/','-'));
    }
  }
  if(width===390){
    await p.goto(server.url);await p.locator('#tools').evaluate(e=>e.scrollIntoView());await p.waitForSelector('.dock:visible');
    await p.locator('#versions').evaluate(e=>e.scrollIntoView());await p.waitForSelector('.dock',{state:'hidden'});
    await p.locator('[data-watch]').click();
    await p.waitForFunction(()=>document.querySelector('video').currentTime>.3);
    await p.setViewportSize({width:844,height:390});
    await shot('landscape-video');
    await p.locator('.movie .icon').click();
    await p.setViewportSize({width,height});
  }
  await context.close();
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();await server.close()}
