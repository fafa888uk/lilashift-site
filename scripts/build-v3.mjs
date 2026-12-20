import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { channelGroup, recommendedBeta } from '../assets/release-policy.js';
import { presentation, icon } from './presentation-v3.mjs';
import { aliasFor, howToFor, supportStatus, helpContent } from './support-v3.mjs';

const base = new URL('../', import.meta.url);
// A new generated document must never reuse a cached stylesheet or module from an older layout.
const bundles=['site-v3.css','aurora-4.1.css','community-popup.css','site-v3.js','aurora-4.1.js','community-popup.js','install.css','install.js'];
const asset=Object.fromEntries(await Promise.all(bundles.map(async name=>{
  const bytes=await readFile(new URL('assets/'+name,base));
  return [name,'/assets/'+name+'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,12)];
})));
const load = async name => JSON.parse(await readFile(new URL(name,base),'utf8'));
const [catalog, sync, guide, helpSources, communityConfig] = await Promise.all(['data/releases.json','data/sync.json','features.json','data/help-sources.json','data/community.json'].map(load));
// 官方社群二维码统一配置（data/community.json）：弹窗与社群页共用，换码只改这一处。
// joinUrl 是群二维码解码出的入群申请链接，与二维码同为 7 天有效，换二维码时必须同步更新 joinUrl。
const joinUrl=/^https:\/\/weixin\.qq\.com\/g\/[\w-]+$/.test(communityConfig.joinUrl||'')?communityConfig.joinUrl:'#';
const qrExpiryMs=Date.parse(communityConfig.qrExpiresAt);
if(!Number.isFinite(qrExpiryMs)||qrExpiryMs-Date.now()<48*3600*1000)console.warn(`[维护提醒] 官方社群二维码${qrExpiryMs<=Date.now()?'已过期':'将在 48 小时内过期'}（${communityConfig.qrExpiresLabel}），请更新 data/community.json 与二维码图片。`);
// The archived guide includes installation floors from older releases. Keep historical evidence intact.
for(const f of guide.features) f.conditions=f.conditions.replace(/可运行紫序 [\d.]+ 的 iPhone／iPad（最低系统以安装页[^）]*）/g,'符合当前安装要求的 iPhone 或 iPad');
const site='https://fafa888.uk', hub='https://github.com/fafa888uk/LilaShift-3.0';
const help='/help/#feedback', telegram='https://t.me/LilaShiftUpdates', dev='https://t.me/steam8871';
const logo='/assets/lila-icon.webp';
const esc = x => String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const e=esc, safe=x=>{if(typeof x==='string'&&/^mailto:[^\s<>"]+@[^\s<>"]+$/.test(x))return e(x);try{const u=new URL(x); if(u.protocol==='https:'&&['github.com','fafa888uk.github.io','t.me','fafa888.uk','vip.fafa888.uk','ai.fafa888.uk','developer.apple.com','altstore.io','faq.altstore.io','docs.sidestore.io','liquidglass.onemorethink.dev'].includes(u.hostname)&&!u.username&&!u.password)return e(u.href);}catch{}return '#';};
const date=x=>x?new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(x))+' CST':'未公开';
const ts=x=>x?`<time datetime="${e(x)}">${e(date(x))}</time>`:'未公开';
const size=x=>x?`${(x/1048576).toFixed(1)} MiB`:'未公开';

