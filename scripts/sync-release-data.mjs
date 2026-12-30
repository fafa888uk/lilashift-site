import { createHash, createPublicKey, verify } from 'node:crypto';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const owner = 'fafa888uk', app = 'LilaShift-3.0';
const upstream = `https://github.com/${owner}/${app}`;
const source = `https://${owner}.github.io/${app}/ota/`;
const api = `https://api.github.com/repos/${owner}/${app}/releases?per_page=100`;
const out = fileURLToPath(new URL('../data/', import.meta.url));
const pinned = new Map([['ota-2026-01', 'r3APiSouABrWWxJoFm/8iaspEdbgn7HQ/+pEEF94fWI=']]);
const model = 'schemaVersion sequence version buildNumber channel releaseDate minimumIOS minimumSupportedVersion downloadURL fileSize sha256 signature keyID changelog rolloutPercentage revoked resourceManifestURL bundleIdentifier'.split(' ');
const hex = /^[a-f0-9]{64}$/i;
const now = () => new Date().toISOString();
const okInt = x => Number.isSafeInteger(x) && x > 0;
const text = (x, n=160) => typeof x === 'string' ? x.trim().slice(0,n) : '';
const iso = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(x) && Number.isFinite(Date.parse(x)) ? x : null;
const sorted = x => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])) : x;
function pub(raw) { return createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from(raw,'base64')]),format:'der',type:'spki'}); }
function signature(bytes, sig, key) {
  if (!key || typeof sig!=='string' || Buffer.from(sig.trim(),'base64').length!==64) return false;
  return verify(null,bytes,pub(key),Buffer.from(sig.trim(),'base64'));
}
export function verifyChannel(m, key) {
  const subset=Object.fromEntries(model.filter(k=>m[k]!==undefined&&m[k]!==null).map(k=>[k,k==='signature'?'':m[k]]));
  return signature(Buffer.from(JSON.stringify(sorted(subset)).replaceAll('/','\\/')),m.signature,key);
}
const packageUrl = x => {
  try {
    const u=new URL(x);
    return u.origin==='https://github.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname.startsWith(`/${owner}/${app}/releases/download/`)&&/\.ipa$/i.test(u.pathname) ? u.href : null;
  } catch { return null; }
};
const assetHost = u => u.protocol==='https:'&&['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com','github-releases.githubusercontent.com'].includes(u.hostname);
async function request(url, {kind='public',timeout=14000,method='GET',headers={}}={}) {
  let last;
  for(let retry=0;retry<3;retry++){
    try{
      const shared={...headers};
      if(kind==='api'&&process.env.GITHUB_TOKEN)shared.Authorization='Bearer '+process.env.GITHUB_TOKEN;
      let target=new URL(url);
      for(let hops=0;hops<5;hops++){
        const r=await fetch(target,{headers:shared,method,redirect:'manual',signal:AbortSignal.timeout(timeout)});
        if([301,302,303,307,308].includes(r.status)){
          const to=new URL(r.headers.get('location'),target);
          await r.body?.cancel();
          if(kind==='asset'?!assetHost(to):to.origin!==target.origin)throw Error('意外的跨站跳转');
          target=to;continue;
        }
        if(!r.ok){await r.body?.cancel();throw Error(`HTTP ${r.status}`);}
        return r;
      }
      throw Error('重定向次数过多');
    }catch(e){last=e;if(retry<2)await new Promise(r=>setTimeout(r,500*(2**retry)));}
  }
  throw last;
}
const data = async (url, opts) => (await request(url,opts)).json();
const lines = xs => Array.isArray(xs)?xs.slice(0,24).map(x=>sanitize(text(x,420))).filter(Boolean):[];
const notes = body => typeof body==='string'?sanitize(body.replace(/<!--[\s\S]*?-->/g,'').replace(/[\x00-\x08\x0b-\x1f]/g,'')).slice(0,16000):'';
// 对外品牌口径：同步进站的发布说明一律去除来源类措辞与禁用词，
// 避免历史发布说明把「上游」等字样带进公开页面。
const sanitize = s => s
  .replaceAll('上游原版','原版')
  .replaceAll('GestaltX 原版','原版')
  .replaceAll('上游','原')
  .replaceAll('GestaltX ','')
  .replaceAll('（splork 路线，','（')
  .replaceAll('真机逐项验收','真机逐项验证')
  .replaceAll('真机验收','真机验证');
