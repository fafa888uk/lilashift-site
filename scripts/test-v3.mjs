import { channelGroup, recommendedBeta } from '../assets/release-policy.js';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { channelInfo } from './sync-release-data.mjs';
const base=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,base),'utf8');
const json=name=>JSON.parse(read(name));
const published=json('data/releases.json'),sync=json('data/sync.json');
const pages=['','ota','downloads','changelog','status','compatibility','help','about','legal','experience','guide'];
assert.equal(published.schema,1);
assert.ok(published.releases.length>0);
assert.ok(published.ota.rootSequence>0);
assert.ok(['verified','stale','degraded'].includes(sync.state));
const held=channelInfo('beta',{status:'draft-unpublished',channel:'beta',version:'6.0.0'},null,{revoked:[],revokedKeyIDs:[]});
assert.equal(held.status,'draft');
assert.equal(held.packageVerified,false);
const withdrawn=channelInfo('beta',{status:'published',channel:'beta',version:'6.0.0',revoked:true},null,{revoked:[],revokedKeyIDs:[]});
assert.equal(withdrawn.status,'withdrawn');
for(const r of published.releases){
 if(!r.asset?.url)continue;
 assert.equal(r.status,'released');assert.equal(r.asset.status,'verified');
 assert.match(r.asset.sha256,/^[a-f0-9]{64}$/);
 assert.match(r.asset.url,/^https:\/\/github\.com\/fafa888uk\/LilaShift-3\.0\/releases\/download\/.+\.ipa$/i);
}
for(const c of published.ota.channels){
 if(!c.packageVerified){assert.equal(c.location,null);continue;}
 assert.equal(c.status,'published');assert.equal(c.signature,'verified');
 assert.ok(published.releases.some(r=>r.asset?.url===c.location&&r.asset.sha256===c.sha256&&r.asset.bytes===c.bytes));
}
for(const p of pages){
 const path=p?p+'/':'',html=read(path+'index.html');
 assert.match(html,/<html lang="zh-CN">/);assert.match(html,/<h1[\s>]/);
 assert.ok(html.includes('href="https://fafa888.uk/'+path+'"'));
 assert.match(html,/property="og:image"/);
 assert.equal((html.match(/<h1[\s>]/g)||[]).length,1);
 for(const ref of html.matchAll(/(?:href|src)="(\/[^"#?]+)"/g)){
   const href=new URL(ref[1].replace(/&amp;/g,'&'),'https://fafa888.uk');
   assert.equal(href.origin,'https://fafa888.uk');
   const target=href.pathname.replace(/\/$/,'/index.html');
   assert.ok(existsSync(new URL('.'+target,base)),path+' link exists '+target);
 }
}
const home=read('index.html');
// Aurora Web 3.0 IA: home carries the story acts and entry anchors only;
// the full manual lives on /guide/ (count asserted there at full strength).
for(const anchor of ['features','help','signing','versions','highlights','intelligence','esim','network','engine','tools','create','security','app-preview'])assert.ok(home.includes('id="'+anchor+'"'),'home anchor '+anchor);
assert.deepEqual([...home.matchAll(/ data-scene="([^"]+)"/g)].map(x=>x[1]),['brand','aurora','intelligence','esim','network','create','engine','security']);
assert.equal((home.match(/ data-story-stage/g)||[]).length,1);
for(const [id,group] of Object.entries({stable:'stable','aurora-stable':'stable',beta:'beta','aurora-beta':'beta',nightly:'nightly'})){
 assert.equal(channelGroup(id),group);
 assert.ok(read('ota/index.html').includes('data-channel="'+id+'" data-release="'+group+'"'));
}
assert.equal(channelGroup('constructor'),null);
assert.equal(channelGroup('unknown'),null);
const v=(build)=>({build,status:'released',asset:{status:'verified'}});
assert.match(recommendedBeta(v(20),v(16)),/较早测试版本/);
assert.doesNotMatch(recommendedBeta(v(20),v(20)),/较早测试版本/);
assert.doesNotMatch(recommendedBeta(v(20),v(22)),/较早测试版本/);
assert.match(recommendedBeta(v(20),null),/暂无已校验/);
const ids=[...read('downloads/index.html').matchAll(/id="(release-[^"]+)"/g)].map(x=>x[1]);
assert.equal(ids.length,new Set(ids).size);
assert.equal(ids.length,new Set(published.releases.map(r=>r.tag)).size);
assert.match(read('help/index.html'),/id="feedback"/);
assert.match(read('help/index.html'),/id="audit"/);
assert.equal((read('guide/index.html').match(/ data-feature="/g)||[]).length,json('features.json').features.length);
for(const [i] of json('features.json').features.entries())assert.ok(existsSync(new URL('features/'+i+'/index.html',base)),'feature page '+i);
for(const page of ['index.html','experience/index.html','guide/index.html','help/index.html','compatibility/index.html','downloads/index.html','ota/index.html','changelog/index.html']){
 for(const ref of read(page).matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)){
    const href=ref[1];
    assert.ok(/\/releases\/download\/[^"]+\.ipa$/i.test(href)||href==='https://github.com/fafa888uk/LilaShift-3.0',page+' must not require a GitHub document page: '+href);
 }
}
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LiquidGlass.txt',base)));
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LilaShift.txt',base)));
console.log('V3 routes, legacy anchors, metadata, guide count, and fail-closed release rules passed.');