const catalogCount=guide.features.length;
const groups=[...Map.groupBy(guide.features,f=>f.category)];
const featureIndex = new Map(guide.features.map((f,i)=>[f,i]));
const groupTitle = name=>name.split(' · ').at(-1);
const latest = channel => catalog.releases.find(r=>r.tag===catalog.latest[channel]);
const stable=latest('stable'),beta=latest('beta');
// 正式版置顶：Aurora Stable 正式通道永远排第一，其余通道随后（用户 2026-12-13 定版）
const channelOrder={'aurora-stable':0,'aurora-beta':1,stable:2,beta:3,nightly:4};
const channels=[...catalog.ota.channels].sort((a,b)=>(channelOrder[a.id]??99)-(channelOrder[b.id]??99));
const aurora=channels.find(x=>x.id==='aurora-beta'),auroraStable=channels.find(x=>x.id==='aurora-stable');
const available = c => Boolean(c?.status==='published'&&c.signature==='verified'&&c.packageVerified&&c.location&&catalog.releases.some(r=>r.status==='released'&&r.asset?.status==='verified'&&r.asset.url===c.location&&r.asset.sha256===c.sha256&&r.asset.bytes===c.bytes&&r.build===c.build));
const stateMap={published:'已发布清单',draft:'尚未推送',unverified:'状态暂不可用',withdrawn:'已撤回',verified:'最近同步通过',degraded:'部分数据未验证',stale:'同步异常 · 保留旧数据'};
const channelNames={stable:'Stable 经典通道',beta:'Beta 普通测试通道',nightly:'Nightly 每夜通道','aurora-beta':'Aurora Beta 独立测试通道','aurora-stable':'Aurora Stable 正式通道'};
const status=(v,t)=>`<span class="badge ${v==='verified'?'good':v==='stale'||v==='degraded'||v==='unverified'||v==='withdrawn'?'warn':'soft'}">${e(t??stateMap[v]??v)}</span>`;
const verifiedDownload=r=>r?.asset?.status==='verified'&&r.status==='released'&&r.asset.url;
const releaseId=r=>'release-'+encodeURIComponent(r.tag);
const releaseHref=r=>r?'/downloads/#'+releaseId(r):'/downloads/';
const defs=entries=>`<dl class="facts">${entries.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${v??'—'}</dd></div>`).join('')}</dl>`;
const a=(href,text,cls='')=>`<a${cls?` class="${cls}"`:''} href="${href.startsWith('/')?e(href):safe(href)}">${e(text)}</a>`;
const btn=(href,text,primary=false)=>a(href,text,primary?'button primary':'button secondary');
const opt=(h,l)=>`<span class="eyebrow">${e(h)}${l?` <span>/</span> ${e(l)}`:''}</span>`;
const sectionTitle=(tag,title,desc)=>`<div class="section-head">${opt(tag)}<h2>${e(title)}</h2>${desc?`<p>${e(desc)}</p>`:''}</div>`;
const mast=(tag,title,desc)=>`<section class="mast">${opt(tag,'LILASHIFT')}<h1>${e(title)}</h1><p>${e(desc)}</p></section>`;
const copy=(val,label)=>val?`<button class="button secondary" type="button" data-copy="${e(val)}">${e(label)}</button>`:'';
const card=(tag,title,desc,link,label)=>`<article class="card">${opt(tag)}<h3>${e(title)}</h3><p>${e(desc)}</p>${link?a(link,label??'了解更多 ↗','text-link'):''}</article>`;
const paragraph=(s)=>e(s).replace(/\n/g,'<br>');

const packageInfo=r=>r?.asset?.signing==='requires-resigning'?'需重新签名':'IPA 签名未独立确认；安装前请核对';
const otaPushFor=r=>{
  if(!verifiedDownload(r)||!r?.asset?.sha256)return null;
  return channels.find(c=>available(c)&&c.build===r.build&&c.sha256===r.asset.sha256&&c.bytes===r.asset.bytes&&c.location===r.asset.url)??null;
};
const otaPushText=r=>{
  if(r.status==='withdrawn')return '已撤回';
  const c=otaPushFor(r);
  return c?`已推送 · ${channelNames[c.id]}（清单序号 ${c.sequence}）`:'未见公开 OTA 推送记录 · 仅 GitHub 发布';
};
const [media,matrix,highlights]=await Promise.all(['data/captures.json','data/compatibility.json','data/release-highlights.json'].map(load));
const stableChannel=otaPushFor(stable);
const minimum=stableChannel?.minimumIOS??null;
const signing=stable?.asset?.signing==='requires-resigning'?'IPA 需重新签名':'IPA 签名状态待确认';
const install={
  minimum,signing,
  short:[stable?.tag&&`正式版 ${stable.tag}`,minimum&&`iOS ${minimum} 起`,signing].filter(Boolean).join(' · '),
  ota:stableChannel?`App 内 OTA 已推送 · ${channelNames[stableChannel.id]} · ${stable.tag}`:'当前版本暂无已确认的 App 内 OTA 推送。',
  direct:'网站仅提供安装包下载，暂不支持直接安装。'
};
const primaryDownload=()=>verifiedDownload(stable)?`<a class="button primary" data-ipa href="${safe(stable.asset.url)}">${icon('down')}下载 IPA · ${size(stable.asset.bytes)}</a><p class="browser-tip" hidden role="status">请从右上角菜单选择「在浏览器中打开」，再下载 IPA。安装请使用符合要求的 iOS 设备。</p>`:'<span>暂无可下载的正式版</span>';
const qr=()=>`<a class="qr" href="${site}/"><img loading="lazy" width="132" height="132" src="/assets/site-qr.png" alt="打开紫序官网 fafa888.uk"><span>手机扫码打开官网</span></a>`;
const present=presentation({e,a,btn,features:guide.features,stable,media,matrix,install,primaryDownload,telegram,dev,qr,supportStatus});
const pubNotice=()=>`<aside class="notice">${status(sync.state)} <p>发布数据更新于 ${ts(sync.lastSuccess)}。${sync.state==='verified'?'':'部分信息可能已过期，请稍后重试。'}</p></aside>`;

const distinctReleases=[...new Map(catalog.releases.map(r=>[r.tag,r])).values()];
const releaseBlock=(r,id)=>!r?`<article class="card">${status('unverified','暂无公开版本')}</article>`:`<article class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}">${id?`<span id="${e(id)}" class="release-alias" aria-hidden="true"></span>`:''}<div class="release-head"><div>${opt(r.prerelease?'预发布 / BETA':'正式 / STABLE')}<h3>${e(r.tag)}</h3></div>${status(r.status==='withdrawn'?'withdrawn':verifiedDownload(r)?'verified':'unverified',r.status==='withdrawn'?'已撤回':verifiedDownload(r)?'IPA 校验通过':'不推荐直接下载')}</div>
  ${defs([['发布时间',ts(r.publishedAt)],['构建号',e(r.build??'未公开')],['安装包',e(r.asset?.filename??'未选择有效的单一 IPA')],['大小',e(size(r.asset?.bytes))],['签名安装',e(packageInfo(r))],['OTA 推送',e(otaPushText(r))]])}
  ${r.asset?.sha256?`<div class="hash"><span>SHA-256</span><code>${e(r.asset.sha256)}</code></div>`:''}
  <div class="actions">${verifiedDownload(r)?btn(r.asset.url,'下载此版本 IPA',true):''}${verifiedDownload(r)?copy(r.asset.url,'复制下载地址'):''}${r.asset?.sha256?copy(r.asset.sha256,'复制 SHA-256'):''}${copy(site+'/downloads/#'+releaseId(r),'分享此版本')}${a('/changelog/#'+releaseId(r),'阅读本版更新 →','text-link')}</div></article>`;
const otaBlock=c=>`<article class="card release" id="channel-${e(c.id)}" data-channel="${e(c.id)}" data-release="${e(channelGroup(c.id))}"><div class="release-head"><div>${opt('OTA / CHANNEL')}<h3>${e(channelNames[c.id])}</h3></div>${available(c)?status('verified','OTA 已推送'):status(c.status,c.status==='published'?'待验证':stateMap[c.status])}</div>
 ${defs([['版本',e(c.version||'未公开')],['构建号',e(c.build??'未公开')],['序号',e(c.sequence??'未公开')],['清单发布时间',ts(c.releaseAt)],['首次观测到推送',ts(c.firstObservedAt)],['最低系统',e(c.minimumIOS?'iOS '+c.minimumIOS:'未公开')],['更新包大小',e(size(c.bytes))],['清单签名',e(c.signature==='verified'?'Ed25519 已验签':c.signature==='not-signed'?'未签名':'未验证')],['包校验',e(c.packageVerified?'字节数与 SHA-256 一致':'未共同验证')],['适用范围',e(c.rollout==null?'未公开':c.rollout+'% 灰度；设备仍需通过客户端条件检查')]])}
 ${c.sha256?`<div class="hash"><span>SHA-256</span><code>${e(c.sha256)}</code></div>`:''}
 <div class="actions">${available(c)?btn(c.location,'下载对应 OTA 安装包',true):''}${c.sha256?copy(c.sha256,'复制 SHA-256'):''}${catalog.releases.filter(r=>r.build===c.build&&r.asset?.sha256===c.sha256&&r.asset?.sha256).slice(0,1).map(r=>a(releaseHref(r),'查看此版本详情 →','text-link')).join('')}</div>
 ${available(c)&&channelNotes(c).length?`<details><summary>查看该通道更新说明</summary><ul>${channelNotes(c).map(line=>`<li>${e(line)}</li>`).join('')}</ul></details>`:''}</article>`;
const community=()=>`<section class="section" id="community">${sectionTitle('COMMUNITY','和紫序保持联系','加入官方交流群，或者关注发布通知、反馈兼容性和使用问题。')}<div class="grid two">${card('01 / WECHAT GROUP','紫序官方交流群',`微信扫码加入，交流版本更新、使用方法与问题反馈。当前二维码${communityConfig.qrExpiresLabel}有效，过期后请以本页更新的二维码为准。`,'/community/','扫码加入官方社群 →')}${card('02 / UPDATES','Telegram 更新频道','以官方频道的版本公告为准。',telegram,'打开更新频道 ↗')}${card('03 / DEVELOPERS','联系开发者','通过 Telegram 账户联系开发者，证书与签名问题也可以先在这里沟通。切勿发送 Apple ID 密码、验证码、设备识别码或私钥。',dev,'Telegram 联系开发者 ↗')}${card('04 / FEEDBACK','问题反馈','请注明 App 版本、设备型号、系统版本和可复现步骤，并先对日志脱敏。',help,'打开站内反馈指引 →')}</div></section>`;
const wechatIcon='<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true"><path d="M8.7 4.2C4.9 4.2 1.8 6.9 1.8 10.2c0 1.9 1 3.6 2.7 4.7L3.9 17l2.5-1.3c.7.2 1.5.3 2.3.3.3 0 .7 0 1-.1-.2-.5-.3-1-.3-1.6 0-3.2 3-5.8 6.7-5.8.4 0 .8 0 1.2.1C16.2 5.9 12.8 4.2 8.7 4.2Z"/><path d="M22.2 14.6c0-3-2.8-5.4-6.2-5.4s-6.2 2.4-6.2 5.4 2.8 5.4 6.2 5.4c.7 0 1.4-.1 2-.3l2.1 1.1-.5-1.9c1.6-1 2.6-2.5 2.6-4.3Z"/><circle cx="6.4" cy="9.3" r="1" fill="#07c160"/><circle cx="11.2" cy="9.3" r="1" fill="#07c160"/><circle cx="13.9" cy="13.9" r=".9" fill="#07c160"/><circle cx="18.3" cy="13.9" r=".9" fill="#07c160"/></svg>';
const officialGroup=()=>mast('OFFICIAL COMMUNITY','紫序 LilaShift 官方交流群','版本更新、使用交流与问题反馈，都可以在官方社群里聊。')+`<section class="section official-group" data-community-page><article class="card official-group-card"><div><span class="eyebrow">WECHAT <span>/</span> 官方社群</span><h2>点击申请加入</h2><p>点「点击申请加入」会跳到微信的入群申请页；在微信里打开本页时可直接申请，微信外打开若没有自动跳转，请保存二维码后打开微信从相册识别，或长按二维码识别。也可以打开微信「扫一扫」扫描二维码加入「紫序 LilaShift 官方交流群」。</p><ul class="official-group-notes"><li>申请链接与二维码同为 7 天有效，当前至 <time datetime="${e(communityConfig.qrExpiresAt.slice(0,10))}">${e(communityConfig.qrExpiresLabel)}</time>可用；过期后本页会换新链接与二维码。群人数较多时申请可能需要等待确认。</li><li>请勿在群里发送 Apple ID 密码、验证码、证书私钥、订阅链接等敏感信息。</li><li>反馈问题时请带上紫序版本、设备型号和 iOS 版本，方便定位。</li></ul><div class="community-actions"><a class="community-btn community-btn-join" href="${e(joinUrl)}" data-community-join>${wechatIcon}点击申请加入</a><button class="community-btn community-btn-save" type="button" data-community-save>保存二维码</button><button class="community-btn community-btn-wechat" type="button" data-community-open>${wechatIcon}打开微信</button></div><p class="community-hint" data-community-hint>点「点击申请加入」跳到微信申请页；若没有自动跳转，保存群二维码后打开微信「扫一扫」，从相册识别即可。</p><p class="community-status" data-community-status aria-live="polite"></p><div class="official-group-expired" data-community-expired hidden>当前申请链接与二维码已过期或暂时无法加载，正在更新。请稍后再来，或先关注 Telegram 更新频道获取版本消息。</div><div class="actions">${btn(telegram,'Telegram 更新频道 ↗')}${btn('/help/#feedback','问题反馈指引')}</div></div><figure class="official-group-qr"><img data-community-qr src="${e(communityConfig.qrImage)}" width="${e(communityConfig.qrWidth)}" height="${e(communityConfig.qrHeight)}" alt="紫序 LilaShift 官方交流群微信群二维码，${e(communityConfig.qrExpiresLabel)}有效"><figcaption>紫序 LilaShift 官方交流群 · 微信扫码加入</figcaption></figure></article></section>`;
const signingHelp=()=>`<section class="section" id="signing">${sectionTitle('INSTALLATION','安装之前，先确认签名','下载后先核对文件摘要、确认签名方式，再装到你的设备上。')}<div class="grid two">${card('01 / INSTALL','下载、校验与签名','核对文件摘要，确认签名与设备条件，再选择可信方式安装。','/help/#install','打开站内安装教程 →')}${card('02 / RECOVERY','先备份，再更新','切换版本前核对应用标识和签名是否一致。','/help/#recovery','查看备份与恢复 →')}</div>${a('/help/#troubleshoot','安装失败、无法验证或闪退？ →','text-link')}</section>`;

const guidePanel=(dedicated=false)=>`<section id="guide" data-guide-sheet>
 <div class="guide-toolbar">
   <div class="guide-controls" role="search" aria-label="搜索功能手册">
     <div class="guide-field"><label for="guide-query">搜索功能</label><input type="search" id="guide-query" placeholder="例如 eSIM、备份或 Siri"></div>
     <div class="guide-field guide-select-field"><label for="guide-category">按分类筛选</label><select id="guide-category"><option value="">所有分类（${catalogCount}）</option>${groups.map(([name,items])=>`<option value="${e(name)}">${e(groupTitle(name))}（${items.length}）</option>`).join('')}</select></div>
     <div class="guide-field guide-status-field"><label for="guide-status">目录状态</label><select id="guide-status"><option value="">全部状态</option><option value="verified">正式可用</option><option value="conditional">部分设备支持</option><option value="pending">测试中</option></select></div>
   </div>
   <div class="guide-meta"><p id="guide-count" aria-live="polite">共 ${catalogCount} 项功能</p><button class="guide-clear" type="button" id="guide-clear" hidden>清除筛选</button><button class="guide-clear" type="button" id="guide-copy-view">复制当前视图链接</button></div>
 </div>
 ${dedicated?`<div class="actions"><span class="muted">常用入口</span>${['壁纸工坊','备份管理','网络探针'].map(title=>a('/guide/#feature-'+guide.features.findIndex(x=>x.title===title),title,'button secondary')).join('')}${a('/changelog/','查看版本更新 →','text-link')}${a('/help/#faq','已知限制与常见问题 →','text-link')}</div>`:''}
 <div class="guide-layout">
   <aside class="guide-rail" aria-label="功能分类" hidden><p>功能分类</p><div class="guide-categories" role="group" aria-label="快捷分类筛选" hidden>${[['',guide.features],...groups].map(([name,items])=>`<button type="button" class="guide-chip" data-guide-category="${e(name)}" aria-pressed="${name?'false':'true'}">${e(name?groupTitle(name):'全部')} <span>${items.length}</span></button>`).join('')}</div></aside>
   <div class="feature-list">${groups.map(([name,items],g)=>`<section class="feature-group" data-guide-group="${e(name)}" aria-labelledby="guide-group-${g}">
     <div class="feature-group-heading"><h3 id="guide-group-${g}">${e(groupTitle(name))}</h3><span data-guide-group-count>${items.length} 项</span></div>
     <div class="feature-grid">${items.map(f=>{
       const i=featureIndex.get(f);
       const how=howToFor(f), verification=supportStatus(f);
       return `<details class="card feature" id="feature-${i}" name="guide-feature" data-feature="${e([f.title,f.english,aliasFor(f),f.category,f.purpose].join(' ').toLowerCase())}" data-category="${e(f.category)}" data-support="${verification.id}">
         <summary><span class="feature-title">${e(f.title)}</span></summary>
         <div class="feature-body">
           <p class="feature-purpose">${paragraph(f.purpose)}</p>
           <dl class="feature-facts"><div><dt>适用条件</dt><dd>${paragraph(f.conditions)}</dd></div><div><dt>历史记录</dt><dd><span class="feature-support">${e(verification.label)}</span><br>${paragraph(f.verification)}</dd></div><div><dt>目录版本</dt><dd>${e(guide.sourceVersion)} · ${a('/compatibility/','查询当前版本')}</dd></div></dl>
           ${how?`<details class="guide-how"><summary>操作建议与预期</summary><ol>${how.map(x=>`<li>${e(x)}</li>`).join('')}</ol></details>`:'<p class="muted">此项以支持条件与验证记录为准。</p>'}
           <div class="feature-actions">${a('/features/'+i+'/','打开独立页面 →','text-link')}${a('/help/#recovery','备份与恢复说明 →','text-link')}${copy(site+'/guide/#feature-'+i,'复制条目链接')}</div>
         </div>
       </details>`;
     }).join('')}</div></section>`).join('')}</div>
   <aside class="guide-reader card" id="guide-reader" tabindex="-1" role="region" aria-labelledby="guide-reader-title" hidden>
     <div class="guide-reader-heading"><p class="eyebrow">功能详情</p><span class="feature-category" id="guide-reader-category" hidden></span></div>
     <h3 id="guide-reader-title">选择一项功能</h3>
     <p id="guide-reader-hint">在左侧点选条目，即可在这里查看用途、适用条件和验证情况。</p>
     <div id="guide-reader-body"></div>
     <button class="guide-clear" type="button" id="guide-reader-return" hidden>返回选中的条目</button>
   </aside>
 </div>
 <div class="card guide-empty" id="guide-empty" hidden><h3>没有匹配的功能</h3><p>换一个关键词，或清除筛选后再试。</p><button class="button secondary" type="button" id="guide-empty-clear">查看全部功能</button></div>
 ${dedicated?`<dialog class="guide-mobile-sheet" id="guide-sheet" aria-labelledby="guide-sheet-title"><div class="guide-mobile-head"><h3 id="guide-sheet-title"></h3><button class="button secondary" type="button" id="guide-sheet-close" autofocus>关闭详情</button></div><div id="guide-sheet-body"></div></dialog>`:''}
 <p class="actions">${dedicated?btn('/help/','打开帮助中心'):btn('/guide/','打开独立功能手册')}</p>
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
const ota=()=>mast('OTA UPDATE CENTER','OTA 更新中心','只有公开清单通过验签、与可访问安装包的大小和摘要一致，才标为实际 OTA 推送。GitHub 已发布不等于 OTA 已推送，两者分别核对。')+pubNotice()+filters(true)+`<div class="grid two">${channels.map(otaBlock).join('')}</div>
 <section class="section">${sectionTitle('PUSH PHASES','安装包与推送进度','在应用内检查更新时，请确认所选通道与版本。')}<div class="grid two">${[auroraStable,aurora].filter(Boolean).map(phaseStrip).join('')}</div></section>
 <section class="section">${sectionTitle('HISTORY','通道历史','旧版本仅供查阅。请在 App 中确认当前可用的更新。')}<div class="timeline">${[...new Map((catalog.ota.history??[]).map(h=>[h.version+'|'+h.build+'|'+h.channel+'|'+h.track,h])).values()].map(h=>`<details class="card" data-release="${e(channelGroup(h.track==='aurora'?'aurora-'+h.channel:h.channel))}"><summary><b>${e(h.version)} · Build ${e(h.build)}</b> <small>${e(h.track==='aurora'?'Aurora / '+h.channel:h.channel)} · ${ts(h.releaseAt)}</small></summary><p>${e(h.status==='withdrawn'?'已撤回。':'历史记录；不推荐旧包。')}</p><ul>${channelNotes(h).map(l=>`<li>${e(l)}</li>`).join('')}</ul></details>`).join('')}</div></section>
`;

