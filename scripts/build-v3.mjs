import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { channelGroup, recommendedBeta } from '../assets/release-policy.js';
import { presentation } from './presentation-v3.mjs';
import { aliasFor, howToFor, supportStatus, helpContent } from './support-v3.mjs';

const base = new URL('../', import.meta.url);
const load = async name => JSON.parse(await readFile(new URL(name,base),'utf8'));
const [catalog, sync, guide, helpSources] = await Promise.all(['data/releases.json','data/sync.json','features.json','data/help-sources.json'].map(load));
const site='https://fafa888.uk', hub='https://github.com/fafa888uk/LilaShift-3.0';
const help='/help/#feedback', telegram='https://t.me/LilaShiftUpdates', dev='https://t.me/steam8871';
const logo='/assets/lila-icon.webp';
const esc = x => String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const e=esc, safe=x=>{if(typeof x==='string'&&/^mailto:[^\s<>"]+@[^\s<>"]+$/.test(x))return e(x);try{const u=new URL(x); if(u.protocol==='https:'&&['github.com','fafa888uk.github.io','t.me','fafa888.uk','vip.fafa888.uk','ai.fafa888.uk','developer.apple.com','liquidglass.onemorethink.dev'].includes(u.hostname)&&!u.username&&!u.password)return e(u.href);}catch{}return '#';};
const date=x=>x?new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(x))+' CST':'未公开';
const ts=x=>x?`<time datetime="${e(x)}">${e(date(x))}</time>`:'未公开';
const size=x=>x?`${(x/1048576).toFixed(1)} MiB`:'未公开';
const route=(path)=>path.endsWith('/')?path:path+'/';
const catalogCount=guide.features.length;
const groups=[...Map.groupBy(guide.features,f=>f.category)];
const featureIndex = new Map(guide.features.map((f,i)=>[f,i]));
const groupTitle = name=>name.split(' · ').at(-1);
const latest = channel => catalog.releases.find(r=>r.tag===catalog.latest[channel]);
const stable=latest('stable'),beta=latest('beta');
const channels=catalog.ota.channels;
const stableOTA=channels.find(x=>x.id==='stable'),aurora=channels.find(x=>x.id==='aurora-beta'),auroraStable=channels.find(x=>x.id==='aurora-stable');
const available = c => Boolean(c?.status==='published'&&c.signature==='verified'&&c.packageVerified);
const stateMap={published:'已发布清单',draft:'尚未推送',unverified:'状态暂不可用',withdrawn:'已撤回',verified:'最近同步通过',degraded:'部分数据未验证',stale:'同步异常 · 保留旧数据'};
const channelNames={stable:'Stable 经典通道',beta:'Beta 普通测试通道',nightly:'Nightly 每夜通道','aurora-beta':'Aurora Beta 独立测试通道','aurora-stable':'Aurora Stable 正式通道'};
const status=(v,t)=>`<span class="badge ${v==='verified'?'good':v==='stale'||v==='degraded'||v==='unverified'||v==='withdrawn'?'warn':'soft'}">${e(t??stateMap[v]??v)}</span>`;
const verifiedDownload=r=>r?.asset?.status==='verified'&&r.status==='released'&&r.asset.url;
const releaseId=r=>'release-'+encodeURIComponent(r.tag);
const releaseHref=r=>r?'/downloads/#'+releaseId(r):'/downloads/';
const stat=(heading,value,foot='')=>`<div class="metric"><span>${e(heading)}</span><strong>${e(value??'—')}</strong>${foot?`<small>${e(foot)}</small>`:''}</div>`;
const defs=entries=>`<dl class="facts">${entries.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${v??'—'}</dd></div>`).join('')}</dl>`;
const a=(href,text,cls='')=>`<a${cls?` class="${cls}"`:''} href="${href.startsWith('/')?e(href):safe(href)}">${e(text)}</a>`;
const btn=(href,text,primary=false)=>a(href,text,primary?'button primary':'button secondary');
const opt=(h,l)=>`<span class="eyebrow">${e(h)}${l?` <span>/</span> ${e(l)}`:''}</span>`;
const sectionTitle=(tag,title,desc)=>`<div class="section-head">${opt(tag)}<h2>${e(title)}</h2>${desc?`<p>${e(desc)}</p>`:''}</div>`;
const mast=(tag,title,desc)=>`<section class="mast">${opt(tag,'LILASHIFT')}<h1>${e(title)}</h1><p>${e(desc)}</p></section>`;
const copy=(val,label)=>val?`<button class="button secondary" type="button" data-copy="${e(val)}">${e(label)}</button>`:'';
const card=(tag,title,desc,link,label)=>`<article class="card">${opt(tag)}<h3>${e(title)}</h3><p>${e(desc)}</p>${link?a(link,label??'了解更多 ↗','text-link'):''}</article>`;
const paragraph=(s)=>e(s).replace(/\n/g,'<br>');
const present=presentation({e,a,btn,opt,features:guide.features,stable,beta,available,stableOTA,aurora,auroraStable,catalogCount,logo,releaseHref,betaAdvice:()=>recommendedBeta(stable,beta)});
const pubNotice=()=>`<aside class="notice">${status(sync.state)} <p>最后成功同步：${ts(sync.lastSuccess)}。${sync.state==='verified'?'口径为公开来源的最近一次检测，并非实时 SLA。':'部分资料可能不是最新；不把异常视为服务正常。'}${sync.warnings.length?' '+e(sync.warnings.join('；')):''}</p></aside>`;
const packageInfo=r=>r?.asset?.signing==='requires-resigning'?'需重新签名（发布资产标注）':'IPA 签名未独立确认；安装前请核对';
const otaPushFor=r=>{
  if(!r?.asset?.sha256||r.status!=='released')return null;
  return channels.find(c=>available(c)&&c.build===r.build&&c.sha256===r.asset.sha256)??null;
};
const otaPushText=r=>{
  if(r.status==='withdrawn')return '已撤回';
  const c=otaPushFor(r);
  return c?`已推送 · ${channelNames[c.id]}（清单序号 ${c.sequence}）`:'未见公开 OTA 推送记录 · 仅 GitHub 发布';
};
const distinctReleases=[...new Map(catalog.releases.map(r=>[r.tag,r])).values()];
const releaseBlock=(r,id)=>!r?`<article class="card">${status('unverified','暂无公开版本')}</article>`:`<article class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}">${id?`<span id="${e(id)}" class="release-alias" aria-hidden="true"></span>`:''}<div class="release-head"><div>${opt(r.prerelease?'预发布 / BETA':'正式 / STABLE')}<h3>${e(r.tag)}</h3></div>${status(r.status==='withdrawn'?'withdrawn':verifiedDownload(r)?'verified':'unverified',r.status==='withdrawn'?'已撤回':verifiedDownload(r)?'IPA 已做 SHA-256 校验':'不推荐直接下载')}</div>
  ${defs([['发布时间',ts(r.publishedAt)],['构建号',e(r.build??'未公开')],['安装包',e(r.asset?.filename??'未选择有效的单一 IPA')],['大小',e(size(r.asset?.bytes))],['签名安装',e(packageInfo(r))],['OTA 推送',e(otaPushText(r))]])}
  ${r.asset?.sha256?`<div class="hash"><span>SHA-256</span><code>${e(r.asset.sha256)}</code></div>`:''}
  <div class="actions">${verifiedDownload(r)?btn(r.asset.url,'下载此版本 IPA',true):''}${verifiedDownload(r)?copy(r.asset.url,'复制下载地址'):''}${r.asset?.sha256?copy(r.asset.sha256,'复制 SHA-256'):''}${copy(site+'/downloads/#'+releaseId(r),'分享此版本')}${a('/changelog/#'+releaseId(r),'阅读本版更新 →','text-link')}</div></article>`;
const otaBlock=c=>`<article class="card release" id="channel-${e(c.id)}" data-channel="${e(c.id)}" data-release="${e(channelGroup(c.id))}"><div class="release-head"><div>${opt('OTA / CHANNEL')}<h3>${e(channelNames[c.id])}</h3></div>${available(c)?status('verified','OTA 已推送'):status(c.status,c.status==='published'?'待验证':stateMap[c.status])}</div>
 ${defs([['版本',e(c.version||'未公开')],['构建号',e(c.build??'未公开')],['序号',e(c.sequence??'未公开')],['清单发布时间',ts(c.releaseAt)],['首次观测到推送',ts(c.firstObservedAt)],['最低系统',e(c.minimumIOS?'iOS '+c.minimumIOS:'未公开')],['更新包大小',e(size(c.bytes))],['清单签名',e(c.signature==='verified'?'Ed25519 已验签':c.signature==='not-signed'?'未签名':'未验证')],['包校验',e(c.packageVerified?'字节数与 SHA-256 一致':'未共同验证')],['适用范围',e(c.rollout==null?'未公开':c.rollout+'% 灰度；设备仍需通过客户端条件检查')]])}
 ${c.sha256?`<div class="hash"><span>SHA-256</span><code>${e(c.sha256)}</code></div>`:''}
 <div class="actions">${available(c)?btn(c.location,'下载对应 OTA 安装包',true):''}${c.sha256?copy(c.sha256,'复制 SHA-256'):''}${catalog.releases.filter(r=>r.build===c.build&&r.asset?.sha256===c.sha256&&r.asset?.sha256).slice(0,1).map(r=>a(releaseHref(r),'查看此版本详情 →','text-link')).join('')}</div>
 ${available(c)&&c.notes.length?`<details><summary>查看该通道更新说明</summary><ul>${c.notes.map(line=>`<li>${e(line)}</li>`).join('')}</ul></details>`:''}</article>`;
const community=()=>`<section class="section" id="community">${sectionTitle('COMMUNITY','和紫序保持联系','关注发布通知，或者反馈兼容性和使用问题。')}<div class="grid three">${card('01 / UPDATES','Telegram 更新频道','以官方频道的版本公告为准。',telegram,'打开更新频道 ↗')}${card('02 / DEVELOPERS','联系开发者','开发者 @steam8871。证书与签名问题也可以先联系开发者。切勿发送 Apple ID 密码、验证码、设备识别码或私钥。',dev,'联系 @steam8871 ↗')}${card('03 / FEEDBACK','问题反馈','请注明 App 版本、设备型号、系统版本和可复现步骤，并先对日志脱敏。',help,'打开站内反馈指引 →')}${card('04 / EMAIL','邮箱联系','fa@fafa888.uk。适合不便公开讨论的兼容性与证书问题，同样请先对日志脱敏。','mailto:fa@fafa888.uk','发送邮件 ↗')}</div><p class="muted">紫序目前只有 Telegram 更新频道，没有官方讨论群；未在官方公开来源核实独立讨论群地址，不提供猜测链接。</p></section>`;
const signing=()=>`<section class="section" id="signing">${sectionTitle('INSTALLATION','安装之前，先确认签名','下载后先核对文件摘要、确认签名方式，再装到你的设备上。')}<div class="grid two">${card('01 / INSTALL','下载、校验与签名','核对文件摘要，确认签名与设备条件，再选择可信方式安装。','/help/#install','打开站内安装教程 →')}${card('02 / RECOVERY','先备份，再更新','正式版和 Aurora 测试版不可默认视为同一安装轨道。','/help/#recovery','查看备份与恢复 →')}</div>${a('/help/#troubleshoot','安装失败、无法验证或闪退？ →','text-link')}</section>`;
const categories=()=>`<section class="section" id="features">${sectionTitle('TOOLKIT',`${catalogCount} 项功能，${groups.length} 个领域`,`智能增强、系统管理、个性化、诊断监控……按领域找，或者去功能手册直接搜关键词。每项功能也有独立页面，可直接分享链接。`)}<div class="domain-bento">${groups.map(([name,items],i)=>card(String(i+1).padStart(2,'0')+' / '+items.length+' 项',groupTitle(name),items.slice(0,3).map(x=>x.title).join(' · '),'/guide/?category='+encodeURIComponent(name)+'#guide','查看此类功能 →')).join('')}</div></section>`;
const guidePanel=(dedicated=false)=>`<section class="section" id="guide"${dedicated?' data-guide-sheet':''}>${sectionTitle('USER GUIDE','功能手册',`搜任意一项功能：能做什么、适合什么设备、验证到哪一步，都写在条目里。`)}
 <div class="guide-toolbar">
   <div class="guide-controls" role="search" aria-label="搜索功能手册">
     <div class="guide-field"><label for="guide-query">搜索功能</label><input type="search" id="guide-query" placeholder="例如 eSIM、备份或 Siri"></div>
     <div class="guide-field guide-select-field"><label for="guide-category">按分类筛选</label><select id="guide-category"><option value="">所有分类（${catalogCount}）</option>${groups.map(([name,items])=>`<option value="${e(name)}">${e(groupTitle(name))}（${items.length}）</option>`).join('')}</select></div>
     <div class="guide-field guide-status-field"><label for="guide-status">可用状态</label><select id="guide-status"><option value="">全部状态</option><option value="verified">正式可用</option><option value="conditional">部分设备支持</option><option value="pending">测试中</option></select></div>
   </div>
   <div class="guide-meta"><p id="guide-count" aria-live="polite">共 ${catalogCount} 项功能</p><button class="guide-clear" type="button" id="guide-clear" hidden>清除筛选</button><button class="guide-clear" type="button" id="guide-copy-view">复制当前视图链接</button></div>
 </div>
 ${dedicated?`<div class="actions"><span class="muted">常用入口</span>${['壁纸工坊','备份管理','网络探针'].map(title=>a('/guide/#feature-'+guide.features.findIndex(x=>x.title===title),title,'button secondary')).join('')}${a('/changelog/','查阅实际新增与更新 →','text-link')}${a('/help/#faq','已知限制与常见问题 →','text-link')}</div>`:''}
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
           <dl class="feature-facts"><div><dt>适用条件</dt><dd>${paragraph(f.conditions)}</dd></div><div><dt>验证情况</dt><dd><span class="feature-support">${e(verification.label)}</span><br>${paragraph(f.verification)}</dd></div><div><dt>版本口径</dt><dd>功能目录来源 ${e(guide.sourceVersion)}；当前安装版的可用性需单独确认。</dd></div></dl>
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
 <p class="actions">${dedicated?btn('/help/','打开使用与故障帮助'):btn('/guide/','打开独立功能手册')}</p>
