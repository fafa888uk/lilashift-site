import { channelGroup, recommendedBeta } from '../assets/release-policy.js';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { channelInfo, freeSibling } from './sync-release-data.mjs';
const base=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,base),'utf8');
const json=name=>JSON.parse(read(name));
const published=json('data/releases.json'),sync=json('data/sync.json');
const pages=['','ota','downloads','ipa','changelog','status','compatibility','help','about','legal','experience','guide','tutorial','community'];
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
assert.deepEqual([...home.matchAll(/ data-story-module="([^"]+)"/g)].map(x=>x[1]),['intelligence','esim','create']);
assert.ok(!home.includes('data-story-stage')&&!home.includes('data-rail')&&!home.includes('data-app-tour'),'no sticky stage / rail / tab tour on home');
for(const [id,group] of Object.entries({stable:'stable','aurora-stable':'stable',beta:'beta','aurora-beta':'beta',nightly:'nightly'})){
 assert.equal(channelGroup(id),group);
 assert.ok(read('ota/index.html').includes('data-channel="'+id+'" data-release="'+group+'"'));
}
assert.equal(channelGroup('constructor'),'unknown');
assert.equal(channelGroup('unknown'),'unknown');
assert.equal(channelGroup('aurora-nightly'),'nightly');
assert.equal(channelGroup('future-beta'),'beta');
assert.equal(channelGroup('future-stable'),'stable');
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
for(const {route:i} of json('features.json').features)assert.ok(existsSync(new URL('features/'+i+'/index.html',base)),'feature page '+i);
for(const page of ['index.html','experience/index.html','guide/index.html','help/index.html','compatibility/index.html','downloads/index.html','ota/index.html','changelog/index.html']){
 for(const ref of read(page).matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)){
    const href=ref[1];
    assert.ok(/\/releases\/download\/[^"]+\.ipa$/i.test(href)||href==='https://github.com/fafa888uk/LilaShift-3.0'||(page==='help/index.html'&&href==='https://github.com/claration/feather/wiki/'),page+' must not require a GitHub document page: '+href);
 }
}
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LiquidGlass.txt',base)));
assert.ok(existsSync(new URL('assets/vendor/LICENSE-LilaShift.txt',base)));
const experience=read('experience/index.html');
assert.deepEqual([...experience.matchAll(/id="tab-([^"]+)"/g)].map(m=>m[1]),['home','tools','network','studio','profile']);
assert.ok(!/id="tab-/.test(home));
const order=['brand','highlights','versions','topics','intelligence','esim','create','tools','app-preview','video','compatibility','getting-started','help','community','sponsors'].map(id=>home.indexOf(`id="${id}"`));
assert.ok(order.every((v,i)=>v>=0&&(!i||v>order[i-1])));
for(const k of ['让 iPhone 操作更清晰，更简单。','iPhone 与 iPad 的开源工具箱','立即安装','观看真机演示','快速入口','智能预设与系统服务','从配置到蜂窝联网','更换应用启动图','真机演示，按章节观看'])assert.ok(home.replace(/<[^>]*>/g,'').includes(k),k);
for(const id of ['device','ios','region','feature'])assert.ok(home.includes(`id="compat-${id}"`));
for(const html of [home,read('ota/index.html'),read('changelog/index.html')])assert.doesNotMatch(html,/CI 验证结论|XCTest|真机验收|占位桩|装包管线/);
assert.ok(read('manual/index.html').includes('href="/guide/"'));
for(const text of ['自备证书','电脑和自己的 Apple ID','Apple ID 密码'])assert.ok(read('help/index.html').includes(text));
const matrix=json('data/compatibility.json');
const {from,through}=matrix.fullSupport;
for(const version of [from,through])assert.match(version,/^\d{1,2}\.\d{1,2}$/);
const supportLabel=`全面支持 iOS ${from}–${through}`;
assert.ok(matrix.scope.includes(supportLabel));
for(const path of ['index.html','downloads/index.html','compatibility/index.html','tutorial/index.html','guide/index.html','help/index.html','features/0/index.html']){
  assert.ok(read(path).includes(supportLabel),path+' missing '+supportLabel);
}
for(const r of matrix.records){
  assert.ok(['device','ios','region','feature','source','date','version','build','result'].every(key=>r[key]));
  assert.match(r.ios,/^\d+\.\d+(\.\d+)?$/);
  assert.ok(r.region!=='other'&&matrix.features.some(f=>f.key===r.feature));
}
const release=published.releases.find(r=>r.tag===published.latest.stable);
// 官网下载钉版（data/download-pin.json）存在时，下载置顶应为钉版双包而非最新正式版。
let downloadPin=null;try{downloadPin=json('data/download-pin.json');}catch{}
const featuredAsset=downloadPin?downloadPin.full:release?.asset;
for(const html of [home,read('downloads/index.html')]){
  assert.equal(html.match(/data-ipa href="([^"]+)"/)?.[1],featuredAsset?.url);
  if(release?.asset?.signing==='requires-resigning')assert.match(html,/需重新签名/);
}
const downloads=read('downloads/index.html');
const ipa=read('ipa/index.html');
const ipaRel=published.releases.find(r=>r.tag===published.latest.stable),ipaVer=ipaRel.tag.replace(/^v/,'').split('-')[0],ipaPrev=published.releases.slice(published.releases.indexOf(ipaRel)+1).find(r=>!r.prerelease);
for (const html of [home,ipa,downloads,read('tutorial/index.html')]) {
  assert.equal(html.match(/<a href="([^"]+)" class="button primary" data-header-ipa>/)?.[1],ipaRel.asset.url,'header links to stable Full');
  assert.ok(ipaRel.asset.filename.startsWith('LilaShift_Full_') && ipaRel.asset.status==='verified');
}
for(const text of ['下载 IPA · 先选安装方式',`紫序 LilaShift 正式版 v${ipaVer}（构建 ${ipaRel.build}）Full 完整版。软件本身免费开源，安装需要证书签名，一共有两条路：用激活码在官网直装（推荐），或者下载 IPA 自己签名。下面挨个说清。`,'签名前，先确认你的证书','带完整权限的证书（包含 VPN 隧道权限）','证书 58 元，质保一年，掉签免费补签','更省事的选择 · 证书直装','输入激活码，当场签名安装——不用电脑、不用签名工具、不用自己准备证书。','签名完成后，展开「本次签名权限」查看核对结果。直接安装即可，无需另行导入证书。','后续版本更新直接在官网直装页装新版，不需要再用签名工具导入。','配套证书质保一年，掉签免费补签。','IPA 自签版','这是给自签用户准备的 IPA 安装包。已经有证书的，下载这个文件，用自己的证书和签名工具签名后安装。提醒一句：证书必须是带完整权限的，权限不全，装上也用不了 VPN 等功能——下面两张卡说得更细。','签名前，先看下面两张卡，确认你的证书合不合格。',`版本 ${ipaVer}`,`构建 ${ipaRel.build}`,`约 ${(ipaRel.asset.bytes/1e6).toFixed(1)} MB`,'支持 iOS 26.0–27.4 Beta'])assert.ok(ipa.replace(/<[^>]*>/g,'').includes(text),'ipa page copy: '+text);
assert.ok(!/装上即带全权限|权限一次签全/.test(ipa),'avoid promising device consent');
assert.ok(!ipa.includes('下载 IPA · 自行签名安装')&&!ipa.includes('打开直装页输入激活码'),'ipa page old headline and merged point removed');
assert.ok(!ipa.includes(String(ipaPrev.build))&&!ipa.includes(ipaPrev.tag),'ipa page carries no previous-release version strings');
assert.ok(ipa.includes('package-choice self-sign'),'ipa self-sign section is a secondary card');
assert.ok(ipa.includes('ipa-badges'),'ipa self-sign version badges');
assert.ok(ipa.includes('ipa-rec">推荐</span>'),'ipa direct install card has recommend pill');
assert.ok(ipa.includes(`href="${ipaRel.asset.url}"`),'ipa page file download link');
assert.ok(ipa.includes('href="https://install.fafa888.uk/"'),'ipa page direct install link');
assert.ok(ipa.includes('<a class="text-link" data-community-invite href="/community/">一键加入微信群 →</a>'),'ipa page community invite opens popup in place');
assert.ok(!ipa.includes('进官网社群 →'),'ipa page old community link removed');
assert.ok(ipa.indexOf('更省事的选择 · 证书直装')<ipa.indexOf('下载 IPA 文件'),'ipa page direct install block before self-sign block');
assert.ok(ipa.includes('class="button primary ipa-sticky-cta"'),'ipa page sticky direct install button');
assert.ok(ipa.indexOf('ipa-sticky-cta')>ipa.indexOf('</footer>'),'ipa sticky cta sits after footer as a direct child of body');
assert.ok(ipa.includes('ipa-sticky-cta" hidden')||ipa.includes('ipa-sticky-cta" href')&&ipa.includes('hidden>立即直装'),'ipa sticky cta starts hidden (no-JS fallback stays hidden)');
assert.ok(!home.includes('ipa-sticky-cta')&&!read('downloads/index.html').includes('ipa-sticky-cta'),'sticky button only on ipa page');
assert.ok(downloads.includes('id="full"')&&downloads.includes('id="free"'));
assert.ok(downloads.indexOf('id="full"')<downloads.indexOf('id="free"')&&downloads.indexOf('id="free"')<downloads.indexOf('id="history"'));
assert.ok(read('downloads/index.html').includes('id="token-helper"'),'token helper card keeps its stable anchor');
const files=[...pages.map(p=>(p?p+'/':'')+'index.html'),'404.html',...[...json('features.json').features,...json('features.json').archived].map(f=>`features/${f.route}/index.html`),'features/102/index.html','features/103/index.html'];
const captures=json('data/captures.json').captures;
const htmlPages=new Map(files.map(path=>[path,read(path)]));
const titles=new Set(),descriptions=new Set();
for(const [path,html] of htmlPages){
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
 assert.ok(title&&!titles.has(title),path+' requires an independent title');
 assert.ok(desc&&!descriptions.has(desc),path+' requires an independent description');
 titles.add(title);descriptions.add(desc);
 const bundles=[...html.matchAll(/(?:src|href)="(\/assets\/[^"?]+\.(?:css|js))(?:\?[^"]*)?"/g)].map(m=>m[1]);
 assert.equal(bundles.length,new Set(bundles).size,path+' duplicate bundle');
 assert.doesNotMatch(html,/\s(?:href|src)="(?:#|)"/,path+' has an empty link');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,'Duplicate ID on '+path);
 assert.equal((html.match(/<h1[\s>]/g)||[]).length,1);
 assert.ok(html.includes('content="#f6f6f4"')&&!html.includes('theme-v3.js'));
 for(const m of html.matchAll(/\s(?:href|src|poster|data-full)="([^"]+)"/g)){
  const url=new URL(m[1].replaceAll('&amp;','&'),`https://fafa888.uk/${path}`);
  if(url.origin!=='https://fafa888.uk')continue;
  const dest=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert.ok(existsSync(new URL(dest,base)),`${path} → ${dest}`);
  if(!url.hash)continue;
  const target=htmlPages.get(dest);
  assert.ok(target?.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)||target?.includes(`id="${url.hash.slice(1)}"`),`${path} → ${m[1]}`);
 }
 for(const m of html.matchAll(/(?:src|poster)="\/assets\/(?:shots\/)?([^".]+)\./g)){
   const name=m[1].replace('app-preview-poster','app-preview');
   if(!m[0].includes('/shots/')&&name!=='app-preview')continue;
   const c=captures.find(c=>c.files.includes(name));
   assert.ok(c?.device&&c.version&&c.system&&c.build&&c.source&&c.review&&('captured' in c)&&(c.captured||c.dateEvidence),name);
 }
}
console.log(`Verified ${files.length} generated documents, release destinations, capture records and all internal fragments.`);