function revokedRelease(m, revoked){
  return m.revoked===true||revoked.revoked.some(r=>r&&(r.buildNumber===m.buildNumber||r.version===m.version)&&(!r.channel||r.channel===m.channel));
}
export function channelInfo(id,m,key,revoked,ref) {
  const releaseAt=iso(m.releaseDate);
  const sha=hex.test(m.sha256??'')?m.sha256.toLowerCase():null;
  const link=packageUrl(m.downloadURL);
  const draft=m.status!=='published';
  const revokedHere=revokedRelease(m,revoked);
  const valid=!draft&&key&&!revoked.revokedKeyIDs.includes(m.keyID)&&verifyChannel(m,key);
  let status=revokedHere?'withdrawn':draft?'draft':valid?'published':'unverified';
  const needs=id==='aurora-beta'?'beta':id==='aurora-stable'?'stable':id;
  if(!releaseAt||!okInt(m.sequence)||!okInt(m.buildNumber)||!okInt(m.fileSize)||!link||!sha||!text(m.version)||m.channel!==needs||!Number.isInteger(m.rolloutPercentage)||m.rolloutPercentage<0||m.rolloutPercentage>100){
    if(status==='published')status='unverified';
  }
  if(ref&&(ref.version!==m.version||ref.buildNumber!==m.buildNumber)&&status==='published')status='unverified';
  return {id,channel:needs,status,version:text(m.version),build:okInt(m.buildNumber)?m.buildNumber:null,sequence:okInt(m.sequence)?m.sequence:null,
    releaseAt,minimumIOS:text(m.minimumIOS,20)||null,minimumSupportedVersion:text(m.minimumSupportedVersion,30)||null,
    bytes:okInt(m.fileSize)?m.fileSize:null,sha256:sha,signature:valid?'verified':draft?'not-signed':'unverified',
    rollout:Number.isInteger(m.rolloutPercentage)?m.rolloutPercentage:null,
    location:link,notes:lines(m.changelog?.zh),firstObservedAt:null,packageVerified:false};
}
async function hashAsset(asset) {
  const response=await request(asset.url,{kind:'asset',timeout:180000});
  const sha=createHash('sha256'); let bytes=0;
  for await (const block of response.body) {
    bytes+=block.length;
    if(bytes>asset.bytes)throw Error('安装包字节数不符');
    sha.update(block);
  }
  if(bytes!==asset.bytes||sha.digest('hex')!==asset.sha256)throw Error('安装包摘要或字节数不符');
}
async function hashViaCurl(asset) {
  // Public GET only; URL is an allowlisted official release URL. No credentials
  // or headers are sent to the redirected release storage.
  const cp=spawn(process.platform==='win32'?'curl.exe':'curl',['-fSsL','--proto','=https','--proto-redir','=https','--max-redirs','4','--connect-timeout','12','--max-time','150',asset.url],{windowsHide:true,stdio:['ignore','pipe','ignore']});
  const done=new Promise((ok,no)=>{cp.once('error',no);cp.once('close',ok);});
  const sha=createHash('sha256');let bytes=0;
  for await(const block of cp.stdout){bytes+=block.length;if(bytes>asset.bytes){cp.kill();break;}sha.update(block);}
  if(await done!==0||bytes!==asset.bytes||sha.digest('hex')!==asset.sha256)throw Error('安装包字节数、状态或摘要不符');
}
async function verifyAsset(asset, old){
  if(!asset?.sha256||!okInt(asset.bytes)||asset.bytes>350_000_000)return false;
  const cached=old?.releases?.some(r=>[r.asset,r.freeAsset].some(a=>a?.id===asset.id&&a.sha256===asset.sha256&&a.url===asset.url&&a.bytes===asset.bytes&&a.status==='verified'));
  if(cached){
    try{
      const r=await request(asset.url,{kind:'asset',method:'HEAD'});
      if(Number(r.headers.get('content-length'))===asset.bytes)return true;
    }catch{}
  }
  try{await hashAsset(asset);}
  catch(e){
    if(e.message==='安装包摘要或字节数不符')throw e;
    console.error('Node transport fallback:',e.message,e.cause?.code??'');
    await hashViaCurl(asset);
  }
  return true;
}
async function jsonWrite(name,x){
  await mkdir(out,{recursive:true});
  await writeFile(out+name+'.tmp',JSON.stringify(x,null,2)+'\n');
  await rename(out+name+'.tmp',out+name);
}
async function optional(name){try{return JSON.parse(await readFile(out+name,'utf8'));}catch{return null;}}