</section>`;
const compareVersions=()=>`<div class="grid two">${[stable,beta].filter(Boolean).map(r=>card(r.prerelease?'AURORA / BETA':'STABLE',r.tag,r.prerelease?recommendedBeta(stable,beta):'日常使用首选；先核对签名与安装要求。','/changelog/#'+releaseId(r),'阅读完整更新 →')).join('')}</div>`;
const home=()=>`${present.hero()}
 ${present.themeModules()}
 ${present.fiveModules()}
 ${categories()}
 <section class="section" id="versions">${sectionTitle('VERSION & OTA','下载与更新','安装包发布和 OTA 推送分别核对。')}${pubNotice()}<div class="grid three">${card('STABLE',stable?.tag??'待核实',stable?'Build '+(stable.build??'未公开')+' · '+otaPushText(stable):'未找到公开正式版。',releaseHref(stable),'查看正式版 →')}${card('BETA',beta?.tag??'待核实',recommendedBeta(stable,beta),releaseHref(beta),'查看测试版 →')}${card('SIGNED OTA','OTA 更新','核对签名、构建号、推送及灰度状态。','/ota/','查看 OTA 通道 →')}</div><div class="actions">${btn('/downloads/','打开下载中心',true)}${a('/changelog/','站内更新日志 →','text-link')}</div></section>
 <section class="section outro" id="help">${sectionTitle('GET STARTED','准备好，再开始','确认设备兼容性和签名条件；更新前请备份。')}<span id="signing"></span><div class="grid three">${card('01 / INSTALL','安装与签名','下载后先核对 SHA-256，再为自己的设备选择可信签名方式。','/help/#install','站内安装教程 →')}${card('02 / SUPPORT','帮助与恢复','兼容性、排查、备份恢复与反馈均可从站内开始。','/help/','帮助中心 →')}${card('03 / COMMUNITY','官方社区','查看官方更新频道与开发者联系方式。','/about/#community','查看官方联系方式 →')}</div><div class="actions">${a('/compatibility/','设备兼容性 →','text-link')}${a('/help/#feedback','反馈问题 →','text-link')}</div><span id="community"></span></section>${present.lightbox()}`;
const phaseStrip=c=>{
  const r=catalog.releases.find(r=>r.build===c.build&&r.asset?.sha256===c.sha256);
  const phases=[
   ['安装包发布',Boolean(r&&verifiedDownload(r)),r?`GitHub Release ${r.tag} · 已通过 SHA-256 在线校验`:'未找到与清单摘要一致的公开安装包'],
   ['Manifest 更新',Boolean(c.releaseAt&&c.sequence),`清单序号 ${c.sequence??'—'} · ${c.releaseAt?date(c.releaseAt):'未公开'}`],
   ['正式推送生效',available(c),available(c)?`状态 published · 灰度 ${c.rollout??'—'}% · 清单 Ed25519 已验签`:'尚未达到推送生效条件']
  ];
  return `<article class="card phase-card" data-release="${e(channelGroup(c.id))}"><div class="release-head"><div>${opt('PUSH PHASES')}<h3>${e(channelNames[c.id])} · ${e(c.version||'')}</h3></div></div><ol class="phases">${phases.map(([name,done,desc])=>`<li class="${done?'done':''}"><b>${done?'✓':'·'} ${e(name)}</b><span>${e(desc)}</span></li>`).join('')}</ol><p class="muted">「构建完成」不在公开数据中单独披露，不由此推定；以上阶段只依据公开 Release、清单与校验结果。</p></article>`;
};
const ota=()=>mast('OTA UPDATE CENTER','OTA 更新中心','只有公开清单通过验签、与可访问安装包的大小和摘要一致，才标为实际 OTA 推送。GitHub 已发布不等于 OTA 已推送，两者分别核对。')+pubNotice()+filters(true)+`<div class="grid two">${channels.map(otaBlock).join('')}</div>
 <section class="section">${sectionTitle('PUSH PHASES','推送四阶段，只报有据可查的三段','构建、发布、清单与推送是四个独立环节；公开数据支持到哪一步，就只显示到哪一步。')}<div class="grid two">${[auroraStable,aurora].filter(Boolean).map(phaseStrip).join('')}</div></section>
 <section class="section">${sectionTitle('HISTORY','通道历史','来自公开通道的历史目录；目录存在不代表旧包仍在推送或通过当前校验。')}<div class="timeline">${(catalog.ota.history??[]).map(h=>`<details class="card" data-release="${e(channelGroup(h.track==='aurora'?'aurora-'+h.channel:h.channel))}"><summary><b>${e(h.version)} · Build ${e(h.build)}</b> <small>${e(h.track==='aurora'?'Aurora / '+h.channel:h.channel)} · ${ts(h.releaseAt)}</small></summary><p>${e(h.status==='withdrawn'?'已撤回。':'历史记录；不推荐旧包。')}</p><ul>${h.notes.map(l=>`<li>${e(l)}</li>`).join('')}</ul></details>`).join('')}</div></section>
 <section class="section">${sectionTitle('VERIFICATION','状态口径','页面只公开可核验的状态，不展示内部构建队列、凭证或未发布日志。')}${defs([['根清单序号',e(catalog.ota.rootSequence)],['根清单生成时间',ts(catalog.ota.rootGeneratedAt)],['GitHub 正式版',e(stable?.tag??'未公开')],['GitHub 测试版',e(beta?.tag??'未公开')],['是否可更新','由 App 根据已安装构建、iOS 版本、通道、灰度和撤回清单判断；官网不读取设备信息。'],['开发中 / 排队中 / 构建中','不从发布记录推断；状态不公开。'],['构建成功 / 构建失败','不是已发布或可下载的判断条件。'],['待验证 / 已发布 / OTA 已推送 / 已撤回','分别依据公开资产、清单签名、下载校验及撤回清单展示。']])}<p class="muted">清单发布时间并非独立推送审计时间。首次观测时间是官网首次校验通过时间。草案不会提供下载；GitHub Release 不自动等于已 OTA 推送。</p></section>`;
const compareTable=()=>{const row=(label,fn)=>`<tr><th scope="row">${e(label)}</th>${[stable,beta].map(r=>`<td>${r?fn(r):'暂无公开版本'}</td>`).join('')}</tr>`;
 return `<section class="section" id="compare">${sectionTitle('COMPARE','正式版与测试版对比','同一口径并排核对；GitHub 发布与 OTA 推送分开呈现。')}<div class="compare-wrap"><table class="compare"><thead><tr><th scope="col">项目</th><th scope="col">正式版 ${e(stable?.tag??'')}</th><th scope="col">测试版 ${e(beta?.tag??'')}</th></tr></thead><tbody>
 ${row('构建号',r=>e(r.build??'未公开'))}
 ${row('发布时间',r=>ts(r.publishedAt))}
 ${row('GitHub 发布',r=>e(r.status==='released'?'已发布':'状态：'+r.status))}
 ${row('OTA 推送',r=>e(otaPushText(r)))}
 ${row('安装包',r=>e(r.asset?.filename??'未选择有效的单一 IPA')+' · '+e(size(r.asset?.bytes)))}
 ${row('SHA-256',r=>r.asset?.sha256?'<code>'+e(r.asset.sha256)+'</code>':'未公开')}
 ${row('签名安装',r=>e(packageInfo(r)))}
 ${row('建议',r=>e(r.prerelease?recommendedBeta(stable,beta):'日常使用首选；先核对签名与安装要求。'))}
 </tbody></table></div></section>`;};
const downloads=()=>mast('DOWNLOAD CENTER','版本下载','正式版适合日常使用。测试还是回退，请先比较构建与签名条件。')+pubNotice()+compareTable()+filters()+`<p class="version-advice">${e(recommendedBeta(stable,beta))}</p><div class="release-featured">${releaseBlock(stable,'stable')}</div><aside class="notice"><p>下载后核对 SHA-256 并备份。已公开的 IPA 需要重新签名；不要将测试版直接覆盖正式版。</p>${a('/help/#install','安装与签名说明 →','text-link')}</aside><section class="section"><details id="history" class="release-archive"><summary><span>历史与测试版本</span> <small>${distinctReleases.filter(r=>r.tag!==stable?.tag).length} 个版本</small></summary><div class="grid two">${distinctReleases.filter(r=>r.tag!==stable?.tag).map(r=>releaseBlock(r,r.tag===beta?.tag?'beta':null)).join('')}</div></details></section>`;
function filters(nightly=false){return '<div class="filters" role="group" aria-label="版本通道筛选">'+[['all','全部'],['stable','正式版'],['beta','测试版'],...(nightly?[['nightly','Nightly']]:[])].map(([id,name])=>'<button type="button" class="button secondary" data-filter="'+id+'" aria-pressed="'+(id==='all')+'">'+name+'</button>').join('')+'</div>';}
const changelog=()=>mast('RELEASE TIMELINE','更新日志','正式版与测试版分别核对。记录来自已公开发布信息，不补写未证实的功能。')+`<div class="notice"><p>当前正式版与测试版</p>${a('/experience/','探索版本体验 →','text-link')}</div>${compareVersions()}${filters()}<div class="timeline">${distinctReleases.map(r=>`<details class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}"><summary><span><b>${e(r.tag)}</b> <small>${r.prerelease?'测试版':'正式版'}</small></span><span>${ts(r.publishedAt)}</span></summary><div class="notes">${r.notes?paragraph(r.notes):'未公开详细变化。'}</div>${a('/downloads/#'+releaseId(r),'查看此版本下载状态 →','text-link')}</details>`).join('')}</div>`;
const service=()=>mast('SYSTEM STATUS','服务状态','这是公开数据源的最近一次同步与验证结果，不代表所有服务持续在线。')+pubNotice()+`<div class="grid three">${card('SOURCE / OTA','OTA 根清单',`最近记录的序号：${catalog.ota.rootSequence}。根清单与通道状态分开核对。`,'/ota/','查看通道详情 →')}${card('SOURCE / RELEASE','公开版本目录',`最近记录包含 ${catalog.releases.length} 个公开版本。`,'/changelog/','在站内查看发布记录 →')}${card('SOURCE / SITE','官网数据服务','官网从同源静态发布数据展示结果，不在访问者浏览器读取 GitHub API。','/data/sync.json','查看公开同步状态 →')}</div>`;
const compatData=()=>JSON.stringify({source:'公开版本目录 data/releases.json 与 OTA 通道清单（最近同步 '+date(sync.lastSuccess)+'）；功能条件来自功能目录条目',channels:{
 stable:{label:'正式版',minimumIOS:auroraStable?.minimumIOS??stableOTA?.minimumIOS??null,recommendation:'日常使用选正式版 '+(stable?.tag??'待核实')+'（Build '+(stable?.build??'未公开')+'）。',releaseState:stable?'GitHub 已发布 '+stable.tag:'未找到公开正式版',otaState:available(auroraStable)?'Aurora Stable 通道已推送（清单序号 '+auroraStable.sequence+'）':'未见公开 OTA 推送记录'},
 beta:{label:'测试版',minimumIOS:aurora?.minimumIOS??null,recommendation:recommendedBeta(stable,beta),releaseState:beta?'GitHub 已发布 '+beta.tag:'未找到公开测试版',otaState:available(aurora)?'Aurora Beta 通道已推送（清单序号 '+aurora.sequence+'）':'未见公开 OTA 推送记录'}}}).replace(/</g,'\\u003c');
const compatibility=()=>mast('SUPPORT MATRIX','设备兼容性','设备、iOS 版本、签名和权限需同时满足；不使用一份静态名单承诺所有功能。')+
`<section class="section" id="checker">${sectionTitle('COMPATIBILITY CHECK','兼容性查询','选择你的条件，按公开数据查询适用情况。这是数据查询，不是设备检测：本页不会读取你的设备。')}
<form class="compat-form" data-compat-form>
 <div class="compat-grid">
  <div class="compat-field"><label for="compat-device">设备类型</label><select id="compat-device" name="device"><option value="iphone">iPhone</option><option value="ipad">iPad</option></select></div>
  <div class="compat-field"><label for="compat-ios">iOS / iPadOS 版本</label><select id="compat-ios" name="ios"><option value="">请选择</option>${['26.0','26.1','26.2','27.0','18.0','17.0'].map(v=>`<option value="${v}">${v}</option>`).join('')}<option value="16.0">16 或更低</option></select></div>
  <div class="compat-field"><label for="compat-region">地区</label><select id="compat-region" name="region"><option value="">未选择</option><option value="cn">中国大陆</option><option value="other">其他地区</option></select></div>
  <div class="compat-field"><label for="compat-install">安装方式</label><select id="compat-install" name="install"><option value="">未选择</option><option value="ipa">下载 IPA 自行签名</option><option value="ota">App 内 OTA 更新</option></select></div>
  <div class="compat-field"><label for="compat-channel">版本通道</label><select id="compat-channel" name="channel"><option value="stable">正式版</option><option value="beta">测试版</option></select></div>
 </div>
 <div class="compat-result card" data-compat-result aria-live="polite"><p>选择条件后，这里会显示系统要求、推荐版本、已验证与未验证项目。</p></div>
 <script type="application/json" id="compat-data">${compatData()}</script>
