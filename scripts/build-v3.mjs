import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { channelGroup, recommendedBeta } from '../assets/release-policy.js';
import { presentation, icon } from './presentation-v3.mjs';
import { learning, redirects } from './learn.mjs';
import { labels, aliasFor, howToFor, supportStatus, helpContent } from './support-v3.mjs';

const base = new URL('../', import.meta.url);
// A new generated document must never reuse a cached stylesheet or module from an older layout.
const bundles=['site-v3.css','aurora-4.1.css','community-popup.css','site-v3.js','aurora-4.1.js','community-popup.js','install.css','install.js','native.css','native.js','handbook.css','handbook.js','showcase.css','showcase.js','vendor/embla-carousel.umd.js','vendor/floating-ui.core.umd.js','vendor/floating-ui.dom.umd.js'];
const asset=Object.fromEntries(await Promise.all(bundles.map(async name=>{
  const bytes=await readFile(new URL('assets/'+name,base));
  return [name,'/assets/'+name+'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,12)];
})));
const load = async name => JSON.parse(await readFile(new URL(name,base),'utf8'));
const [catalog, sync, guide, helpSources, communityConfig] = await Promise.all(['data/releases.json','data/sync.json','features.json','data/help-sources.json','data/community.json'].map(load));
// 官网下载钉版（data/download-pin.json，可选）：只回退官网下载置顶，不改 Release/OTA/教程。
// 删除该文件并重新构建即恢复跟随最新正式版；同步任务不会覆盖钉版。
const downloadPin = await load('data/download-pin.json').catch(()=>null);
// 官方社群二维码统一配置（data/community.json）：弹窗与社群页共用，换码只改这一处。
// joinUrl 是群二维码解码出的入群申请链接，与二维码同为 7 天有效，换二维码时必须同步更新 joinUrl。
const joinUrl=/^https:\/\/weixin\.qq\.com\/g\/[\w-]+$/.test(communityConfig.joinUrl||'')?communityConfig.joinUrl:'#';
const qrExpiryMs=Date.parse(communityConfig.qrExpiresAt);
if(!Number.isFinite(qrExpiryMs)||qrExpiryMs-Date.now()<48*3600*1000)console.warn(`[维护提醒] 官方社群二维码${qrExpiryMs<=Date.now()?'已过期':'将在 48 小时内过期'}（${communityConfig.qrExpiresLabel}），请更新 data/community.json 与二维码图片。`);
const site='https://fafa888.uk', hub='https://github.com/fafa888uk/LilaShift-3.0';
const help='/help/#feedback', telegram='https://t.me/LilaShiftUpdates', dev='https://t.me/steam8871';
const logo='/assets/lila-icon.webp';
const esc = x => String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const e=esc, safe=x=>{if(typeof x==='string'&&/^mailto:[^\s<>"]+@[^\s<>"]+$/.test(x))return e(x);try{const u=new URL(x); if(u.protocol==='https:'&&['github.com','fafa888uk.github.io','t.me','fafa888.uk','install.fafa888.uk','vip.fafa888.uk','ai.fafa888.uk','support.apple.com','iloader.app','developer.apple.com','altstore.io','faq.altstore.io','docs.sidestore.io','liquidglass.onemorethink.dev'].includes(u.hostname)&&!u.username&&!u.password)return e(u.href);}catch{}return '#';};
const date=x=>x?new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(x))+' CST':'未公开';
const ts=x=>x?`<time datetime="${e(x)}">${e(date(x))}</time>`:'未公开';
const size=x=>x?`${(x/1048576).toFixed(1)} MiB`:'未公开';

const catalogCount=guide.features.length;
const groups=[...Map.groupBy(guide.features,f=>f.category)];
const featureIndex = new Map(guide.features.map(f=>[f,f.route]));
const groupTitle = name=>name.split(' · ').at(-1);
const latest = channel => catalog.releases.find(r=>r.tag===catalog.latest[channel]);
const stable=latest('stable'),beta=latest('beta');
const pinAssetOk=(pack,kind)=>pack?.status==='verified'&&pack.filename===`LilaShift_${kind}_${downloadPin.tag.slice(1)}_${downloadPin.build}_unsigned.ipa`
  &&pack.url===`https://github.com/fafa888uk/LilaShift-3.0/releases/download/${downloadPin.tag}/${pack.filename}`
  &&Number.isSafeInteger(pack.bytes)&&pack.bytes>0&&/^[a-f0-9]{64}$/.test(pack.sha256);
if(downloadPin&&!(downloadPin.tag===stable?.tag&&Number.isSafeInteger(downloadPin.build)&&pinAssetOk(downloadPin.full,'Full')&&pinAssetOk(downloadPin.free,'Free')))
  throw new Error('data/download-pin.json 钉版数据与当前正式版不一致，拒绝构建');
// 下载置顶对象：钉版时用钉版构建号与双包，其余页面（更新日志/OTA/教程）仍用 stable 真实数据。
const featured=downloadPin?{...stable,build:downloadPin.build,asset:downloadPin.full,freeAsset:downloadPin.free}:stable;
// 正式版 Full 包同域镜像（data/download-mirror.json，可选）：GitHub Release 直连在国内慢且易断，
// 同一文件另在官网服务器同域直出加速（字节数与 SHA-256 与 Release 附件一致，上线前已在服务器核对）。
// 只改渲染出的下载地址，发布数据仍以 GitHub 为准；镜像与当前正式版对不上时拒绝构建，避免挂错包。
const downloadMirror = await load('data/download-mirror.json').catch(()=>null);
if(downloadMirror&&!(downloadMirror.tag===stable?.tag&&downloadMirror.filename===stable?.asset?.filename
  &&downloadMirror.url===site+'/dl/'+downloadMirror.filename))
  throw new Error('data/download-mirror.json 与当前正式版不一致，拒绝构建');
const mirrorUrlFor=r=>downloadMirror&&r?.tag===stable?.tag&&r?.asset?.filename===downloadMirror.filename&&r?.asset?.sha256===stable?.asset?.sha256?downloadMirror.url:null;
const dlUrl=r=>mirrorUrlFor(r)??r?.asset?.url;
// 正式版置顶：Aurora Stable 正式通道永远排第一，其余通道随后（用户 2026-12-13 定版）
const channelOrder={'aurora-stable':0,'aurora-beta':1,stable:2,beta:3,nightly:4};
const channels=[...catalog.ota.channels].sort((a,b)=>(channelOrder[a.id]??99)-(channelOrder[b.id]??99));
const aurora=channels.find(x=>x.id==='aurora-beta'),auroraStable=channels.find(x=>x.id==='aurora-stable');
const available = c => Boolean(c?.status==='published'&&c.signature==='verified'&&c.packageVerified&&c.location&&catalog.releases.some(r=>r.status==='released'&&r.asset?.status==='verified'&&r.asset.url===c.location&&r.asset.sha256===c.sha256&&r.asset.bytes===c.bytes&&r.build===c.build));
const stateMap={published:'已发布清单',draft:'尚未推送',unverified:'状态暂不可用',withdrawn:'已撤回',verified:'最近同步通过',degraded:'部分数据未验证',stale:'同步异常 · 保留旧数据'};
const channelNames={stable:'Stable 经典通道',beta:'Beta 普通测试通道',nightly:'Nightly 每夜通道','aurora-beta':'Aurora Beta 独立测试通道','aurora-stable':'Aurora Stable 正式通道'};
const status=(v,t)=>`<span class="badge ${v==='verified'?'good':v==='stale'||v==='degraded'||v==='unverified'||v==='withdrawn'?'warn':'soft'}">${e(t??stateMap[v]??v)}</span>`;
const verifiedDownload=r=>r?.asset?.status==='verified'&&r.status==='released'
  &&Number.isSafeInteger(r.asset.bytes)&&r.asset.bytes>0&&/^[a-f0-9]{64}$/i.test(r.asset.sha256)
  &&r.asset.url===hub+'/releases/download/'+r.tag+'/'+r.asset.filename;