/* Shared metadata and release gates */
{
 const manifest=json('manifest.webmanifest');
 assert.equal(manifest.short_name,'紫序');assert.equal(manifest.display,'standalone');
 for(const icon of manifest.icons)assert.ok(existsSync(new URL('.'+icon.src,base)),'manifest icon '+icon.src);
 for(const page of ['index.html','guide/index.html','compatibility/index.html','ota/index.html']){
   const html=read(page);
   assert.ok(html.includes('rel="manifest"'),page+' manifest link');
   assert.ok(html.includes('apple-touch-icon'),page+' touch icon');
   assert.ok(html.includes('/assets/aurora-4.1.css'),page+' 4.1 css');
 }
 assert.ok(!read('guide/index.html').includes('experience-v3.css'),'guide must not ship experience css');
 assert.ok(!read('features/0/index.html').includes('experience-v3.js'),'feature page must not ship experience js');
 assert.ok(!read('index.html').includes('experience-v3'),'home ships no legacy experience bundle');
 assert.ok(read('compatibility/index.html').includes('data-compat-form'),'compat checker present');
 assert.ok(read('compatibility/index.html').includes('不是设备检测'),'compat honest label');
 assert.ok(read('downloads/index.html').includes('id="compare"'),'version compare table');
 assert.ok(read('guide/index.html').includes('id="guide-copy-view"'),'guide copy view');
 assert.ok(!read('404.html').includes('rel="canonical"'),'404 has no canonical');
 const ld=JSON.parse(read('index.html').match(/application\/ld\+json">([^<]+)</)[1]);
 assert.equal(ld['@type'],'SoftwareApplication');assert.ok(!('aggregateRating' in ld)&&!('offers' in ld),'no fabricated rating/price');
 const feats=json('features.json').features;
 assert.equal(feats.length,122);
 assert.equal(new Set(feats.map(f=>f.route)).size,122);
 assert.equal(new Set(feats.map(f=>f.id)).size,122);
 assert.equal(new Set(feats.map(f=>f.category)).size,12);
 assert.equal(feats.filter(f=>f.status==='legacy').length,0);
 for(const [kind,n] of [['预设',44],['页面',72],['注册入口',6]])assert.equal(feats.filter(f=>f.kind===kind).length,n);
 const tutorial=read('tutorial/index.html');
 assert.equal(json('features.json').sourceVersion,'5.8.0 · 58000054');
 assert.deepEqual(json('features.json').archived.map(f=>f.route).sort((a,b)=>a-b),[7,15,16,63,64,84,90]);
 for(const target of ['wechat-join','environment','service','两瓶红牛','免费远程','证书或节点'])assert.ok(tutorial.includes(target),target);
 assert.equal(feats.filter(f=>f.flow).length,6);
 assert.equal(new Set(feats.map(f=>f.steps)).size,122);
 const currentFrames=new Set(captures.find(c=>c.build===58000047).files);
 for(const id of ['install','download','tools','bundle-id','quan-neng','qing-song','iloader','altstore','sidestore','after-install','backup','token','certificate','troubleshoot','q','list','chips','count','dev-preview','siri'])
   assert.ok(tutorial.includes('id="'+id+'"'),'missing tutorial anchor: '+id);
 for(const f of feats){
   const slug='/features/'+f.route+'/';
   const page=read(slug.slice(1)+'index.html');
   assert.ok(page.includes('<h1>'+f.title+'</h1>'),slug+' must match its feature, not its array position');
   assert.ok(tutorial.includes('href="'+slug+'" data-lesson-index='),slug);
   assert.ok(page.includes('验证依据')&&page.includes('功能入口')&&page.includes('恢复方法')&&page.includes('如何确认结果'));
   assert.ok(page.includes('/blob/'+json('features.json').generatedFrom+'/GestaltX/'+f.source),'source '+slug);
   assert.ok(Number.isSafeInteger(f.route)&&f.route>=0);
   assert.ok(f.prepare && f.steps.split('\n').length>=4 && page.includes('data-practice=') && page.includes('/community/#wechat-join'),slug+' missing lesson');
   if(f.flow)assert.ok(f.flow.length>=3&&page.includes('操作路线 · 示意')&&f.frames.length===0&&f.route>=125,'new page diagram '+slug);
   else assert.ok(f.frames.length>=1&&f.shot===f.frames[0].shot,'missing annotated frame '+slug);
   assert.ok(f.steps.split('\n').length>=2&&f.expected!==f.steps.split('\n')[0],slug+' expected result must be distinct');
   assert.equal((page.match(/class="reticle"/g)||[]).length,f.frames.length,slug+' annotated frame count');
   for(const {shot,label,rect:[x,y,w,h]} of f.frames){
     assert.ok(currentFrames.has(shot)&&label&&w>0&&h>0&&x>=0&&y>=0&&x+w<=448&&y+h<=960,'invalid visual callout '+slug);
   }
 }
 const map=read('sitemap.xml');
 for(const [from,to] of [[102,75],[103,97]]){
   assert.ok(!map.includes('/features/'+from+'/'));
   assert.ok(read('features/'+from+'/index.html').includes('rel="canonical" href="https://fafa888.uk/features/'+to+'/"'));
 }
 assert.equal(new Set([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])).size,files.length-3);
 assert.ok(!tutorial.includes('小曦'));
 assert.equal((home.match(/data-preview="/g)||[]).length,5);
 assert.equal((home.match(/data-jump-time="/g)||[]).length,8);
 assert.ok(home.includes('kind="captions"')&&read('assets/native-tour.vtt').startsWith('WEBVTT'));
 for(const path of ['index.html','downloads/index.html','help/index.html']){
   const doc=read(path);
   const featuredFree=downloadPin?downloadPin.free:release?.freeAsset;
   if(featuredFree?.status==='verified'&&featuredAsset?.status==='verified'){
     assert.ok(doc.includes('data-ipa href="'+featuredFree.url+'"'),path+' Free');
     if(path!=='index.html')assert.ok(doc.includes(featuredFree.sha256));
   }else {
     assert.doesNotMatch(doc,/data-ipa href="[^"]*_Free_/);
     assert.ok(doc.includes('此构建暂无已校验的 Free 包'));
   }
 }
 const sample={status:'released',tag:'v5.8.0',build:58000047,asset:{filename:'LilaShift_Full_5.8.0_58000047_unsigned.ipa'}};
 const name='LilaShift_Free_5.8.0_58000047_unsigned.ipa';
 const pkg={name,id:9,size:10,state:'uploaded',digest:'sha256:'+'a'.repeat(64),browser_download_url:'https://github.com/fafa888uk/LilaShift-3.0/releases/download/v5.8.0/'+name};
 assert.equal(freeSibling(sample,[pkg]).status,'not-checked');
 for(const items of [[],[pkg,pkg],[{...pkg,name:'LilaShift_Free.ipa'}],[{...pkg,digest:''}],[{...pkg,browser_download_url:'https://example.org/'+name}]])assert.equal(freeSibling(sample,items),null);
 for(const fields of [{build:58000049},{status:'withdrawn'},{prerelease:true}])assert.equal(freeSibling({...sample,...fields},[pkg]),null);

 for(const [i,f] of feats.entries())for(const k of ['purpose','conditions','entry','steps','expected','confirm','failures','restore','risk','verification'])assert.ok(String(f[k]??'').trim(),'feature '+i+' field '+k);
}
console.log('V3 routes, legacy anchors, metadata, guide count, and fail-closed release rules passed.');

/* 官方社群弹窗与二维码统一配置 */
{
  const cfg=json('data/community.json');
  assert.ok(cfg.qrImage.startsWith('/assets/')&&existsSync(new URL('.'+cfg.qrImage,base)),'community QR asset exists');
  assert.ok(Number.isFinite(Date.parse(cfg.qrExpiresAt))&&cfg.qrExpiresLabel,'community QR expiry configured');
  assert.ok(/^https:\/\/weixin\.qq\.com\/g\/[\w-]+$/.test(cfg.joinUrl||''),'community joinUrl is WeChat group apply link');
  const popupJs=read('assets/community-popup.js'),popupCss=read('assets/community-popup.css');
  assert.ok(popupJs.includes("lilashift_community_popup_seen"),'popup seen key');
  assert.ok(!popupJs.includes('sessionStorage'),'popup must not rely on sessionStorage');
  assert.ok(popupJs.includes('weixin://'),'open WeChat scheme');
  assert.ok(popupJs.includes('localStorage.getItem(SEEN_KEY)')&&popupJs.includes('data-community-invite')&&home.includes('data-community-invite'),'persist first view and keep manual invite');
  assert.ok(popupCss.includes('rgb(7 193 96'),'WeChat green glass button');
  assert.ok(popupJs.includes("'image/jpeg'")&&popupJs.includes('lilashift-official-group-qr.jpg'),'save as photo jpg');
  for(const page of ['index.html','community/index.html','downloads/index.html']){
    const html=read(page);
    assert.ok(html.includes('id="lilashift-community-config"'),page+' community config embedded');
    assert.ok(html.includes(cfg.qrImage)||page!=='community/index.html',page+' uses shared QR');
    assert.ok(html.includes('官方社群'),page+' nav renamed');
    assert.ok(!html.includes('官方群组'),page+' old nav name removed');
  }
  const communityPage=read('community/index.html');
  assert.ok(communityPage.includes('data-community-save')&&communityPage.includes('data-community-open'),'community page actions');
  assert.ok(communityPage.includes('data-community-join')&&communityPage.includes(cfg.joinUrl)&&communityPage.includes('点击申请加入'),'community page join apply button');
  assert.ok(popupJs.includes('data-community-join')&&popupJs.includes('点击申请加入'),'popup join apply button');
  assert.ok(popupJs.includes('config?.groupName') && !popupJs.includes('官方交流群 2 群'),'popup reads current group name from shared config');
  assert.ok(communityPage.includes(cfg.groupName),'community page uses the configured group');
  assert.ok(!communityPage.includes('官方交流群微信群二维码')&&!communityPage.includes('官方交流群 · 微信扫码加入'),'community page old main-group naming removed');
  assert.ok(communityPage.includes(cfg.qrExpiresLabel),'community page expiry label from config');
}
console.log('Community popup, shared QR config and nav rename passed.');
