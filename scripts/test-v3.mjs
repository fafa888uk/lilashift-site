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
assert.ok(!home.includes('data-scrub-zone')&&!home.includes('data-showroom'),'home must not contain the removed pinned showroom');
assert.equal((read('guide/index.html').match(/ data-feature="/g)||[]).length,json('features.json').features.length);
for(const [i] of json('features.json').features.entries())assert.ok(existsSync(new URL('features/'+i+'/index.html',base)),'feature page '+i);
for(const page of ['index.html','experience/index.html','guide/index.html','help/index.html','compatibility/index.html','downloads/index.html','ota/index.html','changelog/index.html']){
 for(const ref of read(page).matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)){
    const href=ref[1];
    assert.ok(/\/releases\/download\/[^"]+\.ipa$/i.test(href)||href==='https://github.com/fafa888uk/LilaShift-3.0'||href==='https://github.com/fafa888uk/LilaShift-3.0/issues/new/choose',page+' must not require a GitHub document page: '+href);
 }
}
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LiquidGlass.txt',base)));
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LilaShift.txt',base)));
console.log('V3 routes, legacy anchors, metadata, guide count, and fail-closed release rules passed.');