const releaseId=r=>'release-'+encodeURIComponent(r.tag);
const releaseHref=r=>r?'/downloads/#'+releaseId(r):'/downloads/';
const defs=entries=>`<dl class="facts">${entries.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${v??'—'}</dd></div>`).join('')}</dl>`;
const a=(href,text,cls='')=>`<a${cls?` class="${cls}"`:''} href="${/^(?:\/(?!\/)|#[a-zA-Z][\w-]*$)/.test(href)?e(href):safe(href)}">${e(text)}</a>`;
const btn=(href,text,primary=false)=>a(href,text,primary?'button primary':'button secondary');
const opt=(h,l)=>`<span class="eyebrow">${e(h)}${l?` <span>/</span> ${e(l)}`:''}</span>`;
const sectionTitle=(tag,title,desc)=>`<div class="section-head">${opt(tag)}<h2>${e(title)}</h2>${desc?`<p>${e(desc)}</p>`:''}</div>`;
const mast=(tag,title,desc)=>`<section class="mast">${opt(tag,'LILASHIFT')}<h1>${e(title)}</h1><p>${e(desc)}</p></section>`;
const copy=(val,label)=>val?`<button class="button secondary" type="button" data-copy="${e(val)}">${e(label)}</button>`:'';
// 下载页解释气泡：文案只复述页面与 README 已有口径，由 assets/showcase.js 用 floating-ui 呈现。
const tip=text=>`<button type="button" class="tip" data-tip="${e(text)}" aria-label="说明">?</button>`;
const card=(tag,title,desc,link,label)=>`<article class="card">${opt(tag)}<h3>${e(title)}</h3><p>${e(desc)}</p>${link?a(link,label??'了解更多 ↗','text-link'):''}</article>`;
const paragraph=(s)=>e(s).replace(/\n/g,'<br>');

const packageInfo=r=>r?.asset?.signing==='requires-resigning'?'需重新签名':'IPA 签名未独立确认；安装前请核对';
const otaRecords=catalog.ota.records??[];
const otaPushFor=r=>{
  if(r?.asset?.sha256&&verifiedDownload(r)){
    const c=channels.find(c=>available(c)&&c.build===r.build&&c.sha256===r.asset.sha256&&c.bytes===r.asset.bytes&&c.location===r.asset.url);
    if(c)return c;
  }
  // Historical pushes no longer sit in a live channel manifest. Prove them
  // from the signed channel-manifest records instead: the record must match
  // this release's exact buildNumber and the asset's SHA-256.
  if(Number.isSafeInteger(r?.build)&&r?.asset?.sha256){
    const rec=otaRecords.filter(x=>x.build===r.build&&x.sha256===r.asset.sha256).sort((p,q)=>q.sequence-p.sequence)[0];
    if(rec)return {id:rec.id,sequence:rec.sequence};
  }
  return null;
};
const otaPushText=r=>{
  if(r.status==='withdrawn')return '已撤回';
  const c=otaPushFor(r);
  return c?`已推送 · ${channelNames[c.id]}（清单序号 ${c.sequence}）`:'未见公开 OTA 推送记录 · 仅 GitHub 发布';
};
const [media,matrix,highlights]=await Promise.all(['data/captures.json','data/compatibility.json','data/release-highlights.json'].map(load));
const stableChannel=otaPushFor(stable);
const minimum=stableChannel?.minimumIOS??(stable?.build===58000047?'26.0':null);
const signing=stable?.asset?.signing==='requires-resigning'?'IPA 需重新签名':'IPA 签名状态待确认';
const fullSupport=`全面支持 iOS ${matrix.fullSupport.from}–${matrix.fullSupport.through}`;
const requirements=[minimum&&`最低 iOS ${minimum}`,signing].filter(Boolean).join(' · ');
const install={
  minimum,signing,fullSupport,
  short:[stable?.tag&&`正式版 ${stable.tag}`,fullSupport,requirements].filter(Boolean).join(' · '),
  ota:stableChannel?`App 内 OTA 已推送 · ${channelNames[stableChannel.id]} · ${stable.tag}`:'当前版本暂无已确认的 App 内 OTA 推送。',
  direct:'官网提供证书签名直装（获取 UDID、卡密验证后直接安装），也可下载 IPA 自行签名。'
};
const freePack=verifiedDownload(featured)&&featured?.freeAsset?.status==='verified'
  &&featured.freeAsset.url===featured.asset.url.replace('_Full_','_Free_')
  &&featured.freeAsset.filename===featured.asset.filename.replace('_Full_','_Free_')
  &&featured.freeAsset.filename!==featured.asset.filename&&Number.isSafeInteger(featured.freeAsset.bytes)
  &&featured.freeAsset.bytes>0&&/^[a-f0-9]{64}$/.test(featured.freeAsset.sha256)?featured.freeAsset:null;
const freeDownload=()=>freePack?'<a class="button secondary" data-ipa href="'+safe(freePack.url)+'">'+icon('down')+'下载 Free · '+size(freePack.bytes)+'</a>':'<span class="pack-unavailable">此构建暂无已校验的 Free 包</span>';
const primaryDownload=()=>verifiedDownload(featured)?`<a class="button primary" data-ipa href="${safe(dlUrl(featured))}">${icon('down')}下载 Full · ${size(featured.asset.bytes)}</a><p class="browser-tip" hidden role="status">请从右上角菜单选择「在浏览器中打开」，再下载 IPA。安装请使用符合要求的 iOS 设备。</p>`:'<span>暂无可下载的正式版</span>';
const qr=()=>`<a class="qr" href="${site}/"><img loading="lazy" width="132" height="132" src="/assets/site-qr.png" alt="打开紫序官网 fafa888.uk"><span>手机扫码打开官网</span></a>`;
const present=presentation({e,a,btn,features:guide.features,stable,media,matrix,install,primaryDownload,freeDownload,telegram,qr,card,community:()=>community(true)});
const learn=learning({guide,e,a,btn,copy,present,site,hub,groups,dev,installInfo:install,hasFree:Boolean(freePack)});
const pubNotice=()=>`<aside class="notice">${status(sync.state)} <p>发布数据更新于 ${ts(sync.lastSuccess)}。${sync.state==='verified'?'':'部分信息可能已过期，请稍后重试。'}</p></aside>`;

const distinctReleases=[...new Map(catalog.releases.map(r=>[r.tag,r])).values()];
const releaseBlock=(r,id)=>`<details class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}">
  <summary>${id?`<span id="${e(id)}" class="release-alias" aria-hidden="true"></span>`:''}
    <span class="release-meta">${opt(r.prerelease?'测试版':'正式版')}<b>${e(r.tag)}</b><small>${ts(r.publishedAt)}</small>
    ${status(r.status==='withdrawn'?'withdrawn':verifiedDownload(r)?'verified':'unverified',r.status==='withdrawn'?'已撤回':verifiedDownload(r)?'IPA 校验通过':'暂无已校验的安装包')}</span>
  </summary>
  ${defs([['构建号',e(r.build??'未公开')],['安装包',e(r.asset?.filename??'未选择有效的单一 IPA')],['大小',e(size(r.asset?.bytes))],['签名安装',e(packageInfo(r))],['OTA 推送',e(otaPushText(r))]])}
  ${r.asset?.sha256?`<div class="hash"><span>SHA-256</span><code>${e(r.asset.sha256)}</code></div>`:''}
  <div class="actions">${verifiedDownload(r)?btn(r.asset.url,'下载此版本 IPA',true):''}${verifiedDownload(r)?copy(r.asset.url,'复制下载地址'):''}${r.asset?.sha256?copy(r.asset.sha256,'复制 SHA-256'):''}${copy(site+'/downloads/#'+releaseId(r),'分享此版本')}${a('/changelog/#'+releaseId(r),'阅读本版更新 →','text-link')}</div></details>`;
const otaBlock=c=>`<article class="card release" id="channel-${e(c.id)}" data-channel="${e(c.id)}" data-release="${e(channelGroup(c.id))}"><div class="release-head"><div>${opt('OTA / CHANNEL')}<h3>${e(channelNames[c.id])}</h3></div>${available(c)?status('verified','OTA 已推送'):status(c.status,c.status==='published'?'待验证':stateMap[c.status])}</div>
 ${defs([['版本',e(c.version||'未公开')],['构建号',e(c.build??'未公开')],['序号',e(c.sequence??'未公开')],['清单发布时间',ts(c.releaseAt)],['首次观测到推送',ts(c.firstObservedAt)],['最低系统',e(c.minimumIOS?'iOS '+c.minimumIOS:'未公开')],['更新包大小',e(size(c.bytes))],['清单签名',e(c.signature==='verified'?'Ed25519 已验签':c.signature==='not-signed'?'未签名':'未验证')],['包校验',e(c.packageVerified?'字节数与 SHA-256 一致':'未共同验证')],['适用范围',e(c.rollout==null?'未公开':c.rollout+'% 灰度；设备仍需通过客户端条件检查')]])}
 ${c.sha256?`<div class="hash"><span>SHA-256</span><code>${e(c.sha256)}</code></div>`:''}
 <div class="actions">${available(c)?btn(c.location,'下载对应 OTA 安装包',true):''}${c.sha256?copy(c.sha256,'复制 SHA-256'):''}${catalog.releases.filter(r=>r.build===c.build&&r.asset?.sha256===c.sha256&&r.asset?.sha256).slice(0,1).map(r=>a(releaseHref(r),'查看此版本详情 →','text-link')).join('')}</div>
 ${available(c)&&channelNotes(c).length?`<details><summary>查看该通道更新说明</summary><ul>${channelNotes(c).map(line=>`<li>${e(line)}</li>`).join('')}</ul></details>`:''}</article>`;
const community=(onHome=false)=>`<section class="section${onHome?' wrap':''}" id="community">
  ${sectionTitle('COMMUNITY','官方社群与联系','接收版本通知、交流经验或反馈问题。')}
  <div class="grid four">
    <article class="card">${opt('01 / 微信')}<h3>官方交流群</h3><p>交流安装与使用经验，入群前请核对二维码有效期。</p>
      <a class="text-link" ${onHome?'data-community-invite ':''}href="/community/">扫码加入微信群 →</a></article>
    ${card('02 / Telegram','版本通知','查看正式版与测试版的发布公告。',telegram,'打开更新频道 ↗')}
    ${card('03 / 开发者','联系开发者','咨询证书与签名问题。请勿发送密码、验证码、设备标识或私钥。',dev,'Telegram ↗')}
    <article class="card">${opt('04 / 邮件')}<h3>问题反馈</h3><p>注明版本、机型和复现步骤，移除隐私信息后发至 ${a('mailto:fa@fafa888.uk','fa@fafa888.uk')}。</p>${a(help,'查看反馈指引 →','text-link')}</article>
  </div>
  ${onHome?a('/community/','查看官方社群与入群说明 →','text-link'):''}