const compareTable=()=>{const row=(label,fn)=>`<tr><th scope="row">${e(label)}</th>${[stable,beta].map(r=>`<td>${r?fn(r):'暂无公开版本'}</td>`).join('')}</tr>`;
 return `<section class="section" id="compare">${sectionTitle('COMPARE','正式版与测试版对比','按版本核对安装包与 App 内推送。')}<div class="compare-wrap"><table class="compare"><thead><tr><th scope="col">项目</th><th scope="col">正式版 ${e(stable?.tag??'')}</th><th scope="col">测试版 ${e(beta?.tag??'')}</th></tr></thead><tbody>
 ${row('构建号',r=>e(r.build??'未公开'))}
 ${row('发布时间',r=>ts(r.publishedAt))}
 ${row('GitHub 发布',r=>e(r.status==='released'?'已发布':'状态：'+r.status))}
 ${row('OTA 推送',r=>e(otaPushText(r)))}
 ${row('安装包',r=>e(r.asset?.filename??'未选择有效的单一 IPA')+' · '+e(size(r.asset?.bytes)))}
 ${row('SHA-256',r=>r.asset?.sha256?'<code>'+e(r.asset.sha256)+'</code>':'未公开')}
 ${row('签名安装',r=>e(packageInfo(r)))}
 ${row('建议',r=>e(r.prerelease?recommendedBeta(stable,beta):'日常使用首选；先核对签名与安装要求。'))}
 </tbody></table></div></section>`;};