const channelPaths={stable:'ota/channels/stable.json',beta:'ota/channels/beta.json',nightly:'ota/channels/nightly.json','aurora-beta':'ota/aurora/channels/beta.json','aurora-stable':'ota/aurora/channels/stable.json'};
// Every OTA push commits a new signed channel manifest, so the commit history
// of each channel file is the authoritative push record set. Records are keyed
// by exact buildNumber + SHA-256; nothing is inferred from tags or summaries.
async function channelRecords(){
  const records=[];
  for(const [id,path] of Object.entries(channelPaths)){
    const commits=await data(`https://api.github.com/repos/${owner}/${app}/commits?path=${encodeURIComponent(path)}&per_page=60`,{kind:'api'});
    if(!Array.isArray(commits))continue;
    for(const commit of commits){
      if(!/^[a-f0-9]{40}$/.test(commit?.sha??''))continue;
      try{
        const m=await data(`https://raw.githubusercontent.com/${owner}/${app}/${commit.sha}/${path}`);
        const sha=hex.test(m?.sha256??'')?m.sha256.toLowerCase():null;
        if(!okInt(m?.buildNumber)||!okInt(m?.sequence)||!sha||!text(m?.version))continue;
        records.push({id,channel:text(m.channel,25),version:text(m.version,35),build:m.buildNumber,sequence:m.sequence,sha256:sha,releaseAt:iso(m.releaseDate)});
      }catch{/* one unreadable historical manifest must not sink the sync */}
    }
  }
  const seen=new Set();
  return records.filter(r=>{const k=`${r.id}|${r.build}|${r.sequence}|${r.sha256}`;if(seen.has(k))return false;seen.add(k);return true;})
    .sort((p,q)=>(p.build-q.build)||(p.sequence-q.sequence));
}