</section>`;
const wechatIcon='<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true"><path d="M8.7 4.2C4.9 4.2 1.8 6.9 1.8 10.2c0 1.9 1 3.6 2.7 4.7L3.9 17l2.5-1.3c.7.2 1.5.3 2.3.3.3 0 .7 0 1-.1-.2-.5-.3-1-.3-1.6 0-3.2 3-5.8 6.7-5.8.4 0 .8 0 1.2.1C16.2 5.9 12.8 4.2 8.7 4.2Z"/><path d="M22.2 14.6c0-3-2.8-5.4-6.2-5.4s-6.2 2.4-6.2 5.4 2.8 5.4 6.2 5.4c.7 0 1.4-.1 2-.3l2.1 1.1-.5-1.9c1.6-1 2.6-2.5 2.6-4.3Z"/><circle cx="6.4" cy="9.3" r="1" fill="#07c160"/><circle cx="11.2" cy="9.3" r="1" fill="#07c160"/><circle cx="13.9" cy="13.9" r=".9" fill="#07c160"/><circle cx="18.3" cy="13.9" r=".9" fill="#07c160"/></svg>';
const officialGroup=()=>mast('OFFICIAL COMMUNITY',communityConfig.groupName,'加入微信交流群，获取版本通知、分享使用经验或反馈问题。')+`<section class="section official-group" data-community-page id="wechat-join"><article class="card official-group-card"><div><span class="eyebrow">WECHAT <span>/</span> 官方社群</span><h2>加入微信交流群</h2><p>微信内可直接点下方按钮申请。其他浏览器请保存二维码，再打开微信「扫一扫」从相册识别。电脑上可用手机直接扫码。</p><div class="community-actions"><a class="community-btn community-btn-join" href="${e(joinUrl)}" data-community-join>${wechatIcon}点击申请加入</a><button class="community-btn community-btn-save" type="button" data-community-save>保存二维码</button><button class="community-btn community-btn-wechat" type="button" data-community-open>${wechatIcon}打开微信</button></div><ul class="official-group-notes"><li>申请链接与二维码同为 7 天有效，当前至 <time datetime="${e(communityConfig.qrExpiresAt.slice(0,10))}">${e(communityConfig.qrExpiresLabel)}</time>可用；过期后本页会换新链接与二维码。群人数较多时申请可能需要等待确认。</li><li>请勿在群里发送 Apple ID 密码、验证码、证书私钥、订阅链接等敏感信息。</li><li>反馈问题时请带上紫序版本、设备型号和 iOS 版本，方便定位。</li></ul><p class="community-hint" data-community-hint>若申请页未打开，请保存二维码，在微信「扫一扫」中选择相册识别。</p><p class="community-status" data-community-status aria-live="polite"></p><div class="official-group-expired" data-community-expired hidden>当前申请链接与二维码已过期或暂时无法加载，正在更新。请稍后再来，或先关注 Telegram 更新频道获取版本消息。</div><div class="actions">${btn(telegram,'Telegram 更新频道 ↗')}${btn('/help/#feedback','问题反馈指引')}</div></div><figure class="official-group-qr"><img data-community-qr src="${e(communityConfig.qrImage)}" width="${e(communityConfig.qrWidth)}" height="${e(communityConfig.qrHeight)}" alt="${e(communityConfig.groupName)}微信群二维码，${e(communityConfig.qrExpiresLabel)}有效"><figcaption>${e(communityConfig.groupName)} · 微信扫码加入</figcaption></figure></article></section>`;
const signingHelp=()=>`<section class="section" id="signing">${sectionTitle('INSTALLATION','安装之前，先确认签名','下载后先核对文件摘要、确认签名方式，再装到你的设备上。')}<div class="grid two">${card('01 / INSTALL','下载、校验与签名','核对文件摘要，确认签名与设备条件，再选择可信方式安装。','/help/#install','打开站内安装教程 →')}${card('02 / RECOVERY','先备份，再更新','切换版本前核对应用标识和签名是否一致。','/help/#recovery','查看备份与恢复 →')}</div>${a('/help/#troubleshoot','安装失败、无法验证或闪退？ →','text-link')}</section>`;

const guidePanel=()=>`<section id="guide" data-guide-sheet aria-label="浏览功能">
 <div class="guide-toolbar">
   <div class="guide-controls" role="search" aria-label="搜索与筛选功能">
     <div class="guide-field"><label for="guide-query">搜索功能</label><input type="search" id="guide-query" placeholder="例如 eSIM、备份或 Siri"></div>
     <div class="guide-field guide-select-field"><label for="guide-category">按分类筛选</label><select id="guide-category"><option value="">所有分类（${catalogCount}）</option>${groups.map(([name,items])=>`<option value="${e(name)}">${e(groupTitle(name))}（${items.length}）</option>`).join('')}</select></div>
     <div class="guide-field guide-status-field"><label for="guide-status">功能状态</label><select id="guide-status"><option value="">全部状态</option>${Object.entries(labels).filter(([id])=>guide.features.some(f=>f.status===id)).map(([id,title])=>`<option value="${id}">${e(title)}</option>`).join('')}</select></div>
   </div>
   <div class="guide-meta"><p id="guide-count" aria-live="polite">共 ${catalogCount} 项功能</p><button class="guide-clear" type="button" id="guide-clear" hidden>清除筛选</button><button class="guide-clear" type="button" id="guide-copy-view">复制筛选链接</button></div>
 </div>
 <aside class="guide-rail" aria-label="功能分类" hidden><p>功能分类</p><div class="guide-categories" role="group" aria-label="快捷分类筛选" hidden>${[['',guide.features],...groups].map(([name,items])=>`<button type="button" class="guide-chip" data-guide-category="${e(name)}" aria-pressed="${name?'false':'true'}">${e(name?groupTitle(name):'全部')} <span>${items.length}</span></button>`).join('')}</div></aside>
 <div class="guide-layout">
   <div class="feature-list">${groups.map(([name,items],g)=>`<section class="feature-group" data-guide-group="${e(name)}" aria-labelledby="guide-group-${g}">
     <div class="feature-group-heading"><h2 id="guide-group-${g}">${e(groupTitle(name))}</h2><span data-guide-group-count>${items.length} 项</span></div>
     <div class="feature-grid">${items.map(f=>{
       const i=featureIndex.get(f);
       const how=howToFor(f), verification=supportStatus(f);
       return `${i===75?'<span hidden id="feature-102"></span>':i===97?'<span hidden id="feature-103"></span>':''}<details class="card feature" id="feature-${i}" name="guide-feature" data-feature="${e([f.title,f.english,aliasFor(f),f.category,f.purpose].join(' ').toLowerCase())}" data-category="${e(f.category)}" data-support="${verification.id}">
         <summary><span class="feature-title">${e(f.title)}</span><small class="status-tag" data-state="${verification.id}">${e(verification.label)}</small></summary>
         <div class="feature-body">
           <p class="feature-purpose">${paragraph(f.purpose)}</p>
           <dl class="feature-facts"><div><dt>功能入口</dt><dd>${paragraph(f.entry)}</dd></div><div><dt>适用条件</dt><dd>${paragraph(f.conditions)}</dd></div><div><dt>验证状态</dt><dd><span class="feature-support">${e(verification.label)}</span><br>${paragraph(f.verification)}</dd></div><div><dt>目录版本</dt><dd>${e(guide.sourceVersion)} · ${a('/compatibility/','查询当前版本')}</dd></div></dl>
           ${how?`<details class="guide-how"><summary>查看操作步骤</summary><ol>${how.map(x=>`<li>${e(x)}</li>`).join('')}</ol><p>${e(f.confirm)}</p></details>`:'<p class="muted">此项以支持条件与验证记录为准。</p>'}
           <div class="feature-actions">${a('/features/'+i+'/','完整图文教程 →','text-link')}${a('/tutorial/#backup','备份与恢复说明 →','text-link')}${copy(site+'/guide/#feature-'+i,'复制条目链接')}</div>
         </div>
       </details>`;
     }).join('')}</div></section>`).join('')}</div>
   <aside class="guide-reader card" id="guide-reader" tabindex="-1" role="region" aria-labelledby="guide-reader-title" hidden>
     <div class="guide-reader-heading"><p class="eyebrow">功能详情</p><span class="feature-category" id="guide-reader-category" hidden></span></div>
     <h3 id="guide-reader-title">选择一项功能</h3>
     <div id="guide-reader-hint"><p>选择左侧卡片，查看入口、适用条件与验证状态。</p><h4>常用功能</h4>
      <div class="related">${[[53,'壁纸工坊'],[86,'配置备份'],[75,'网络环境检测']].map(([id,title])=>a('/guide/#feature-'+id,title)).join('')}</div>
      ${a('/help/#faq','查看常见问题 →','text-link')}</div>
     <div id="guide-reader-body"></div>
     <button class="guide-clear" type="button" id="guide-reader-return" hidden>返回选中的条目</button>
   </aside>
 </div>
 <div class="card guide-empty" id="guide-empty" hidden><h3>没有匹配的功能</h3><p>试试功能简称，或清除分类和状态筛选。</p><button class="button secondary" type="button" id="guide-empty-clear">查看全部功能</button></div>
 <dialog class="guide-mobile-sheet" id="guide-sheet" aria-labelledby="guide-sheet-title"><div class="guide-mobile-head"><h3 id="guide-sheet-title"></h3><button class="button secondary" type="button" id="guide-sheet-close" autofocus>关闭详情</button></div><div id="guide-sheet-body"></div></dialog>
 <nav class="related" aria-label="相关指南">${a('/tutorial/','安装教程')}${a('/help/','帮助中心')}${a('/tutorial/#service','购买与远程协助')}${a('/community/#wechat-join','微信交流群')}${a('/changelog/','版本更新')}</nav>
