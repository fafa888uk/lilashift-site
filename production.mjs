import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base='https://fafa888.uk/',dir='../evidence/review/';
const sha=x=>createHash('sha256').update(x).digest('hex');
const publicData=JSON.parse(await readFile('data/releases.json','utf8'));
const stable=publicData.releases.find(r=>r.tag===publicData.latest.stable);
const results={time:new Date().toISOString(),release:stable.tag,build:stable.build,routes:[],assets:[],tests:[],external:[]};
const nap=ms=>new Promise(done=>setTimeout(done,ms));
const request=(url,options={})=>fetch(url,{signal:AbortSignal.timeout(25000),...options});
const get=(url,options)=>request(new URL(url,base),options);
const liveScript=(await readFile('index.html','utf8')).match(/\/assets\/site-v3\.js\?v=[a-f0-9]+/)[0];
console.log('Waiting for script',liveScript);
let ready=false;
for(let i=0;i<25;i++){
  const r=await get(''),html=await r.text();
  if(r.ok&&html.includes(liveScript)&&html.includes('data-previews inert')&&html.includes('开启更多能力')&&html.includes('data-ipa href="'+stable.asset.url+'"')){
    ready=true;break;
  }
  console.log('Waiting for Pages propagation',i+1,r.status);await nap(14000);
}
assert.ok(ready,'The default website URL has not switched yet');
for(const [path,expect] of [['','开启更多能力'],['guide/','guide-query'],['experience/','tab-profile'],['compatibility/','compat-device'],['features/1/','功能详情'],['downloads/',stable.asset.url],['ota/','channel-aurora-stable'],['help/','国行强开 AI'],['changelog/',stable.tag],['about/','社区'],['legal/','GPL-3.0'],['status/','服务状态'],['sitemap.xml','https://fafa888.uk/guide/'],['manifest.webmanifest','紫序'],['missing-route-website-check/','没找到这个页面']]){
  const r=await get(path),html=await r.text(),expected=path.startsWith('missing-')?404:200;
  console.log('Route',path||'/',r.status,html.includes(expect));assert.equal(r.status,expected);assert.ok(html.includes(expect),path);
  results.routes.push({path,status:r.status});
}
const home=await readFile('index.html','utf8');
const assets=[...new Set([...home.matchAll(/(?:src|href|poster)="(\/assets\/[^"]+)"/g)].map(m=>m[1]).concat(['/assets/lila-share.jpg','/assets/vendor/LICENSE-LiquidGlass.txt','/assets/vendor/LICENSE-LilaShift.txt','/assets/release-policy.js']))];
for(const path of assets){
  const local=await readFile('.'+path.split('?')[0]);let r=await get(path),body=Buffer.from(await r.arrayBuffer());
  if(sha(body)!==sha(local)){await nap(6000);r=await get(path+(path.includes('?')?'&':'?')+'revision='+sha(local).slice(0,10));body=Buffer.from(await r.arrayBuffer());console.log('Rechecked with revision parameter',path)}
  const info={path,status:r.status,mime:r.headers.get('content-type'),bytes:body.length,identical:sha(body)===sha(local)};
  console.log(JSON.stringify(info));results.assets.push(info);
  assert.ok(r.ok&&info.identical,path);
}
const part=await get('assets/app-preview.mp4',{headers:{Range:'bytes=1048576-1049599'}});
const sample=Buffer.from(await part.arrayBuffer());
results.range={status:part.status,type:part.headers.get('content-type'),contentRange:part.headers.get('content-range'),bytes:sample.length};
console.log('MP4 range',JSON.stringify(results.range));
assert.equal(results.range.type,'video/mp4');assert.ok([200,206].includes(part.status));
if(part.status===206){assert.equal(sample.length,1024);assert.deepEqual(sample,(await readFile('assets/app-preview.mp4')).subarray(1048576,1049600))}
for(const url of ['https://vip.fafa888.uk/','https://vip.fafa888.uk/shop','https://ai.fafa888.uk/','https://t.me/LilaShiftUpdates','https://t.me/steam8871','https://github.com/fafa888uk/LilaShift-3.0']){
  try{const r=await request(url);results.external.push({url,status:r.status});await r.body?.cancel()}catch{results.external.push({url,status:'unreachable'})}
}
console.log('External',JSON.stringify(results.external));
const ipa=await request(stable.asset.url);
assert.ok(ipa.ok,'IPA response '+ipa.status);
const data=Buffer.from(await ipa.arrayBuffer());
results.download={status:ipa.status,bytes:data.length,sha256:sha(data)};
console.log('IPA', JSON.stringify(results.download));assert.equal(data.length,stable.asset.bytes);assert.equal(sha(data),stable.asset.sha256);
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
results.browser=browser.version();
try{
 for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['tablet',820,1180]]){
  const touch=width<1000;
  const context=await browser.newContext({locale:'zh-CN',hasTouch:touch,isMobile:touch,viewport:{width,height}});
  const page=await context.newPage(),errors=[],net=[];
  page.setDefaultTimeout(14000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()]);if(r.request().resourceType()==='media')net.push(r.status())});
  await page.addInitScript(()=>{
    window.lab={lcp:0,cls:0};
    new PerformanceObserver(entries=>{for(const e of entries.getEntries())lab.lcp=Math.round(e.startTime)}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(entries=>{for(const e of entries.getEntries())if(!e.hadRecentInput)lab.cls+=e.value}).observe({type:'layout-shift',buffered:true});
  });
  await page.goto(base);await page.waitForTimeout(2400);
  const lab=await page.evaluate(()=>({...window.lab,cls:+lab.cls.toFixed(4),size:performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize,overflow:document.documentElement.scrollWidth-innerWidth}));
  console.log(name,'cold navigation',JSON.stringify(lab));assert.equal(lab.overflow,0);assert.equal(net.length,0);
  await page.screenshot({path:dir+name+'.jpg',quality:92});
  const click=s=>touch?page.tap(s):page.click(s);
  await click('[data-preview=tools]');await click('[data-preview=network]');
  assert.equal(await page.getAttribute('.gallery','data-selected'),'network');
  await click('[data-watch]');await page.waitForFunction(()=>document.querySelector('video').currentTime>.5);
  await page.locator('video').evaluate(v=>{v.pause();v.currentTime=4});
  await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.currentTime>=3.95&&v.readyState>=2});
  await click('[data-toggle-play]');await page.waitForFunction(()=>document.querySelector('video').currentTime>=4.3);
  const clip=await page.locator('video').evaluate(v=>({url:v.currentSrc,time:v.currentTime,duration:v.duration,width:v.videoWidth,height:v.videoHeight}));
  await click('.movie .icon');
  await click('[data-side=after]');assert.equal(await page.getAttribute('[data-side=after]','aria-pressed'),'true');
  await page.fill('#compat-device','iPhone Air');await page.fill('#compat-ios','27.0.1');await page.selectOption('#compat-region','cn');
  await click('.compat-submit button');
  assert.equal(await page.locator('[data-compat-result] strong').count(),3);
  await page.waitForTimeout(350);
  assert.equal(await page.isVisible('.dock'),false);
  const last=await page.locator('[data-compat-result]>div').last().boundingBox();
  console.log('Full result',name,last.y,last.height,last.y+last.height);
  assert.ok(last.y+last.height<=height+1);
  await page.screenshot({path:dir+name+'-result.jpg',quality:92});
  assert.equal(await page.getAttribute('[data-ipa]','href'),stable.asset.url);
  console.log('Live playback',name,JSON.stringify({net,clip,errors}));assert.deepEqual(errors,[]);
  results.tests.push({name,width,height,lab,clip,net,errors});
  await context.close();
 }
 const emulator=await browser.newContext({locale:'zh-CN',isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
 const p=await emulator.newPage();
 await p.goto(base);
 const session=await emulator.newCDPSession(p);
 const areas=[];
 for(const [width,height,top,bottom,left,right] of [[390,844,47,34,0,0],[844,390,0,21,47,47],[512,780,20,20,0,0]]){
   await p.setViewportSize({width,height});
   const insets={top,bottom,left,right};
   try{await session.send('Emulation.setSafeAreaInsetsOverride',{insets})}catch(e){console.log('Insets API unavailable',e.message);break}
   await p.locator('#intelligence').evaluate(e=>e.scrollIntoView());
   await p.waitForTimeout(250);
   const metrics=await p.evaluate(()=>{
     const h=document.querySelector('.top'),bar=document.querySelector('.dock');
     return {top:parseFloat(getComputedStyle(h).paddingTop),left:parseFloat(getComputedStyle(document.body).paddingLeft),gap:bar.offsetWidth?innerHeight-bar.getBoundingClientRect().bottom:null,overflow:document.scrollingElement.scrollWidth-innerWidth}
   });
   console.log('Safe area emulation',width,JSON.stringify(metrics));
   assert.ok(metrics.overflow<=1&&metrics.top>=top&&metrics.left>=left);
   if(metrics.gap!=null)assert.ok(metrics.gap>=bottom);
   areas.push({width,height,insets,metrics});
 }
 results.safeAreas=areas;
 await emulator.close();
}finally{await browser.close()}
await writeFile(dir+'production.json',JSON.stringify(results,null,2)+'\n');
