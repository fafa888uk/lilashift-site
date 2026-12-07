import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { channelInfo } from './sync-release-data.mjs';
const base=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,base),'utf8');
const json=name=>JSON.parse(read(name));
const published=json('data/releases.json'),sync=json('data/sync.json');
const pages=['','ota','downloads','changelog','status','compatibility','help','about','legal'];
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
   const target=ref[1].replace(/\/$/,'/index.html');
   assert.ok(existsSync(new URL('.'+target,base)),path+' link exists '+target);
 }
}
const home=read('index.html');
for(const anchor of ['features','guide','help','signing','download-section'])assert.ok(home.includes('id="'+anchor+'"'));
assert.equal((home.match(/ data-feature="/g)||[]).length,json('features.json').features.length);
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LiquidGlass.txt',base)));
console.log('V3 routes, legacy anchors, metadata, guide count, and fail-closed release rules passed.');