</section>`;
const compareVersions=()=>`<div class="grid two">${[stable,beta].filter(Boolean).map(r=>card(r.prerelease?'AURORA / BETA':'STABLE',r.tag,r.prerelease?recommendedBeta(stable,beta):'日常使用首选；先核对签名与安装要求。','/changelog/#'+releaseId(r),'阅读完整更新 →')).join('')}</div>`;
const home=present.home;
const phaseStrip=c=>{
  const r=catalog.releases.find(r=>r.build===c.build&&r.asset?.sha256===c.sha256);
  const phases=[
   ['安装包发布',Boolean(r&&verifiedDownload(r)),r?`GitHub Release ${r.tag} · 已通过 SHA-256 在线校验`:'未找到与清单摘要一致的公开安装包'],
   ['Manifest 更新',Boolean(c.releaseAt&&c.sequence),`清单序号 ${c.sequence??'—'} · ${c.releaseAt?date(c.releaseAt):'未公开'}`],
   ['正式推送生效',available(c),available(c)?`状态 published · 灰度 ${c.rollout??'—'}% · 清单 Ed25519 已验签`:'尚未达到推送生效条件']
  ];
  return `<article class="card phase-card" data-release="${e(channelGroup(c.id))}"><div class="release-head"><div>${opt('PUSH PHASES')}<h3>${e(channelNames[c.id])} · ${e(c.version||'')}</h3></div></div><ol class="phases">${phases.map(([name,done,desc])=>`<li class="${done?'done':''}"><b>${done?'✓':'·'} ${e(name)}</b><span>${e(desc)}</span></li>`).join('')}</ol></article>`;
};
const ota=()=>mast('OTA UPDATE CENTER','OTA 更新中心','只有公开清单通过验签、与可访问安装包的大小和摘要一致，才标为实际 OTA 推送。GitHub 已发布不等于 OTA 已推送，两者分别核对。')+pubNotice()+filters(true)+`<div class="grid three">${channels.map(otaBlock).join('')}</div>
 <section class="section">${sectionTitle('PUSH PHASES','安装包与推送进度','在应用内检查更新时，请确认所选通道与版本。')}<div class="grid two">${[auroraStable,aurora].filter(Boolean).map(phaseStrip).join('')}</div></section>
 <section class="section">${sectionTitle('HISTORY','通道历史','旧版本仅供查阅。请在 App 中确认当前可用的更新。')}<div class="timeline">${[...new Map((catalog.ota.history??[]).map(h=>[h.version+'|'+h.build+'|'+h.channel+'|'+h.track,h])).values()].map(h=>`<details class="card" data-release="${e(channelGroup(h.track==='aurora'?'aurora-'+h.channel:h.channel))}"><summary><b>${e(h.version)} · Build ${e(h.build)}</b> <small>${e(h.track==='aurora'?'Aurora / '+h.channel:h.channel)} · ${ts(h.releaseAt)}${h.sequence?` · 清单序号 ${e(h.sequence)}`:''}</small></summary><p>${e(h.status==='withdrawn'?'已撤回。':'历史记录；不推荐旧包。')}</p><ul>${channelNotes(h).map(l=>`<li>${e(l)}</li>`).join('')}</ul></details>`).join('')}</div></section>
