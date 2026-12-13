import {chromium} from 'playwright-core';
import {serve} from './scripts/serve-local.mjs';
import assert from 'node:assert/strict';
const server=await serve(), b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
try{
 for(const [width,height] of [[320,640],[360,800],[375,812],[390,844],[430,932],[640,780]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'zh-CN'});
  p.setDefaultTimeout(6000);
  await p.goto(server.url);
  await p.locator('#intelligence').evaluate(e=>e.scrollIntoView());
  await p.waitForSelector('.dock:visible');
  await p.tap('.dock a[href="#compatibility"]');
  await p.waitForSelector('.dock',{state:'hidden'});
  await p.fill('#compat-device','iPhone Air');await p.fill('#compat-ios','27.0.1');await p.selectOption('#compat-region','cn');
  await p.tap('.compat-submit button');await p.waitForTimeout(350);
  const box=await p.locator('[data-compat-result] > div').last().boundingBox();
  console.log(width+' x '+height,'last result',box,'dock',await p.isVisible('.dock'));
  assert.equal(await p.isVisible('.dock'),false);
  assert.ok(box.y>=60&&box.y+box.height<=height+1);
  await p.close();
 }
}finally{await b.close();await server.close()}