const downloads=()=>mast('下载与安装','下载紫序',install.short)+`
 <section class="release-featured">${stable?`<article class="card featured" data-release="stable" id="${e(releaseId(stable))}">
 <span id="stable"></span><div class="release-head"><h2>${e(stable.tag)} <small>Build ${e(stable.build)}</small></h2>${primaryDownload()}</div>
 <p>${e(install.direct)} ${e(install.ota)}</p>${qr()}
 <div class="actions">${btn('/tutorial/#install','安装与使用教程')}${a(dev,'没有证书？联系开发者购买 ↗','text-link')}${a('/ota/','App 内 OTA →','text-link')}${a('/changelog/#'+releaseId(stable),'本版更新 →','text-link')}</div>
 <details class="verification"><summary>文件信息与 SHA-256 校验</summary>
 ${defs([['发布时间',ts(stable.publishedAt)],['文件名',e(stable.asset?.filename)],['文件大小',e(stable.asset?.bytes)+' 字节'],['签名',e(packageInfo(stable))]])}
 ${stable.asset?.sha256?`<div class="hash"><code>${e(stable.asset.sha256)}</code></div>`:''}
 <div class="actions">${copy(stable.asset?.sha256,'复制 SHA-256')}${verifiedDownload(stable)?copy(stable.asset.url,'复制下载地址'):''}${copy(site+releaseHref(stable),'分享此版本')}${a('/help/#install-check','在本机校验 IPA →','text-link')}</div></details>
 </article>`:primaryDownload()}</section>
 <section class="section"><div class="section-head"><span class="eyebrow">FULL / FREE</span><h2>Full 与 Free 怎么选</h2><p>正式版 v5.8.0（Build 58000047）置顶不变，按签名条件选择。</p><p>iOS 27.3 正式版已封堵全部 MobileGestalt 核心新写入，不止国行 AI 与 eSIM 突破：智能解锁、常亮显示、灵动岛等同类预设也不能新启用或修改，换证书或重新签名不能绕过。升级到 27.3 后原有核心修改可能被重置；已装 eSIM 可能继续使用，但不能新增。其余功能按机型、签名权限、证书类型与真机验证状态分别判断，不代表全部支持。健康、Watch、充电瓦数仍在开发线，未打包验收，正式版不宣传支持。想用核心写入请停留在 iOS 27.0–27.2.1（27.3 beta 1 仍在支持范围），不要升 27.3 beta 2 或更高。</p></div><div class="grid two">
 <article class="card"><span class="eyebrow">FULL · 主推</span><h3>Full 版</h3><p>含 VPN 隧道，功能完整；需带 packet-tunnel 权限的证书签名。随机包名证书使用 Facet 时，按说明装助手生成 blobswap 令牌后贴入。</p><p><small>SHA-256：9443a3b0c6005fa25ff296a447f17894c2064b811e0ae701f4e5bda87adefc85</small></p><div class="actions"><a class="button primary" data-ipa href="https://github.com/fafa888uk/LilaShift-3.0/releases/download/v5.8.0/LilaShift_Full_5.8.0_58000047_unsigned.ipa">下载 Full · 30.0 MiB</a></div></article>
 <article class="card"><span class="eyebrow">FREE</span><h3>Free 版</h3><p>无 VPN 隧道，适合免费 Apple ID 签名；可给其他 App 签名续签，紫序自身续签受免费账号权限限制。</p><p><small>SHA-256：0d306d49b8b1624309046d8a4438797a8fa76bb2096a113073d4fbde11dd3253</small></p><div class="actions"><a class="button secondary" data-ipa href="https://github.com/fafa888uk/LilaShift-3.0/releases/download/v5.8.0/LilaShift_Free_5.8.0_58000047_unsigned.ipa">下载 Free · 21.4 MiB</a></div></article>
 </div></section>
 <div class="grid three waypoints">
 ${card('01','电脑安装','用 Windows 或 Mac 配合自己的 Apple 账户，在 iPhone 上安装紫序。','/help/#install-computer','查看电脑教程 →')}
 ${card('02','手机安装','已有证书和签名工具？在手机上导入证书、签名，安装到主屏幕。','/help/#install-phone','查看手机教程 →')}
 ${card('03','其他方式与更新','了解 SideStore、到期续签，以及已经装过紫序时怎样更新。','/help/#install-other','查看其他方式 →')}</div>
 <section class="section"><details class="card"><summary>正式版与测试版对比</summary>${compareTable()}</details>
 ${filters()}<details id="history" class="release-archive card"><summary><span>历史版本与测试通道</span> <small>${distinctReleases.filter(r=>r.tag!==stable?.tag).length} 个版本</small></summary>
 <p class="version-advice">${e(recommendedBeta(stable,beta))}</p>
 <div class="grid two">${distinctReleases.filter(r=>r.tag!==stable?.tag).map(r=>releaseBlock(r,r.tag===beta?.tag?'beta':null)).join('')}</div></details></section>${pubNotice()}`;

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