`;

const compareTable=()=>{const row=(label,fn)=>`<tr><th scope="row">${e(label)}</th>${[featured,beta].map(r=>`<td>${r?fn(r):'暂无公开版本'}</td>`).join('')}</tr>`;
 return `<section class="section" id="compare">${sectionTitle('COMPARE','正式版与测试版对比','按版本核对安装包与 App 内推送。')}<div class="compare-wrap"><table class="compare"><thead><tr><th scope="col">项目</th><th scope="col">正式版 ${e(featured?.tag??'')}</th><th scope="col">测试版 ${e(beta?.tag??'')}</th></tr></thead><tbody>
 ${row('构建号',r=>e(r.build??'未公开'))}
 ${row('发布时间',r=>ts(r.publishedAt))}
 ${row('GitHub 发布',r=>e(r.status==='released'?'已发布':'状态：'+r.status))}
 ${row('OTA 推送',r=>e(downloadPin&&r===featured?`官网下载已回退至 Build ${downloadPin.build}；App 内 OTA 不在此回退范围`:otaPushText(r)))}
 ${row('安装包',r=>e(r.asset?.filename??'未选择有效的单一 IPA')+' · '+e(size(r.asset?.bytes)))}
 ${row('SHA-256',r=>r.asset?.sha256?'<code>'+e(r.asset.sha256)+'</code>':'未公开')}
 ${row('签名安装',r=>e(packageInfo(r)))}
 ${row('建议',r=>e(r.prerelease?recommendedBeta(featured,beta):'日常使用首选；先核对签名与安装要求。'))}
 </tbody></table></div></section>`;};
const packagePanel=(id,pack,desc,get)=>`<section id="${id}" class="package-choice">
 <h3>${id==='full'?'Full <span>内置 VPN</span>'+tip('Full 含内置 VPN 隧道，需要带 packet-tunnel 权限的证书签名；使用免费 Apple 账户自签请选 Free，Free 不含隧道。'):'Free <span>个人自签</span>'}</h3><p>${e(desc)}</p>
 <div class="actions">${get()}</div>
 ${pack?`<details class="verification"><summary>文件信息与 SHA-256 校验</summary>
 ${defs([['文件名',e(pack.filename)],['文件大小',e(pack.bytes)+' 字节'],['签名',e(packageInfo({asset:pack}))+tip('官网提供的是需重新签名的原包，要用你自己的证书签名后才能安装。重签会改变文件摘要，请在签名之前先核对下面的 SHA-256。')]])}
 <div class="hash"><code>${e(pack.sha256)}</code>${tip('SHA-256 是这个文件的指纹。下载后可用帮助页的本机校验工具算一遍，与这里一致，说明文件完整、没有被替换。')}</div>
 <div class="actions">${copy(pack.sha256,'复制 SHA-256')}${copy((downloadMirror&&pack.filename===downloadMirror.filename&&pack.sha256===stable?.asset?.sha256)?downloadMirror.url:pack.url,'复制下载地址')}${a('/help/#install-check','本机校验 →','text-link')}</div></details>`:`<div class="pack-info">${a('/tutorial/#download','查看包型与签名要求 →','text-link')}</div>`}
 </section>`;
// 令牌助手单独展示，并校验仓库内文件。
const tokenHelper={version:'1.0.5',filename:'LilaShiftTokenHelper-1.0.5-unsigned.ipa',bytes:151515,sha256:'0ad36ad826e4b6b52ffb4b75abd936e7a2b88e7724723dee1dc56a644ce74b58',url:'/assets/token-helper/LilaShiftTokenHelper-1.0.5-unsigned.ipa'};
const helperBytes=await readFile(new URL('.'+tokenHelper.url,base));
if(helperBytes.length!==tokenHelper.bytes||createHash('sha256').update(helperBytes).digest('hex')!==tokenHelper.sha256)
  throw new Error('令牌助手文件与发布摘要不一致');
const tokenHelperPanel=()=>`<section id="token-helper" class="package-choice">
 <h3>紫序令牌助手 <span>${e(tokenHelper.version)} · 独立工具</span></h3><p>使用随机包名证书时，可用助手生成三条令牌，再返回紫序导入。助手 IPA 需单独签名。</p>
 <div class="actions"><a class="button secondary" data-ipa href="${tokenHelper.url}">${icon('down')}下载令牌助手 IPA</a></div>
 <details class="verification"><summary>文件信息与 SHA-256 校验</summary>
 ${defs([['文件名',e(tokenHelper.filename)],['文件大小',e(tokenHelper.bytes)+' 字节']])}
 <div class="hash"><code>${e(tokenHelper.sha256)}</code></div>
 <div class="actions">${copy(tokenHelper.sha256,'复制 SHA-256')}${copy(site+tokenHelper.url,'复制下载地址')}${a('/tutorial/#token','令牌助手教程 →','text-link')}</div></details>
 </section>`;
// 官网直装入口：流程页由既有超级签后端（install.fafa888.uk）承载——落地页输卡密取 UDID、
// 已登记设备免卡密直装都在该站完成；下载页只放入口，不在静态站内重做流程。
const directInstallUrl='https://install.fafa888.uk/';
const directInstallPanel=()=>`<section class="package-choice direct-install" aria-label="官网直装">
 <h3>证书签名 · 官网直装 <span>推荐</span></h3>
 <p>用 iPhone 或 iPad 的 Safari 打开直装页，获取 UDID 并输入激活码。签名完成后，展开「本次签名权限」查看核对结果。直接安装即可，无需另行导入证书。已登记的设备可免码重装。</p>
 <div class="actions"><a class="button primary" href="${safe(directInstallUrl)}">开始官网直装 →</a></div>
 <p>紫序软件免费。直装证书 58 元、质保一年（质保期内掉签免费补签）。健康数据等隐私权限由你在系统提示中选择。使用自己的证书请选下方「下载 IPA 自行签名」。</p>
 </section>`;
// 下载 IPA 说明页（/ipa/）：保留安装方式说明，导航直达已校验的正式版 Full。先讲清自行签名的证书条件，再突出官网直装。
const ipaRel=stable,ipaVer=ipaRel.tag.replace(/^v/,'').split('-')[0],ipaFileUrl=ipaRel.asset.url,ipaSize=(ipaRel.asset.bytes/1048576).toFixed(1),ipaDlUrl=dlUrl(ipaRel);
const ipaPage=()=>mast('下载 IPA','下载 IPA · 先选安装方式',`紫序 LilaShift 正式版 v${ipaVer}（构建 ${ipaRel.build}）Full 完整版。软件本身免费开源，安装需要证书签名，一共有两条路：用激活码在官网直装（推荐），或者下载 IPA 自己签名。下面挨个说清。`)+`
 <section class="section"><div class="package-choice direct-install">
 <h3>更省事的选择 · 证书直装 <span class="ipa-rec">推荐</span></h3>
 <p class="ipa-lede">输入激活码，当场签名安装——不用电脑、不用签名工具、不用自己准备证书。</p>
 <ul class="ipa-points">
 <li>签名完成后，展开「本次签名权限」查看核对结果。直接安装即可，无需另行导入证书。</li>
 <li>健康数据等隐私权限由你在系统提示中选择。签名声明不代表已获访问许可。</li>
 <li>后续版本更新直接在官网直装页装新版，不需要再用签名工具导入。</li>
 <li>已登记的设备重装、更新都免激活码，点开就能装。</li>
 <li>配套证书质保一年，掉签免费补签。</li>
 </ul>
 <div class="actions">${btn(directInstallUrl,'立即直装',true)}</div>
 </div></section>
 <section class="section"><div class="package-choice self-sign">
 <h3>IPA 自签版</h3>
 <p>这是给自签用户准备的 IPA 安装包。已经有证书的，下载这个文件，用自己的证书和签名工具签名后安装。提醒一句：证书必须是带完整权限的，权限不全，装上也用不了 VPN 等功能——下面两张卡说得更细。</p>
 <div class="ipa-filebar">${btn(ipaDlUrl,'下载 IPA 文件',true)}<ul class="ipa-badges"><li>版本 ${ipaVer}</li><li>构建 ${ipaRel.build}</li><li>约 ${ipaSize} MiB</li><li>支持 iOS 26.0–27.4 Beta</li></ul></div>
 <p class="ipa-next">签名前，先看下面两张卡，确认你的证书合不合格。本站直下不畅时，可改用 ${a(ipaFileUrl,'GitHub 备用下载 →','text-link')}，是同一文件，SHA-256 一致。</p>
 </div></section>
 <section class="section">${sectionTitle('SIGNING','签名前，先确认你的证书')}
 <div class="grid two">
 <article class="card">${opt('01 / 有证书')}<h3>有证书</h3><p>请确保你的证书是带完整权限的证书（包含 VPN 隧道权限）。权限不全的证书也能装上，但 VPN、自动保活、分享导入等功能会用不了。用全能签、轻松签等签名工具签名后安装即可。</p></article>
 <article class="card">${opt('02 / 没证书')}<h3>没证书</h3><p>可以联系开发者购买，邮箱 ${a('mailto:fa@fafa888.uk','fa@fafa888.uk')}，或进官网社群联系管理员。证书 58 元，质保一年，掉签免费补签。可用功能取决于签名和设备授权。</p><a class="text-link" data-community-invite href="/community/">一键加入微信群 →</a></article>
 </div>
 <p class="inline-tip">本站所有安装包均需重新签名后安装；功能与适用条件以${a('/compatibility/','兼容性页面','text-link')}为准。</p></section>`;
const downloads=()=>mast('下载与安装','下载中心','两种安装方式二选一：证书签名官网直装，或下载 IPA 自行签名。签名前请核对原包的 SHA-256。')+`
 <section class="release-featured">${stable?`<article class="card featured" data-release="stable" id="${e(releaseId(stable))}">
 <span id="stable"></span><div class="release-head"><div>
 <p class="eyebrow">${downloadPin?'官网指定版本':'最新正式版'}</p><h2>${e(featured.tag)} <small>Build ${e(featured.build)}${tip('构建号是每一版紫序唯一的编号。下载时对照构建号与文件名，确认拿到的是同一版；Free 与 Full 不一定同时更新，选包时分别核对。')}</small></h2>
 <p>${e(downloadPin?requirements:fullSupport+' · '+requirements)}。${downloadPin?`官网正式版下载已回退至 Build ${e(downloadPin.build)}。`:''}</p>
 <p class="release-ota">${stable.status==='released'?'GitHub 已发布':'GitHub 发布状态待确认'} · ${e(install.ota)}</p></div>${qr()}</div>
 ${directInstallPanel()}
 <h3 class="package-grid-heading">下载 IPA 自行签名</h3>
 <p class="package-grid-note">下载未签名 IPA，用全能签 / 轻松签等工具配合自己的证书签名安装；证书签名无需令牌。签名前请先核对原包的 SHA-256。</p>
 <div class="package-grid">
 ${packagePanel('full',verifiedDownload(featured)?featured.asset:null,'含网络隧道扩展。需带 packet-tunnel 权限的签名，主应用和扩展都要匹配。',primaryDownload)}
 ${packagePanel('free',freePack,'适用于免费 Apple 账户自签，保留分享扩展，不含内置 VPN 隧道。请核对包型和构建号。',freeDownload)}
 </div>
 <div class="actions">${a('/tutorial/#install','安装与使用教程 →','text-link')}${a('/help/#install-check','校验安装包 →','text-link')}${a('/tutorial/#certificate','证书与签名说明 →','text-link')}${a('/tutorial/#service','购买与远程协助 →','text-link')}${a(dev,'联系开发者 ↗','text-link')}</div>
 <p class="inline-tip">官网直装与下载 IPA 自行签名任选其一。签名成功不代表设备支持所有功能。${a('/compatibility/','查看适配条件 →','text-link')}</p>
 <details class="release-info"><summary>发布时间、更新与分享</summary>
 <p>GitHub 发布时间：${ts(stable.publishedAt)}</p>
 <div class="actions">${a('/ota/','App 内 OTA →','text-link')}${a('/changelog/#'+releaseId(stable),'本版更新 →','text-link')}${copy(site+releaseHref(stable),'分享此版本')}</div></details>
 </article>`:primaryDownload()}</section>
 <div class="grid three waypoints">
 ${card('01','电脑安装','用 Windows 或 Mac 配合自己的 Apple 账户，在 iPhone 上安装紫序。','/help/#install-computer','查看电脑教程 →')}
 ${card('02','手机安装','已有证书和签名工具？在手机上导入证书、签名，安装到主屏幕。','/help/#install-phone','查看手机教程 →')}
 ${card('03','其他方式与更新','了解 SideStore、到期续签，以及已经装过紫序时怎样更新。','/help/#install-other','查看其他方式 →')}</div>
 ${tokenHelperPanel()}
 <section class="section"><h2>版本对比与历史记录</h2><details class="card"><summary>正式版与测试版对比</summary>${compareTable()}</details>
 ${filters()}<details id="history" class="release-archive card"><summary><span>历史版本与测试通道</span> <small>${distinctReleases.filter(r=>r.tag!==stable?.tag).length} 个版本</small></summary>
 <p class="version-advice">${e(recommendedBeta(featured,beta))}</p>
 <div class="grid three archive-list">${distinctReleases.filter(r=>r.tag!==stable?.tag).map(r=>releaseBlock(r,r.tag===beta?.tag?'beta':null)).join('')}</div></details></section>${pubNotice()}`;

function filters(nightly=false){return '<div class="filters" role="group" aria-label="版本通道筛选">'+[['all','全部'],['stable','正式版'],['beta','测试版'],...(nightly?[['nightly','Nightly']]:[])].map(([id,name])=>'<button type="button" class="button secondary" data-filter="'+id+'" aria-pressed="'+(id==='all')+'">'+name+'</button>').join('')+'</div>';}
const publicNotes=r=>{
  const channel=otaPushFor(r);
  const notes=highlights[r.tag]??channel?.notes;
  return notes?.length?`<ul>${notes.map(line=>`<li>${e(line)}</li>`).join('')}</ul>`:`<p>${e(r.name??r.tag)} · ${e(otaPushText(r))}</p>`;
};
const channelNotes=c=>{
 const release=catalog.releases.find(r=>r.build===c.build || (r.asset?.filename&&r.asset.filename.includes(`_${c.build}_`)));
 return highlights[release?.tag]??c.notes??[];
};

const changelog=()=>mast('RELEASE TIMELINE','更新日志','按发布通道筛选版本，展开查看更新内容、发布时间和下载状态。')+`<div class="notice"><p>当前正式版与测试版</p>${a('/experience/','查看真机演示 →','text-link')}</div>${compareVersions()}${filters()}<div class="timeline release-grid">${distinctReleases.map(r=>`<details class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}"><summary><span><b>${e(r.tag)}</b> <small>${r.prerelease?'测试版':'正式版'}</small></span><span>${ts(r.publishedAt)}</span></summary><div class="notes">${publicNotes(r)}</div>${a('/downloads/#'+releaseId(r),'查看此版本下载状态 →','text-link')}</details>`).join('')}</div>`;
const service=()=>mast('SYSTEM STATUS','服务状态','这是公开数据源的最近一次同步与验证结果，不代表所有服务持续在线。')+pubNotice()+`<div class="grid three">${card('SOURCE / OTA','OTA 根清单',`最近记录的序号：${catalog.ota.rootSequence}。根清单与通道状态分开核对。`,'/ota/','查看通道详情 →')}${card('SOURCE / RELEASE','公开版本目录',`最近记录包含 ${catalog.releases.length} 个公开版本。`,'/changelog/','在站内查看发布记录 →')}${card('SOURCE / SITE','官网数据服务','查看最近一次更新的时间与同步结果。','/data/sync.json','查看公开同步状态 →')}</div>`;
const compatibility=()=>mast('兼容性','设备兼容性查询',`当前版紫序${fullSupport}。按机型、系统版本和销售地区查询单项功能条件。这是版本对照，不是设备检测。`)+
 `<section id="checker">${present.checker()}</section>
 <section class="section">${sectionTitle('系统版本','安装与功能支持','符合安装要求，不代表每项功能都适用于你的设备。')}
 <div class="grid three">
 ${card('01 / 安装要求',minimum?'最低 iOS '+minimum:'最低版本待确认',signing+'。安装前请核对证书与扩展权限。','/tutorial/#install','查看安装要求 →')}
 ${card('02 / 当前正式版',fullSupport,'iOS 27.3 和 27.3.1 已有核心读写实测记录。使用 Beta 系统时，请按具体构建号核对功能。','/tutorial/#backup','先备份配置 →')}
 ${card('03 / 旧版教程','紫序 5.8 的适用范围','5.8 的核心预设主要适用于 iOS 27.0–27.2.1。从 27.3 beta 2 起，5.8 不支持核心新写入。更换证书不会改变这一限制。','/guide/','查看目录版本 →')}
 </div></section>
 <section class="section"><h2>系统服务与运营商条件</h2>
 <div class="grid two">
 ${card('Apple 智能','核对系统原生服务','预设与系统服务需分别确认。请在设置中核对机型、语言、地区和模型下载状态。','/tutorial/#siri','查看 Siri 教程 →')}
 ${card('eSIM','分清配置和激活状态','本机显示已配置，不代表套餐已激活。请向运营商确认开通资格，再检查蜂窝联网。','/tutorial/#esim','核对激活和联网 →')}
 </div></section>`;

const feedback=()=>`<section class="section" id="feedback">${sectionTitle('FEEDBACK','反馈与兼容性问题','先查站内指南。若仍需帮助，请只提供复现所需的信息。')}<ol><li>记录 App 构建号、设备型号与 iOS 版本。</li><li>列出操作步骤、预期结果和实际结果。只附脱敏截图或日志，不提供账号、验证码、设备识别码、私钥或订阅。</li><li>准备好后，可通过官方邮箱联系开发者。本站不会自动上传或保存你的报告。</li></ol><div class="actions">${btn('mailto:fa@fafa888.uk','使用邮件发送反馈',true)}${a('/help/#troubleshoot','先查看故障排查 →','text-link')}</div></section>`;
const audit=()=>`<section class="section" id="audit">${sectionTitle('IPA AUDIT','怎样阅读 IPA 审计','审计是对安装包的本地静态检查，不安装、不执行文件，也不保证安全。')}<p>先核对分发渠道和发布方公布的 SHA-256；再检查报告中的包内构成、签名信息和风险说明。不一致、来源不明或风险无法判断时，不要安装。</p>${a('/downloads/','核对公开安装包与摘要 →','text-link')}</section>`;
const support=()=>mast('HELP CENTER','安装帮助与文件校验','选择安装方式，在本机校验原始 IPA，或按问题查找排查和恢复步骤。')+helpContent({e,a,btn,opt,copy,dev,install,stable:featured,primaryDownload,freeDownload,freePack,verifiedDownload})+feedback()+audit()+
 `<section class="section"><details class="card"><summary>更多安装提示</summary><ul>${helpSources.items.map(item=>`<li><strong>${e(item.title)}</strong>：${e(item.summary)}</li>`).join('')}</ul></details></section>`+community();
const about=()=>mast('ABOUT LILASHIFT','关于紫序','紫序 LilaShift 是面向 iPhone 与 iPad 的独立开源系统工具箱，与 Apple Inc. 无关联。')+`<div class="grid two">${card('OPEN SOURCE','项目与维护', '查看项目源码、公开发布及贡献方式。',hub,'访问项目源码 ↗')}${card('DISCLOSURE','能力与风险', '功能目录不代表所有设备均已验证。请阅读适用条件，重要操作前先备份。','/legal/','隐私、条款与许可 →')}</div>${community()}`;
const legal=()=>mast('POLICIES / LICENSE','隐私、条款与开源许可','站点行为说明、第三方服务与项目许可证。网页线性图标由本站绘制，沿用紫序品牌图标。')+`<div class="grid two">${card('PRIVACY','隐私与站点设置','官网前端不请求麦克风、相机或设备识别码，不加载分析追踪脚本。主题选择、功能手册筛选与社群提示偏好，只保存在当前浏览器本地，不上传。查询条件会写入页面网址，分享链接时请先检查。启动图对比使用本地临时图片，刷新或清除即释放。GitHub Pages 托管及外部站点按其政策处理访问数据。')}${card('TERMS','使用条款与免责声明','本站展示公开发布记录与文档，不提供设备支持保证。安装与配置前请备份并确认适用条件。紫序为独立项目，与 Apple Inc. 无关联。')}${card('APP LICENSE','紫序项目许可','源代码及其授权以项目仓库为准。','/assets/vendor/LICENSE-LilaShift.txt','站内查看 GPL-3.0 许可全文 →')}${card('VISUAL COMPONENTS','Liquid Glass UI · MIT','Bilal Abdullah Gürşen；保留 MIT 许可与作者署名。','/assets/vendor/LICENSE-LiquidGlass.txt','站内查看 MIT 许可全文 →')}</div>`;
const nav=[['/experience/','产品体验'],['/guide/','功能中心'],['/downloads/','下载中心'],['/tutorial/','使用教程'],['/compatibility/','兼容性'],['/changelog/','更新日志']];
const moreNav=[['/help/','帮助中心'],['/community/','官方社群'],['/ota/','OTA 更新'],['/status/','服务状态'],['https://vip.fafa888.uk','高速原生家庭节点'],['https://ai.fafa888.uk','AI 中转站']];
const navLink=(path,[href,t])=>{
  const current=path===href?'page':path.startsWith('/features/')&&href==='/guide/'?'location':null;
  return `<a href="${e(href)}"${current?' aria-current="'+current+'"':''}>${e(t)}</a>`;
};
const brand=`<a class="brand" href="/" aria-label="紫序 LilaShift 首页"><img src="/assets/lila-icon-72.webp" width="36" height="36" alt=""><span>紫序 <small>LilaShift</small></span></a>`;
const siteHeader=path=>`<header class="top glass"><div class="nav-shell wrap">
  ${brand}
  <button type="button" class="icon toggle" aria-label="打开导航" aria-expanded="false" aria-controls="main-nav">${icon('menu')}${icon('close')}</button>
  <nav id="main-nav" aria-label="主导航">${nav.map(n=>navLink(path,n)).join('')}<details class="extra-nav"><summary>更多 ${icon('chevron')}</summary><div>${moreNav.map(n=>navLink(path,n)).join('')}</div></details></nav>
  <div class="nav-actions"><button class="icon mode" data-mode type="button" aria-label="切换外观" hidden>${icon('sun')}${icon('moon')}</button><a href="${hub}" class="icon github" aria-label="GitHub 项目"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.9 2.7 1.4 3.4 1.1.1-.7.4-1.2.8-1.5-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.5 4.7 18.5 5 18.5 5c.7 1.6.3 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .5Z"/></svg></a>
   <a href="${verifiedDownload(ipaRel) && /^LilaShift_Full_/.test(ipaRel.asset.filename) ? safe(ipaDlUrl) : '/ipa/'}" class="button primary" data-header-ipa>下载 IPA</a></div></div></header>`;
const footer=()=>`<footer><div class="wrap footer-inner"><div>${brand}<p>独立开源项目 · 与 Apple Inc. 无关联</p><a class="text-link" href="/">fafa888.uk</a></div>
 ${[
  ['产品',[['/experience/','产品体验'],['/guide/','功能中心'],['/downloads/','下载中心'],['/tutorial/','使用教程'],['/compatibility/','兼容性']]],
  ['服务与支持',[['/help/','帮助中心'],['/ota/','OTA 更新'],['/changelog/','更新日志'],['/status/','服务状态']]],
  ['社区',[['/community/','官方社群'],['mailto:fa@fafa888.uk','fa@fafa888.uk'],['/about/','关于紫序'],[telegram,'Telegram 频道 ↗'],[dev,'联系开发者 Telegram ↗'],[hub,'GitHub ↗']]],
  ['相关服务',[['https://vip.fafa888.uk','高速原生家庭节点 ↗'],['https://vip.fafa888.uk/shop','节点商店 ↗'],['https://ai.fafa888.uk','AI 中转站 ↗'],['/legal/','隐私与许可']]]
 ].map(([title,links])=>`<nav aria-label="页脚${title}"><b>${title}</b>${links.map(([u,s])=>a(u,s)).join('')}</nav>`).join('')}</div></footer>`;

const routes={
  '/':['紫序 LilaShift｜iPhone 与 iPad 开源工具箱',`紫序 LilaShift ${fullSupport}。查看真机演示，了解应用个性化、壁纸创作、签名安装与网络诊断，下载已校验的正式版 IPA。`,home],
  '/tutorial/':['使用教程与安装指南','从 Full 和 Free 安装、首次备份到每项功能的入口、操作、验证和恢复，按步骤学习使用紫序。',learn.tutorial],
  '/ota/':['OTA 更新中心','查看紫序 Ed25519 验证的 OTA 通道、构建、SHA-256 和最近同步状态。',ota],
  '/experience/':['产品体验与真机演示',`通过 ${media.captures[0].device} 的五个真机界面和八段操作演示，了解紫序首页、工具、网络、创作与配置备份。`,present.experience],
  '/guide/':['功能中心',`按分类、名称或状态查找 ${catalogCount} 项紫序功能，查看使用条件、功能入口和验证记录。`,()=>mast('功能目录','功能中心',`当前版紫序${fullSupport}。按名称、别名或状态查找 ${groups.length} 类功能。目录按功能目录快照整理，逐项条目均标注来源与验证状态。`)+guidePanel()+`<section class="section" id="old-entries"><h2>已移除的入口</h2><p>以下 ${guide.archived.length} 项已移出当前目录，原链接仍可查看历史说明。</p><div class="related">${guide.archived.map(f=>`<a id="feature-${f.route}" href="/features/${f.route}/">${e(f.title)}</a>`).join('')}</div></section>`],
  '/downloads/':['下载中心与 IPA 校验',`当前版紫序${fullSupport}。查看紫序 ${featured?.tag??''} 构建号、Full 与 Free 可用状态、签名要求、SHA-256、历史版本和 OTA 推送记录。`,downloads],
  '/ipa/':['下载 IPA · 先选安装方式',`下载紫序 LilaShift 正式版 v${ipaVer}（构建 ${ipaRel.build}）Full 完整版 IPA，确认证书权限后用签名工具自行签名安装，或改走官网证书直装。`,ipaPage],
  '/changelog/':['更新日志','查看紫序公开版本和 Aurora 测试版的更新记录。',changelog],
  '/status/':['服务状态','查看公开发布数据与 OTA 清单的最近一次同步结果。',service],
  '/compatibility/':['设备兼容性',`当前版紫序${fullSupport}。按机型、系统版本和地区查询安装要求与功能条件。`,compatibility],
  '/help/':['帮助中心与安装排查','了解如何在 Windows、Mac 或 iPhone 上安装紫序，校验 IPA、管理签名、恢复备份和排查故障。',support],
  '/community/':['官方社群',`微信扫码加入${communityConfig.groupName}，交流版本更新、使用方法与问题反馈。当前二维码${communityConfig.qrExpiresLabel}有效。`,officialGroup],
  '/about/':['关于紫序','了解紫序开源项目、开发者与官方社区。',about],
  '/legal/':['隐私、条款与开源许可','查看紫序的网站行为、使用边界和许可证。',legal]
};
for(const f of [...guide.features,...guide.archived]){
  const archived=f.status==='legacy';
  const description=archived?f.purpose:`${f.purpose} 查看${f.title}的适用条件、操作步骤、验证和恢复方法。`;
  routes['/features/'+f.route+'/']=[f.title+(archived?'｜历史入口说明':'｜使用教程'),description,()=>learn.featurePage(f)];

}
const aliases=new Map([...redirects].map(([old,id])=>['/features/'+old+'/','/features/'+id+'/']));
for(const [old,path] of aliases){
  const [title,desc,render]=routes[path];
  routes[old]=[title+'（旧链接）','此为历史地址。'+desc,render];
}
const shell=(path,title,desc,content)=>{const canonical=aliases.get(path)||path;const visual=path==='/'||path==='/experience/';return `<!doctype html><html lang="zh-CN"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${e(path==='/'?title:title+' ｜ 紫序 LilaShift')}</title><meta name="description" content="${e(desc)}">
  <meta name="color-scheme" content="light dark"><meta name="theme-color" content="#f1edfb">
<meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:site_name" content="紫序 LilaShift">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${site+canonical}">
  <meta property="og:image" content="${site}/assets/lila-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="紫序 LilaShift · iPhone 与 iPad 开源工具箱"><meta name="twitter:card" content="summary_large_image">
  ${path==='/404/'?'<meta name="robots" content="noindex">':`${aliases.has(path)?'<meta name="robots" content="noindex">':''}<link rel="canonical" href="${site+canonical}">`}<link rel="icon" href="${logo}" type="image/webp"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
  <meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="紫序"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <script>try{const theme=localStorage.getItem('lilashift:appearance');document.documentElement.dataset.theme=theme==='dark'||(!theme&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'}catch{}</script>
  <link rel="stylesheet" href="${asset['site-v3.css']}"><link rel="stylesheet" href="${asset['aurora-4.1.css']}"><link rel="stylesheet" href="${asset['community-popup.css']}"><script type="module" src="${asset['site-v3.js']}"></script><script type="module" src="${asset['aurora-4.1.js']}"></script><script type="application/json" id="lilashift-community-config">${JSON.stringify(communityConfig).replace(/</g,'\\u003c')}</script><script type="module" src="${asset['community-popup.js']}"></script>${path==='/help/'?`<link rel="stylesheet" href="${asset['install.css']}"><script type="module" src="${asset['install.js']}"></script>`:''}
  <link rel="stylesheet" href="${asset['native.css']}"><script type="module" src="${asset['native.js']}"></script>${['/','/experience/','/downloads/'].includes(path)?`<link rel="stylesheet" href="${asset['showcase.css']}">`:''}${path==='/tutorial/'||path.startsWith('/features/')?`
  <link rel="stylesheet" href="${asset['handbook.css']}"><script type="module" src="${asset['handbook.js']}"></script>`:''}
  </head><body data-page="${path.split('/')[1]||'home'}"><a class="skip" href="#main">跳到正文</a>${siteHeader(path)}<main id="main" tabindex="-1" class="${visual?'visual-main':'wrap inner'}${path.startsWith('/features/')?' detail':''}">${content}</main>${footer()}
<button class="to-top" type="button" data-to-top aria-label="返回顶部" hidden>↑</button><output class="toast" aria-live="polite"></output>${path==='/'||path==='/experience/'?`<script src="${asset['vendor/embla-carousel.umd.js']}"></script>`:''}${path==='/downloads/'?`<script src="${asset['vendor/floating-ui.core.umd.js']}"></script><script src="${asset['vendor/floating-ui.dom.umd.js']}"></script>`:''}${['/','/experience/','/downloads/'].includes(path)?`<script type="module" src="${asset['showcase.js']}"></script>`:''}${path==='/'?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'SoftwareApplication',name:'紫序 LilaShift',applicationCategory:'UtilitiesApplication',operatingSystem:minimum?'iOS '+minimum:'iOS',softwareVersion:stable?.tag?.replace(/^v/,'')??undefined,url:site+'/',downloadUrl:site+'/downloads/',author:{'@type':'Person',name:'紫序 LilaShift 开发者',url:'https://t.me/steam8871'},image:site+'/assets/lila-share.jpg',sameAs:[hub,telegram]})}</script>`:''}${path==='/ipa/'?`<a class="button primary ipa-sticky-cta" href="${safe(directInstallUrl)}" hidden>立即直装</a>`:''}</body></html>`;};
for(const [path,[title,desc,fn]] of Object.entries(routes)){
  if(path==='/')continue; // 首页为手工维护页面，生成器不覆盖
  const directory=new URL('.'+path,base);
  await mkdir(directory,{recursive:true});
  await writeFile(new URL('index.html',directory),shell(path,title,desc,fn()).replace(/[ \t]+$/gm,''));
}
await writeFile(new URL('robots.txt',base),'User-agent: *\nAllow: /\nSitemap: https://fafa888.uk/sitemap.xml\n');
await writeFile(new URL('sitemap.xml',base),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(routes).filter(key=>!aliases.has(key)).map(path=>`<url><loc>${site+path}</loc><lastmod>${e(String(sync.lastSuccess??'').slice(0,10))}</lastmod></url>`).join('')}</urlset>\n`);
await writeFile(new URL('manifest.webmanifest',base),JSON.stringify({name:'紫序 LilaShift',short_name:'紫序',description:'查看紫序的真实界面，查询设备兼容性并下载 IPA。',lang:'zh-CN',start_url:'/',scope:'/',display:'standalone',background_color:'#F6F6F4',theme_color:'#F6F6F4',icons:[{src:'/assets/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/assets/icon-512.png',sizes:'512x512',type:'image/png'},{src:'/assets/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2)+'\n');
await writeFile(new URL('404.html',base),shell('/404/','未找到页面','此地址没有对应的紫序页面，请返回首页或从功能中心、帮助中心继续查找。',mast('404','没找到这个页面','可能是旧链接或地址有误。')+`<div class="actions">${btn('/','返回首页',true)}${btn('/guide/','查找功能')}${btn('/help/','前往帮助中心')}</div>`));
console.log(`Generated ${Object.keys(routes).length} pages and a 404 from ${catalog.releases.length} releases and ${catalogCount} guide records.`);