</form></section>`+
`<div class="grid two">${card('01 / PLATFORM','系统最低版本',`Aurora Stable 正式通道清单：${auroraStable?.minimumIOS?'iOS '+auroraStable.minimumIOS:'未公开'}；经典 Stable 清单：${stableOTA?.minimumIOS?'iOS '+stableOTA.minimumIOS:'未公开'}；Aurora Beta：${aurora?.minimumIOS?'iOS '+aurora.minimumIOS:'未公开'}。以对应版本清单为准。`,'/downloads/','核对所下载的版本 →')}${card('02 / FEATURES','设备功能与权限','Apple Intelligence、Siri、eSIM 等能力因硬件、地区、账户、系统和应用权限而异，不能保证所有设备可用。没有真机验证记录的项目在功能条目中标注为未单独真机验证。','/guide/','查阅对应功能与条件 →')}</div>${signing()}`;
const feedback=()=>`<section class="section" id="feedback">${sectionTitle('FEEDBACK','反馈与兼容性问题','先查站内指南。若仍需帮助，请只提供复现所需的信息。')}<ol><li>记录 App 构建号、设备型号与 iOS 版本。</li><li>列出操作步骤、预期结果和实际结果。只附脱敏截图或日志，不提供账号、验证码、设备识别码、私钥或订阅。</li><li>准备好后，可通过官方邮箱联系开发者。本站不会自动上传或保存你的报告。</li></ol><div class="actions">${btn('mailto:fa@fafa888.uk','使用邮件发送反馈',true)}${a('/help/#troubleshoot','先查看故障排查 →','text-link')}</div></section>`;
const audit=()=>`<section class="section" id="audit">${sectionTitle('IPA AUDIT','怎样阅读 IPA 审计','审计是对安装包的本地静态检查，不安装、不执行文件，也不保证安全。')}<p>先核对分发渠道和发布方公布的 SHA-256；再检查报告中的包内构成、签名信息和风险说明。不一致、来源不明或风险无法判断时，不要安装。</p>${a('/downloads/','核对公开安装包与摘要 →','text-link')}</section>`;
const support=()=>mast('HELP CENTER','使用与故障帮助','签名安装、备份恢复和常见问题都可以直接在站内查看。')+helpContent({e,a,btn,opt,stableOTA,aurora})+feedback()+audit()+
 `<section class="section"><details class="card"><summary>公开资料核对记录</summary><p>最近核对：${ts(helpSources.lastSuccess)}。${helpSources.state==='stale'?'来源暂不可验证，保留上一份已核对摘录。':'同步范围仅限审核过的帮助要点，不镜像原始 Markdown。'}</p><ul>${helpSources.items.map(item=>`<li><strong>${e(item.title)}</strong>：${e(item.summary)} <small>来源：${e(item.file)}</small></li>`).join('')}</ul></details></section>`+community();
const about=()=>mast('ABOUT LILASHIFT','关于紫序','紫序 LilaShift 是面向 iPhone 与 iPad 的独立开源系统工具箱，与 Apple Inc. 无关联。')+`<div class="grid two">${card('OPEN SOURCE','项目与维护', '查看项目源码、公开发布及贡献方式。',hub,'访问项目源码 ↗')}${card('DISCLOSURE','能力与风险', '功能目录不代表所有设备均已验证。请阅读适用条件，重要操作前先备份。','/legal/','隐私、条款与许可 →')}</div>${community()}`;
const legal=()=>mast('POLICIES / LICENSE','隐私、条款与开源许可','站点行为说明、第三方服务与项目许可证。')+`<div class="grid two">${card('PRIVACY','隐私与站点设置','官网前端不请求麦克风、相机或设备识别码，不加载分析追踪脚本。主题偏好与手册临时筛选保存在浏览器本地。GitHub Pages 托管及外部站点按其政策处理访问数据。')}${card('TERMS','使用条款与免责声明','本站展示公开发布记录与文档，不提供设备支持保证。安装与配置前请备份并确认适用条件。紫序为独立项目，与 Apple Inc. 无关联。')}${card('APP LICENSE','紫序项目许可','源代码及其授权以项目仓库为准。','/assets/vendor/LICENSE-LilaShift.txt','站内查看 GPL-3.0 许可全文 →')}${card('VISUAL COMPONENTS','Liquid Glass UI · MIT','Bilal Abdullah Gürşen；保留 MIT 许可与作者署名。','/assets/vendor/LICENSE-LiquidGlass.txt','站内查看 MIT 许可全文 →')}</div><section class="section"><h2>玻璃折射预览</h2><p>导航默认使用轻量半透明材质。原版 WebGL 折射仅作为桌面可选演示，不会自动加载。</p><div class="actions"><button type="button" class="button secondary" data-glass-preview aria-pressed="false" hidden>切换折射预览</button><span data-liquid-wrapper>${btn('/experience/','返回产品体验',true)}</span></div></section>`;
const nav=[['/experience/','产品体验'],['/experience/#intelligence','智能增强'],['/experience/#network','网络中心'],['/experience/#create','个性化'],['/guide/','功能中心'],['/downloads/','版本与更新'],['/help/','支持'],['https://vip.fafa888.uk','高速原生家庭节点'],['https://ai.fafa888.uk','AI 中转站']];
const featurePage=(f,i)=>{
 const how=howToFor(f), verification=supportStatus(f);
 const prev=guide.features[i-1], next=guide.features[i+1];
 return mast('FEATURE / '+f.category,f.title,`${f.english??''} · 功能目录来源 ${guide.sourceVersion}；当前安装版的可用性需单独确认。`)+
 `<section class="section">${defs([['所属分类',e(f.category)],['功能 ID',e(f.id??'未公开')],['支持状态',e(verification.label)],['风险等级',e(f.risk??'未公开')]])}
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
 <article class="card"><h3>验证依据</h3><p>${paragraph(f.verification)}</p><p class="muted">功能目录条目存在，不等于该功能已在所有设备上真机验证；请结合适用条件与验证情况判断。</p></article>
 ${how?`<article class="card"><h3>操作建议与预期</h3><ol>${how.map(x=>`<li>${e(x)}</li>`).join('')}</ol></article>`:''}
 <div class="actions">${f.title==='IPA 安全审计'?a('/help/#audit','怎样阅读 IPA 审计 →','text-link'):''}${a('/guide/#feature-'+i,'在功能手册中查看此条目 →','text-link')}${copy(site+'/features/'+i+'/','复制此页链接')}${prev?a('/features/'+(i-1)+'/','← 上一项：'+prev.title,'text-link'):''}${next?a('/features/'+(i+1)+'/','下一项：'+next.title+' →','text-link'):''}</div></section>`;
};
const routes={
  '/':['紫序 LilaShift｜iPhone 与 iPad 进阶工具箱',`紫序 LilaShift 是开源的 iPhone 与 iPad 进阶工具箱：开启 Apple 智能与 eSIM 等受限能力，管理 ${catalogCount} 项系统功能，还能做网络诊断、个性化创作与备份恢复。`,home],
  '/ota/':['OTA 更新中心','查看紫序 Ed25519 验证的 OTA 通道、构建、SHA-256 和最近同步状态。',ota],
  '/experience/':['App 产品体验','浏览五大真机界面、功能专题及版本信息。',present.experience],
  '/guide/':['功能手册','在站内搜索紫序功能、核对适用条件、查看验证状态并分享单条功能。',()=>mast('LILASHIFT HELP','站内功能探索','用分类、验证状态和关键词查找当前需要的能力。')+guidePanel(true)],
  '/downloads/':['版本下载','下载对应通道已校验的紫序 IPA，区分正式版和 Aurora 测试版。',downloads],
  '/changelog/':['更新日志','查看紫序公开版本和 Aurora 测试版的更新记录。',changelog],
  '/status/':['服务状态','查看公开发布数据与 OTA 清单的最近一次同步结果。',service],
  '/compatibility/':['设备兼容性','了解紫序设备、iOS 版本和签名的适用条件。',compatibility],
  '/help/':['使用与故障帮助','紫序使用指南、签名安装、数据备份和故障排查。',support],
  '/about/':['关于紫序','了解紫序开源项目、开发者与官方社区。',about],
  '/legal/':['隐私、条款与开源许可','查看紫序的网站行为、使用边界和许可证。',legal]
};
for(const [i,f] of guide.features.entries()){
  routes['/features/'+i+'/']=[f.title+'｜功能详情',(String(f.purpose??'')+' 适用条件：'+String(f.conditions??'')).replace(/\s+/g,' ').slice(0,155),()=>featurePage(f,i)];
}
const shell=(path,title,desc,content)=>{const visual=path==='/'||path==='/experience/';return `<!doctype html><html lang="zh-CN"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${e(path==='/'?title:title+' ｜ 紫序 LilaShift')}</title><meta name="description" content="${e(desc)}">
  <meta name="color-scheme" content="light dark"><meta name="theme-color" content="#130d23" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#f6f0ff" media="(prefers-color-scheme: light)">
  <meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:site_name" content="紫序 LilaShift">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${site+path}">
  <meta property="og:image" content="${site}/assets/lila-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="紫序 LilaShift 应用图标"><meta name="twitter:card" content="summary_large_image">
  ${path==='/404/'?'':`<link rel="canonical" href="${site+path}">`}<link rel="icon" href="${logo}" type="image/webp"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
  <meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="紫序"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <script src="/assets/theme-v3.js"></script><link rel="stylesheet" href="/assets/site-v3.css"><link rel="stylesheet" href="/assets/aurora-4.1.css"><script type="module" src="/assets/site-v3.js"></script><script type="module" src="/assets/aurora-4.1.js"></script>
  </head><body><a class="skip" href="#main">跳到正文</a><header class="top"><div class="nav-shell">
  <a class="brand" href="/" aria-label="紫序 LilaShift 首页"><img src="/assets/lila-icon-72.webp" width="36" height="36" alt=""><span>紫序 <small>LilaShift</small></span></a>
  <nav id="main-nav" aria-label="主导航">${nav.map(([url,label])=>`<a href="${e(url)}"${url.startsWith('http')?' target="_blank" rel="noopener"':''}${url===path?' aria-current="page"':''}>${e(label)}</a>`).join('')}</nav>
  <div class="nav-actions"><a class="icon" href="/guide/" aria-label="搜索功能" title="搜索功能">⌕</a><button class="icon theme" type="button" aria-label="切换主题，当前跟随系统" title="切换主题" data-theme-toggle>◐</button>${btn(releaseHref(stable),'下载',true)}<button class="icon toggle" type="button" aria-controls="main-nav" aria-expanded="false" aria-label="打开导航">☰</button></div>
  </div></header><main id="main" tabindex="-1"${path==='/'||path==='/experience/'?' class="visual-main"':''}>${content}</main><footer><div class="footer-inner"><div><a class="brand" href="/"><img src="/assets/lila-icon-72.webp" width="36" height="36" alt="" loading="lazy"><span>紫序 <small>LilaShift</small></span></a><p>独立开源项目 · 与 Apple Inc. 无关联</p></div><nav aria-label="页脚导航">${[['/status/','服务状态'],['/changelog/','更新日志'],['/compatibility/','设备兼容性'],['/help/','使用帮助'],['/legal/','隐私与许可'],[hub,'GitHub 项目'],['https://vip.fafa888.uk','高速原生家庭节点'],['https://vip.fafa888.uk/shop','节点商店'],['https://ai.fafa888.uk','AI 中转站']].map(([href,txt])=>a(href,txt)).join('')}</nav></div></footer><button class="to-top" type="button" data-to-top aria-label="返回顶部" hidden>↑</button><output class="toast" aria-live="polite"></output>${path==='/'?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'SoftwareApplication',name:'紫序 LilaShift',applicationCategory:'UtilitiesApplication',operatingSystem:'iOS 26',softwareVersion:stable?.tag?.replace(/^v/,'')??undefined,url:site+'/',downloadUrl:site+'/downloads/',author:{'@type':'Person',name:'紫序 LilaShift 开发者',url:'https://t.me/steam8871'},image:site+'/assets/lila-share.jpg',sameAs:[hub,telegram]})}</script>`:''}</body></html>`;};