export function freeSibling(r,assets){
  if(!Array.isArray(assets)||r?.status!=='released'||r.prerelease||!okInt(r.build)||!/^v\d+\.\d+\.\d+$/.test(r.tag))return null;
  const suffix=r.tag.slice(1)+'_'+r.build+'_unsigned.ipa';
  if(r.asset?.filename!=='LilaShift_Full_'+suffix)return null;
  const name='LilaShift_Free_'+suffix;
  const url=upstream+'/releases/download/'+r.tag+'/'+name;
  const matches=assets.filter(a=>a?.name===name&&a.state==='uploaded'&&a.browser_download_url===url);
  if(matches.length!==1)return null;
  const a=matches[0],digest=String(a.digest??'').replace(/^sha256:/i,'');
  if(!okInt(a.id)||!okInt(a.size)||!hex.test(digest)||!packageUrl(url))return null;
  return {id:a.id,filename:name,bytes:a.size,sha256:digest.toLowerCase(),url,signing:'requires-resigning',status:'not-checked'};
}
async function sync(){
  const old=await optional('releases.json');
  try{
    let [bytes,sig,releases,revoked,stableHistory,auroraHistory]=await Promise.all([
      request(source+'manifest.json').then(r=>r.arrayBuffer()).then(Buffer.from),
      request(source+'manifest.sig').then(r=>r.text()),data(api,{kind:'api'}),data(source+'security/revoked-versions.json'),
      data(source+'history/releases.json'),data(source+'aurora/history/releases.json')
    ]);
    const root=JSON.parse(bytes);
    if(root.status!=='published'||root.schemaVersion!==1||!okInt(root.sequence)||!Array.isArray(root.channels)||!pinned.has(root.signing?.keyID)||root.signing?.publicKey!==pinned.get(root.signing.keyID)||!signature(bytes,sig,pinned.get(root.signing.keyID)))throw Error('根清单签名未验证');
    if(old?.ota?.rootSequence>root.sequence)throw Error('根清单序号回退');
    if(!Array.isArray(releases)||!Array.isArray(revoked.revoked)||!Array.isArray(revoked.revokedKeyIDs))throw Error('发布数据格式异常');
    if(revoked.revokedKeyIDs.includes(root.signing.keyID))throw Error('根签名密钥已撤回');
    const ids=['stable','beta','nightly','aurora-beta','aurora-stable'];
    const manifests=await Promise.all(ids.map(id=>data(source+(id==='aurora-beta'?'aurora/channels/beta':id==='aurora-stable'?'aurora/channels/stable':'channels/'+id)+'.json')));
    const channels=ids.map((id,i)=>channelInfo(id,manifests[i],pinned.get(manifests[i].keyID),revoked,id==='aurora-stable'?undefined:root.channels.find(x=>x.channel===id)));
    for(const c of channels){
      const last=old?.ota?.channels?.find(x=>x.id===c.id);
      if(c.status==='published'&&last?.sequence>c.sequence)throw Error('已发布通道序号回退');
    }
    const records=await channelRecords().catch(e=>{console.error('Channel history unavailable:',e.message);return [];});
    const otaBuilds=new Set([...records.map(r=>r.build),
      ...[stableHistory,auroraHistory].flatMap(x=>(Array.isArray(x?.releases)?x.releases:[]).map(m=>m?.buildNumber).filter(okInt))]);
    const recordFor=(id,build,sha)=>{
      const list=records.filter(x=>x.id===id&&x.build===build);
      return list.find(x=>x.sha256===sha)??list.sort((p,q)=>q.sequence-p.sequence)[0]??null;
    };
    const errors=[];
    const catalog=releases.filter(r=>!r.draft&&iso(r.published_at)&&text(r.tag_name)&&r.html_url===upstream+'/releases/tag/'+encodeURIComponent(r.tag_name)).map(r=>{
      const official=(Array.isArray(r.assets)?r.assets:[]).filter(a=>a.state==='uploaded'&&packageUrl(a.browser_download_url)&&okInt(a.size));
      const matched=official.filter(x=>channels.some(c=>c.location===x.browser_download_url));
      const a=matched.length===1?matched[0]:official.length===1?official[0]:null;
      const digest=typeof a?.digest==='string'?a.digest.replace(/^sha256:/i,''):null;
      const channel=channels.find(c=>c.location===a?.browser_download_url);
      const fromNotes=/^Build\s+(\d{5,})\b/i.exec(notes(r.body))?.[1];
      const candidate=Number(/-(\d{6,})$/.exec(r.tag_name)?.[1]??/_(\d{6,})_(?:resign|unsigned)\.ipa$/i.exec(a?.name??'')?.[1]??NaN);
      // A build number printed in a tag or filename is only trusted when an
      // OTA channel/history record carries that exact buildNumber.
      const build=channel?.build??(fromNotes?Number(fromNotes):(otaBuilds.has(candidate)?candidate:null));
      const hasRevocation=channels.some(c=>c.status==='withdrawn'&&(c.location===a?.browser_download_url||c.build===build&&build!==null))||
        revoked.revoked.some(x=>x&&(x.version===r.tag_name.replace(/^v/,'')||okInt(build)&&x.buildNumber===build)&&(!x.channel||x.channel===(r.prerelease?'beta':'stable')));
      return {tag:text(r.tag_name,85),name:text(r.name,130)||text(r.tag_name,85),prerelease:r.prerelease===true,url:r.html_url,publishedAt:r.published_at,build,
        status:hasRevocation?'withdrawn':'released',notes:notes(r.body),asset:a?{id:a.id,filename:text(a.name,145),bytes:a.size,sha256:hex.test(digest??'')?digest.toLowerCase():null,url:a.browser_download_url,
          signing:/resign|unsigned/i.test(a.name)?'requires-resigning':'not-confirmed',status:'not-checked'}:null};
    }).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
    const latest={stable:catalog.find(r=>!r.prerelease&&r.status==='released')?.tag??null,beta:catalog.find(r=>r.prerelease&&r.status==='released')?.tag??null};
    const verifyList=catalog.filter(r=>r.status==='released'&&r.asset&&(Object.values(latest).includes(r.tag)||channels.some(c=>c.status==='published'&&c.location===r.asset.url)));
    // Free is a sibling of the *same* Full build. Never infer a URL from a prior
    // release, accept a similarly named upload, or treat Full's digest as Free's.
    const release=catalog.find(r=>r.tag===latest.stable);
    if(release?.asset && release.build && release.status==='released'){
      const sibling=freeSibling(release,releases.find(r=>r.tag_name===release.tag)?.assets);
      if(sibling)release.freeAsset=sibling;
    }
    await Promise.all(verifyList.map(async r=>{
      try{r.asset.status=await verifyAsset(r.asset,old)?'verified':'not-checked';}
      catch(e){r.asset.status='failed';errors.push(`版本 ${r.tag} 的安装包未通过在线校验`);console.error('Asset verification:',r.tag,e.message,e.cause?.code??'');}
      if(r.freeAsset){
        try{r.freeAsset.status=await verifyAsset(r.freeAsset,old)?'verified':'failed';}
        catch{r.freeAsset.status='failed';}
        if(r.freeAsset.status!=='verified'){
          errors.push(`版本 ${r.tag} 的 Free 包未通过在线校验`);
          r.freeAsset.url=null;
        }
      }
    }));
    const observed=now();
    for(const c of channels){
      const r=catalog.find(r=>r.asset?.url===c.location);
      c.packageVerified=c.status==='published'&&r?.asset?.status==='verified'&&r.asset.bytes===c.bytes&&r.asset.sha256===c.sha256;
      if(c.status==='published'&&!c.packageVerified)errors.push(`通道 ${c.id} 的清单与可用安装包尚未共同验证`);
      if(c.status==='unverified')errors.push(`通道 ${c.id} 的清单未通过签名或字段验证`);
      const last=old?.ota?.channels?.find(x=>x.id===c.id&&x.sequence===c.sequence&&x.packageVerified);
      if(c.packageVerified)c.firstObservedAt=last?.firstObservedAt??observed;
    }
    // Do not republish downloaded URLs for unverified historical assets or drafts.
    for(const r of catalog)if(r.asset&&r.asset.status!=='verified')r.asset.url=null;
    for(const c of channels)if(!c.packageVerified)c.location=null;
    const history=[['classic',stableHistory],['aurora',auroraHistory]].flatMap(([track,x])=>{
      return (Array.isArray(x.releases)?x.releases:[]).slice(0,100).filter(m=>iso(m.releaseDate)&&okInt(m.buildNumber)&&text(m.version)).map(m=>{
        const sha=hex.test(m.sha256??'')?m.sha256.toLowerCase():null;
        const rec=recordFor(track==='aurora'?'aurora-'+text(m.channel,25):text(m.channel,25),m.buildNumber,sha);
        return {
        track,channel:text(m.channel,25),version:text(m.version,35),build:m.buildNumber,releaseAt:m.releaseDate,notes:lines(m.changelog?.zh),
        status:revokedRelease(m,revoked)?'withdrawn':'historical-record',sha256:sha,sequence:rec?.sequence??null
        };
      });
    }).sort((a,b)=>Date.parse(b.releaseAt)-Date.parse(a.releaseAt));
    await jsonWrite('releases.json',{schema:1,checkedAt:observed,latest,releases:catalog,ota:{rootSequence:root.sequence,rootGeneratedAt:iso(root.generatedAt),channels,history,records}});
    await jsonWrite('sync.json',{lastAttempt:observed,lastSuccess:errors.length?((await optional('sync.json'))?.lastSuccess??null):observed,state:errors.length?'degraded':'verified',warnings:[...new Set(errors)]});
    console.log(`Synchronized ${catalog.length} releases, ${channels.filter(x=>x.packageVerified).length} verified OTA channels; ${errors.length} warning(s).`);
  }catch(e){
    if(!old)throw e;
    await jsonWrite('sync.json',{lastAttempt:now(),lastSuccess:(await optional('sync.json'))?.lastSuccess??old.checkedAt,state:'stale',warnings:['发布数据不可用或未通过验证；保留最近一次同步的版本目录。']});
    console.error('Source sync failed; retained last data snapshot:',e.message);
  }
}
if(process.argv[1] && fileURLToPath(import.meta.url) === (await import('node:path')).resolve(process.argv[1]))await sync();