const changelog=()=>mast('RELEASE TIMELINE','更新日志','按通道查看各版变化、发布时间和安装包。')+`<div class="notice"><p>当前正式版与测试版</p>${a('/experience/','探索版本体验 →','text-link')}</div>${compareVersions()}${filters()}<div class="timeline">${distinctReleases.map(r=>`<details class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}"><summary><span><b>${e(r.tag)}</b> <small>${r.prerelease?'测试版':'正式版'}</small></span><span>${ts(r.publishedAt)}</span></summary><div class="notes">${publicNotes(r)}</div>${a('/downloads/#'+releaseId(r),'查看此版本下载状态 →','text-link')}</details>`).join('')}</div>`;
const service=()=>mast('SYSTEM STATUS','服务状态','这是公开数据源的最近一次同步与验证结果，不代表所有服务持续在线。')+pubNotice()+`<div class="grid three">${card('SOURCE / OTA','OTA 根清单',`最近记录的序号：${catalog.ota.rootSequence}。根清单与通道状态分开核对。`,'/ota/','查看通道详情 →')}${card('SOURCE / RELEASE','公开版本目录',`最近记录包含 ${catalog.releases.length} 个公开版本。`,'/changelog/','在站内查看发布记录 →')}${card('SOURCE / SITE','官网数据服务','查看最近一次更新的时间与同步结果。','/data/sync.json','查看公开同步状态 →')}</div>`;
const compatibility=()=>mast('兼容性','最低 iOS 26.0，核心功能最佳 iOS 27.0–27.2.1。','紫序 v5.8.0 最低 iOS 26.0；iOS 27.3 正式版已封堵全部 MobileGestalt 核心新写入，不止国行 AI 与 eSIM 突破：智能解锁、常亮显示、灵动岛等同类预设也不能新启用或修改，换证书或重新签名不能绕过。升级到 27.3 后原有核心修改可能被重置；已装 eSIM 可能继续使用，但不能新增。其余功能按机型、签名权限、证书类型与真机验证状态分别判断，不代表全部支持。健康、Watch、充电瓦数仍在开发线，未打包验收，正式版不宣传支持。想用核心写入请停留在 iOS 27.0–27.2.1（27.3 beta 1 仍在支持范围），不要升 27.3 beta 2 或更高。单项功能仍受机型硬件、地区、账号、证书与运营商资格影响。这不是设备检测，请按「设置 → 通用 → 关于本机」中的名称和版本填写。')+
 `<section id="checker">${present.checker()}</section>
 <section class="section grid three">${card('01','安装要求',install.short+'。安装要求与单项功能的适用范围不同。','/downloads/','查看下载 →')}${card('02','功能条件','Apple 智能需检查账号资格，eSIM 要核对运营商、套餐与当地网络；核心功能最佳范围 iOS 27.0–27.2.1。','/guide/','查阅功能手册 →')}${card('03','系统版本','iOS 26.0 起可安装；iOS 27.3 正式版封全部 MobileGestalt 核心新写入，原有修改可能被重置，升级前请先确认。','/help/#feedback','提交反馈 →')}</section>${signingHelp()}`;