for(const [path,[title,desc,fn]] of Object.entries(routes)){
  const directory=new URL('.'+path,base);
  await mkdir(directory,{recursive:true});
  await writeFile(new URL('index.html',directory),shell(path,title,desc,fn()));
}
await writeFile(new URL('robots.txt',base),'User-agent: *\nAllow: /\nSitemap: https://fafa888.uk/sitemap.xml\n');
await writeFile(new URL('sitemap.xml',base),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(routes).map(path=>`<url><loc>${site+path}</loc><lastmod>${e(String(sync.lastSuccess??'').slice(0,10))}</lastmod></url>`).join('')}</urlset>\n`);
await writeFile(new URL('manifest.webmanifest',base),JSON.stringify({name:'紫序 LilaShift',short_name:'紫序',description:'紫序 LilaShift 官方网站：功能手册、版本下载与 OTA 状态。',lang:'zh-CN',start_url:'/',scope:'/',display:'standalone',background_color:'#100d18',theme_color:'#130d23',icons:[{src:'/assets/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/assets/icon-512.png',sizes:'512x512',type:'image/png'},{src:'/assets/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2)+'\n');
await writeFile(new URL('404.html',base),shell('/404/','未找到页面','紫序官方网站。',mast('404','没找到这个页面','可能是旧链接或地址有误。')+btn('/','返回首页',true)));
console.log(`Generated ${Object.keys(routes).length} pages and a 404 from ${catalog.releases.length} releases and ${catalogCount} guide records.`);
