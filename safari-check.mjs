import { spawn } from 'node:child_process';
import { serve } from './scripts/serve-local.mjs';
import assert from 'node:assert/strict';
const binary='/usr/bin/safaridriver';
const server=await serve(), driver=spawn(binary,['-p','4778'],{stdio:'inherit'});
const api=async (path,body,method)=>{
 const response=await fetch('http://127.0.0.1:4778/'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});
 const {value}=await response.json();
 if(value?.error)throw Error(value.message||value.error);
 return value;
};
let session='';
try{
 await new Promise(ok=>setTimeout(ok,1400));
 const start=await api('session',{capabilities:{alwaysMatch:{browserName:'safari'}}});
 session='session/'+start.sessionId;
 console.log('Safari '+start.capabilities.browserVersion);
 const run=script=>api(session+'/execute/sync',{script,args:[]});
 await api(session+'/url',{url:server.url});
 await run("document.querySelector('[data-preview=network]').click()");
 assert.equal(await run("return document.querySelector('.gallery').dataset.selected"),'network');
 assert.equal(await run("return document.querySelectorAll('.overview-link').length"),3);
 assert.equal(await run("return document.querySelectorAll('[data-ipa]').length"),1);
 await run("document.querySelector('[data-watch]').click()");
 await new Promise(ok=>setTimeout(ok,1300));
 const state=await run("const v=document.querySelector('video');return {time:v.currentTime,playing:!v.paused,playbackHint:!document.querySelector('.media-recovery').hidden}");
 console.log("Safari state "+JSON.stringify(state));
 assert.ok(state.playing||state.playbackHint);
 console.log('Safari smoke passed');
}catch(e){if(session)throw e;console.log('Safari session unavailable: '+e.message.slice(0,220))}
finally{if(session)await api(session,undefined,'DELETE').catch(()=>{});driver.kill();await server.close()}