const feedback=()=>`<section class="section" id="feedback">${sectionTitle('FEEDBACK','反馈与兼容性问题','先查站内指南。若仍需帮助，请只提供复现所需的信息。')}<ol><li>记录 App 构建号、设备型号与 iOS 版本。</li><li>列出操作步骤、预期结果和实际结果。只附脱敏截图或日志，不提供账号、验证码、设备识别码、私钥或订阅。</li><li>准备好后，可通过官方邮箱联系开发者。本站不会自动上传或保存你的报告。</li></ol><div class="actions">${btn('mailto:fa@fafa888.uk','使用邮件发送反馈',true)}${a('/help/#troubleshoot','先查看故障排查 →','text-link')}</div></section>`;
const audit=()=>`<section class="section" id="audit">${sectionTitle('IPA AUDIT','怎样阅读 IPA 审计','审计是对安装包的本地静态检查，不安装、不执行文件，也不保证安全。')}<p>先核对分发渠道和发布方公布的 SHA-256；再检查报告中的包内构成、签名信息和风险说明。不一致、来源不明或风险无法判断时，不要安装。</p>${a('/downloads/','核对公开安装包与摘要 →','text-link')}</section>`;
const support=()=>mast('HELP CENTER','安装与使用教程','从下载 IPA 到第一次打开紫序，按手边的设备选择步骤。')+helpContent({e,a,btn,opt,copy,dev,install,stable,primaryDownload,verifiedDownload})+feedback()+audit()+
 `<section class="section"><details class="card"><summary>更多安装提示</summary><ul>${helpSources.items.map(item=>`<li><strong>${e(item.title)}</strong>：${e(item.summary)}</li>`).join('')}</ul></details></section>`+community();
const about=()=>mast('ABOUT LILASHIFT','关于紫序','紫序 LilaShift 是面向 iPhone 与 iPad 的独立开源系统工具箱，与 Apple Inc. 无关联。')+`<div class="grid two">${card('OPEN SOURCE','项目与维护', '查看项目源码、公开发布及贡献方式。',hub,'访问项目源码 ↗')}${card('DISCLOSURE','能力与风险', '功能目录不代表所有设备均已验证。请阅读适用条件，重要操作前先备份。','/legal/','隐私、条款与许可 →')}</div>${community()}`;
const legal=()=>mast('POLICIES / LICENSE','隐私、条款与开源许可','站点行为说明、第三方服务与项目许可证。网页线性图标由本站绘制，沿用紫序品牌图标。')+`<div class="grid two">${card('PRIVACY','隐私与站点设置','官网前端不请求麦克风、相机或设备识别码，不加载分析追踪脚本。功能手册筛选与官方社群弹窗是否已展示，只保存在当前浏览器本地，不上传。查询条件会写入页面网址，分享链接时请先检查。启动图对比使用本地临时图片，刷新或清除即释放。GitHub Pages 托管及外部站点按其政策处理访问数据。')}${card('TERMS','使用条款与免责声明','本站展示公开发布记录与文档，不提供设备支持保证。安装与配置前请备份并确认适用条件。紫序为独立项目，与 Apple Inc. 无关联。')}${card('APP LICENSE','紫序项目许可','源代码及其授权以项目仓库为准。','/assets/vendor/LICENSE-LilaShift.txt','站内查看 GPL-3.0 许可全文 →')}${card('VISUAL COMPONENTS','Liquid Glass UI · MIT','Bilal Abdullah Gürşen；保留 MIT 许可与作者署名。','/assets/vendor/LICENSE-LiquidGlass.txt','站内查看 MIT 许可全文 →')}</div>`;
const nav=[['/experience/','产品体验'],['/guide/','功能中心'],['/tutorial/','使用教程'],['/compatibility/','兼容性'],['/changelog/','更新日志'],['/help/','帮助'],['/community/','官方社群'],['https://vip.fafa888.uk','高速原生家庭节点'],['https://ai.fafa888.uk','AI 中转站']];
const brand=`<a class="brand" href="/" aria-label="紫序 LilaShift 首页"><img src="/assets/lila-icon-72.webp" width="36" height="36" alt=""><span>紫序 <small>LilaShift</small></span></a>`;
const siteHeader=path=>`<header class="top glass"><div class="nav-shell wrap">
  ${brand}
  <button type="button" class="icon toggle" aria-label="打开导航" aria-expanded="false" aria-controls="main-nav">${icon('menu')}${icon('close')}</button>
  <nav id="main-nav" aria-label="主导航">${nav.map(([href,t])=>`<a href="${href}"${href==='/community/'?' class="nav-community"':''}${path===href?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
  <div class="nav-actions"><a href="${hub}" class="icon github" aria-label="GitHub 项目"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1 1.9 2.7 1.4 3.4 1.1.1-.7.4-1.2.8-1.5-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.5 4.7 18.5 5 18.5 5c.7 1.6.3 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .5Z"/></svg></a>
   <a href="/downloads/" class="button primary">下载紫序</a></div></div></header>`;
const footer=()=>`<footer><div class="wrap footer-inner"><div>${brand}<p>独立开源项目 · 与 Apple Inc. 无关联</p><a class="text-link" href="/">fafa888.uk</a></div>
 ${[
  ['产品',[['/experience/','产品体验'],['/guide/','功能手册'],['/tutorial/','使用教程'],['/compatibility/','兼容性'],['/downloads/','下载紫序']]],
  ['服务与支持',[['/help/','帮助中心'],['/ota/','OTA 更新'],['/changelog/','更新日志'],['/status/','服务状态']]],
  ['社区',[['/community/','官方社群'],['/about/','关于紫序'],[telegram,'Telegram 频道 ↗'],[dev,'联系开发者 Telegram ↗'],[hub,'GitHub ↗']]],
  ['相关服务',[['https://vip.fafa888.uk','高速原生家庭节点 ↗'],['https://vip.fafa888.uk/shop','节点商店 ↗'],['https://ai.fafa888.uk','AI 中转站 ↗'],['/legal/','隐私与许可']]]
 ].map(([title,links])=>`<nav aria-label="页脚${title}"><b>${title}</b>${links.map(([u,s])=>a(u,s)).join('')}</nav>`).join('')}</div></footer>`;

const featurePage=(f,i)=>{
 const how=howToFor(f), verification=supportStatus(f);
 const prev=guide.features[i-1], next=guide.features[i+1];
 return mast('FEATURE / '+f.category,f.title,`${f.english??''} · 目录 ${guide.sourceVersion}`)+
 `<section class="section">${defs([['所属分类',e(f.category)],['目录状态',e(verification.label)+(verification.id==='verified'?'（限历史记录中的设备）':'')],['使用提醒',e(f.risk??'未公开')]])}
 <div class="grid two">
  <article class="card"><h3>用途</h3><p>${paragraph(f.purpose)}</p></article>
  <article class="card"><h3>适用条件</h3><p>${paragraph(f.conditions)}</p></article>
  <article class="card"><h3>所需权限</h3><p>${paragraph(f.permissions??'以 App 内提示为准。')}</p></article>
  <article class="card"><h3>功能入口</h3><p>${paragraph(f.entry??'以 App 内实际界面为准。')}</p></article>
  <article class="card"><h3>操作方式</h3><p>${paragraph(f.steps??'以 App 内实际界面为准。')}</p></article>
  <article class="card"><h3>预期结果与确认方法</h3><p>${paragraph(f.expected??'')}</p><p>${paragraph(f.confirm??'')}</p></article>
  <article class="card"><h3>常见失败原因</h3><p>${paragraph(f.failures??'')}</p></article>
  <article class="card"><h3>恢复方法</h3><p>${paragraph(f.restore??'')}</p></article>
 </div>
 <article class="card"><h3>验证依据</h3><p>${paragraph(f.verification)}</p><p class="muted">${a('/compatibility/','查询当前版本适配记录 →','text-link')}</p></article>
 ${how?`<article class="card"><h3>操作建议与预期</h3><ol>${how.map(x=>`<li>${e(x)}</li>`).join('')}</ol></article>`:''}
 <div class="actions">${f.title==='IPA 安全审计'?a('/help/#audit','怎样阅读 IPA 审计 →','text-link'):''}${a('/guide/#feature-'+i,'在功能手册中查看此条目 →','text-link')}${copy(site+'/features/'+i+'/','复制此页链接')}${prev?a('/features/'+(i-1)+'/','← 上一项：'+prev.title,'text-link'):''}${next?a('/features/'+(i+1)+'/','下一项：'+next.title+' →','text-link'):''}</div></section>`;
};
const routes={
  '/':['紫序 LilaShift｜国行 AI、eSIM、签名续签与内置 VPN','紫序是 iPhone 进阶工具。国行 AI 强开 Apple Intelligence、突破国行 eSIM 两张限制，另有签名续签、内置 VPN、应用液态玻璃与系统美化；查询兼容性、下载 IPA 并了解签名要求。',home],
  '/ota/':['OTA 更新中心','查看紫序 Ed25519 验证的 OTA 通道、构建、SHA-256 和最近同步状态。',ota],
  '/experience/':['App 产品体验','浏览五大真机界面、功能专题及版本信息。',present.experience],
  '/guide/':['功能中心','在站内搜索紫序功能、核对适用条件、查看验证状态并分享单条功能。',()=>mast('功能索引','功能中心',`共 ${catalogCount} 项。含正式版 ${stable?.tag??'待确认'} 功能与下一版测试中预告，状态以条目标注为准；单项适配请按设备查询。`)+guidePanel(true)],
  '/downloads/':['版本下载','下载对应通道已校验的紫序 IPA，区分正式版和 Aurora 测试版。',downloads],
  '/changelog/':['更新日志','查看紫序公开版本和 Aurora 测试版的更新记录。',changelog],
  '/status/':['服务状态','查看公开发布数据与 OTA 清单的最近一次同步结果。',service],
  '/compatibility/':['设备兼容性','了解紫序设备、iOS 版本和签名的适用条件。',compatibility],
  '/help/':['安装与使用教程','用 Windows、Mac 或 iPhone 安装紫序，了解如何购买证书、校验 IPA、续签、备份和排查安装问题。',support],
  '/community/':['官方社群',`微信扫码加入紫序 LilaShift 官方交流群，交流版本更新、使用方法与问题反馈。当前二维码${communityConfig.qrExpiresLabel}有效。`,officialGroup],
  '/about/':['关于紫序','了解紫序开源项目、开发者与官方社区。',about],
  '/legal/':['隐私、条款与开源许可','查看紫序的网站行为、使用边界和许可证。',legal]
};
for(const [i,f] of guide.features.entries()){
  routes['/features/'+i+'/']=[f.title+'｜功能详情',(String(f.purpose??'')+' 适用条件：'+String(f.conditions??'')).replace(/\s+/g,' ').slice(0,155),()=>featurePage(f,i)];
}
const shell=(path,title,desc,content)=>{const visual=path==='/'||path==='/experience/';return `<!doctype html><html lang="zh-CN"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${e(path==='/'?title:title+' ｜ 紫序 LilaShift')}</title><meta name="description" content="${e(desc)}">
  <meta name="color-scheme" content="light"><meta name="theme-color" content="#F4F0FF">
<meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:site_name" content="紫序 LilaShift">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${site+path}">
  <meta property="og:image" content="${site}/assets/lila-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="紫序 LilaShift · 开启更多能力，定制你的体验。"><meta name="twitter:card" content="summary_large_image">
  ${path==='/404/'?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${site+path}">`}<link rel="icon" href="${logo}" type="image/webp"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
  <meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="紫序"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <link rel="stylesheet" href="${asset['site-v3.css']}"><link rel="stylesheet" href="${asset['aurora-4.1.css']}"><link rel="stylesheet" href="${asset['community-popup.css']}"><script type="module" src="${asset['site-v3.js']}"></script><script type="module" src="${asset['aurora-4.1.js']}"></script><script type="application/json" id="lilashift-community-config">${JSON.stringify(communityConfig).replace(/</g,'\\u003c')}</script><script type="module" src="${asset['community-popup.js']}"></script>${path==='/help/'?`<link rel="stylesheet" href="${asset['install.css']}"><script type="module" src="${asset['install.js']}"></script>`:''}
  </head><body><a class="skip" href="#main">跳到正文</a>${siteHeader(path)}<main id="main" tabindex="-1" class="${visual?'visual-main':'wrap inner'}${path.startsWith('/features/')?' detail':''}">${content}</main>${footer()}
<button class="to-top" type="button" data-to-top aria-label="返回顶部" hidden>↑</button><output class="toast" aria-live="polite"></output>${path==='/'?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'SoftwareApplication',name:'紫序 LilaShift',applicationCategory:'UtilitiesApplication',operatingSystem:minimum?'iOS '+minimum:'iOS',softwareVersion:stable?.tag?.replace(/^v/,'')??undefined,url:site+'/',downloadUrl:site+'/downloads/',author:{'@type':'Person',name:'紫序 LilaShift 开发者',url:'https://t.me/steam8871'},image:site+'/assets/lila-share.jpg',sameAs:[hub,telegram]})}</script>`:''}</body></html>`;};
for(const [path,[title,desc,fn]] of Object.entries(routes)){
  const directory=new URL('.'+path,base);
  await mkdir(directory,{recursive:true});
  await writeFile(new URL('index.html',directory),shell(path,title,desc,fn()));
}
await writeFile(new URL('robots.txt',base),'User-agent: *\nAllow: /\nSitemap: https://fafa888.uk/sitemap.xml\n');
await writeFile(new URL('sitemap.xml',base),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...Object.keys(routes),'/tutorial/'].map(path=>`<url><loc>${site+path}</loc><lastmod>${e(String(sync.lastSuccess??'').slice(0,10))}</lastmod></url>`).join('')}</urlset>\n`);
await writeFile(new URL('manifest.webmanifest',base),JSON.stringify({name:'紫序 LilaShift',short_name:'紫序',description:'查看紫序的真实界面，查询设备兼容性并下载 IPA。',lang:'zh-CN',start_url:'/',scope:'/',display:'standalone',background_color:'#F4F0FF',theme_color:'#F4F0FF',icons:[{src:'/assets/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/assets/icon-512.png',sizes:'512x512',type:'image/png'},{src:'/assets/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2)+'\n');
await writeFile(new URL('404.html',base),shell('/404/','未找到页面','紫序官方网站。',mast('404','没找到这个页面','可能是旧链接或地址有误。')+`<div class="actions">${btn('/','返回首页',true)}${btn('/guide/','查找功能')}${btn('/help/','前往帮助中心')}</div>`));
console.log(`Generated ${Object.keys(routes).length} pages and a 404 from ${catalog.releases.length} releases and ${catalogCount} guide records.`);
