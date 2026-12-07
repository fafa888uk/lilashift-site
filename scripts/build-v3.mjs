import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = new URL('../', import.meta.url);
const load = async name => JSON.parse(await readFile(new URL(name,base),'utf8'));
const [catalog, sync, guide] = await Promise.all(['data/releases.json','data/sync.json','features.json'].map(load));
const site='https://fafa888.uk', hub='https://github.com/fafa888uk/LilaShift-3.0', docs=hub+'/blob/main/docs/';
const help=hub+'/issues/new/choose', telegram='https://t.me/LilaShiftUpdates', dev='https://t.me/steam8871';
const logo='/assets/lila-icon.webp';
const esc = x => String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const e=esc, safe=x=>{try{const u=new URL(x); if(u.protocol==='https:'&&['github.com','fafa888uk.github.io','t.me','fafa888.uk','developer.apple.com','liquidglass.onemorethink.dev'].includes(u.hostname)&&!u.username&&!u.password)return e(u.href);}catch{}return '#';};
const date=x=>x?new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(x))+' CST':'未公开';
const ts=x=>x?`<time datetime="${e(x)}">${e(date(x))}</time>`:'未公开';
const size=x=>x?`${(x/1048576).toFixed(1)} MiB`:'未公开';
const route=(path)=>path.endsWith('/')?path:path+'/';
const catalogCount=guide.features.length;
const groups=[...Map.groupBy(guide.features,f=>f.category)];
const latest = channel => catalog.releases.find(r=>r.tag===catalog.latest[channel]);
const stable=latest('stable'),beta=latest('beta');
const channels=catalog.ota.channels;
const stableOTA=channels.find(x=>x.id==='stable'),aurora=channels.find(x=>x.id==='aurora-beta');
const available = c => Boolean(c?.status==='published'&&c.packageVerified);
const stateMap={published:'已发布清单',draft:'草案 · 未推送',unverified:'待验证',withdrawn:'已撤回',verified:'最近同步通过',degraded:'部分数据未验证',stale:'同步异常 · 保留旧数据'};
const channelNames={stable:'Stable 正式通道',beta:'Beta 普通测试通道',nightly:'Nightly 每夜通道','aurora-beta':'Aurora Beta 独立测试通道'};
const status=(v,t)=>`<span class="badge ${v==='verified'?'good':v==='stale'||v==='degraded'||v==='unverified'||v==='withdrawn'?'warn':'soft'}">${e(t??stateMap[v]??v)}</span>`;
const verifiedDownload=r=>r?.asset?.status==='verified'&&r.status==='released'&&r.asset.url;
const releaseId=r=>'release-'+encodeURIComponent(r.tag);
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
const pubNotice=()=>`<aside class="notice">${status(sync.state)} <p>最后成功同步：${ts(sync.lastSuccess)}。${sync.state==='verified'?'口径为公开来源的最近一次检测，并非实时 SLA。':'部分资料可能不是最新；不把异常视为服务正常。'}${sync.warnings.length?' '+e(sync.warnings.join('；')):''}</p></aside>`;
const packageInfo=r=>r?.asset?.signing==='requires-resigning'?'需重新签名（发布资产标注）':'IPA 签名未独立确认；安装前请核对';
const releaseBlock=(r,id)=>!r?`<article class="card">${status('unverified','暂无公开版本')}</article>`:`<article class="card release" id="${e(id??releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}"><div class="release-head"><div>${opt(r.prerelease?'预发布 / BETA':'正式 / STABLE')}<h3>${e(r.tag)}</h3></div>${status(r.status==='withdrawn'?'withdrawn':verifiedDownload(r)?'verified':'unverified',r.status==='withdrawn'?'已撤回':verifiedDownload(r)?'IPA 已做 SHA-256 校验':'不推荐直接下载')}</div>
  ${defs([['发布时间',ts(r.publishedAt)],['构建号',e(r.build??'未公开')],['安装包',e(r.asset?.filename??'未选择有效的单一 IPA')],['大小',e(size(r.asset?.bytes))],['签名安装',e(packageInfo(r))]])}
  ${r.asset?.sha256?`<div class="hash"><span>SHA-256</span><code>${e(r.asset.sha256)}</code></div>`:''}
  <div class="actions">${verifiedDownload(r)?btn(r.asset.url,'下载此版本 IPA',true):''}${verifiedDownload(r)?copy(r.asset.url,'复制下载地址'):''}${r.asset?.sha256?copy(r.asset.sha256,'复制 SHA-256'):''}${copy(site+'/downloads/#'+releaseId(r),'分享此版本')}${a(r.url,'GitHub 发布记录 ↗','text-link')}</div></article>`;
const otaBlock=c=>`<article class="card release"><div class="release-head"><div>${opt('OTA / CHANNEL')}<h3>${e(channelNames[c.id])}</h3></div>${available(c)?status('verified','OTA 已推送'):status(c.status,c.status==='published'?'待验证':stateMap[c.status])}</div>
 ${defs([['版本',e(c.version||'未公开')],['构建号',e(c.build??'未公开')],['序号',e(c.sequence??'未公开')],['清单发布时间',ts(c.releaseAt)],['首次观测到推送',ts(c.firstObservedAt)],['最低系统',e(c.minimumIOS?'iOS '+c.minimumIOS:'未公开')],['更新包大小',e(size(c.bytes))],['清单签名',e(c.signature==='verified'?'Ed25519 已验签':c.signature==='not-signed'?'未签名':'未验证')],['包校验',e(c.packageVerified?'字节数与 SHA-256 一致':'未共同验证')],['适用范围',e(c.rollout==null?'未公开':c.rollout+'% 灰度；设备仍需通过客户端条件检查')]])}
 ${c.sha256?`<div class="hash"><span>SHA-256</span><code>${e(c.sha256)}</code></div>`:''}
 <div class="actions">${available(c)?btn(c.location,'查看对应 OTA 安装包',true):''}${c.sha256?copy(c.sha256,'复制 SHA-256'):''}</div>
 ${available(c)&&c.notes.length?`<details><summary>查看该通道更新说明</summary><ul>${c.notes.map(line=>`<li>${e(line)}</li>`).join('')}</ul></details>`:''}</article>`;
const community=()=>`<section class="section" id="community">${sectionTitle('COMMUNITY','和紫序保持联系','关注发布通知，或者反馈兼容性和使用问题。')}<div class="grid three">${card('01 / UPDATES','Telegram 更新频道','以官方频道的版本公告为准。',telegram,'打开更新频道 ↗')}${card('02 / DEVELOPERS','联系开发者','开发者 @steam8871。切勿发送 Apple ID 密码、验证码、设备识别码或私钥。',dev,'联系 @steam8871 ↗')}${card('03 / FEEDBACK','公开问题反馈','请注明 App 版本、设备型号、系统版本和可复现步骤，并先对日志脱敏。',help,'提交 Issue ↗')}</div><p class="muted">未在官方公开来源核实独立讨论群地址；不提供猜测链接。</p></section>`;
const signing=()=>`<section class="section" id="signing">${sectionTitle('INSTALLATION','安装之前，先确认签名','收到 OTA 更新通知，不代表 IPA 已签名或可直接安装。')}<div class="grid two">${card('01 / CERTIFICATE','使用自己的有效证书','核对证书有效期、描述文件、设备授权范围和应用签名。',docs+'INSTALL_ZH-CN.md','查看签名安装文档 ↗')}${card('02 / SIDELOAD','使用电脑和自己的 Apple ID','通过可信的侧载工具安装。有效期、设备限制和续签规则因账户与签名方式而异。',docs+'INSTALL_ZH-CN.md','查看电脑安装说明 ↗')}</div><p class="muted">覆盖安装前先备份。正式版和 Aurora 测试版不可默认视为同一安装轨道。若遇到验证失败、闪退或覆盖安装问题，请先查看官方排查文档或联系开发者。</p></section>`;
const categories=()=>`<section class="section" id="features">${sectionTitle('TOOLKIT','把进阶能力，整理得更清楚',`实际功能目录收录 ${catalogCount} 项，按六个领域整理。支持范围以设备、系统与版本为准。`)}<div class="grid three">${groups.map(([name,items],i)=>card(String(i+1).padStart(2,'0')+' / '+items.length+' 项',name.split(' · ').at(-1),items.slice(0,3).map(x=>x.title).join(' · '),'/#guide','查阅功能手册 →')).join('')}</div></section>`;
const guidePanel=()=>`<section class="section" id="guide">${sectionTitle('USER GUIDE','功能手册',`按功能、用途或关键词搜索 ${catalogCount} 项原有功能记录；完整章节和恢复细节可在经典手册查阅。`)}<div class="guide-controls"><label for="guide-query">搜索功能</label><input type="search" id="guide-query" placeholder="例如：eSIM、备份、Siri"><label for="guide-category">类别</label><select id="guide-category"><option value="">所有分类</option>${groups.map(([name])=>`<option>${e(name)}</option>`).join('')}</select></div><p id="guide-count" class="muted" aria-live="polite">${catalogCount} 项</p><div class="feature-list">${guide.features.map((f,i)=>`<details class="card feature" id="feature-${i}" data-feature="${e([f.title,f.english,f.category,f.purpose].join(' ').toLowerCase())}" data-category="${e(f.category)}"><summary><span>${e(f.title)}</span><small>${e(f.category)}</small></summary><p>${paragraph(f.purpose)}</p><p><strong>条件：</strong>${paragraph(f.conditions)}</p><p><strong>验证：</strong>${paragraph(f.verification)}</p>${a('/manual/#feature-'+i,'查看经典手册和恢复方法 ↗','text-link')}</details>`).join('')}</div><p class="actions">${btn('/manual/#guide','打开上一版完整搜索手册')}</p></section>`;
const home=()=>`<div class="hero"><section class="hero-copy">${opt('开源 iOS 工具箱','面向 iPhone 与 iPad')}<h1>紫序，让你的 iPhone<br>拥有<span>更多可能。</span></h1><p>为 iPhone 与 iPad 打造的进阶系统工具箱。探索设备能力，管理系统配置，享受清晰、可控的原生体验。</p><div class="actions hero-actions"><span data-liquid-wrapper>${btn('/downloads/#stable','获取最新正式版',true)}</span>${btn('/downloads/#beta','体验测试版')}${a('/ota/','查看 OTA 动态 →','text-link')}</div><p class="micro">版本、签名和兼容性可查证。正式版与测试版分开提供。</p></section><aside class="hero-art" aria-label="紫序产品信息"><div class="orbit" aria-hidden="true"></div><div class="hero-identity"><img width="114" height="114" src="${logo}" alt="" fetchpriority="high"><div>${opt('DESIGNED FOR iOS')}<strong>紫序 LilaShift</strong><small>探索 · 管理 · 诊断</small></div></div><div class="hero-metrics">${stat('收录功能',catalogCount+' 项')}${stat('正式版',stable?.tag)}${stat('测试版',beta?.tag)}</div></aside></div>
 <section class="section" id="download-section">${sectionTitle('LIVE / RELEASE CENTER','一眼看清当前状态','GitHub 发布和 OTA 推送是两个独立状态。')}${pubNotice()}<div class="grid three">${card('01 / GITHUB STABLE',stable?.tag??'正式版待核实',verifiedDownload(stable)?'正式版安装包已完成内容校验。':'暂不推荐未完成验证的安装包。','/downloads/#stable','查看正式版 →')}${card('02 / GITHUB BETA',beta?.tag??'测试版待核实',beta?'测试版为预发布；请先查看签名与覆盖安装说明。':'未找到公开测试版。','/downloads/#beta','查看测试版 →')}${card('03 / OTA',available(aurora)?'Aurora Beta 已观测推送':available(stableOTA)?'Stable 已观测推送':'暂未验证实际推送','分开显示正式、测试、每夜和 Aurora 独立通道。','/ota/','打开 OTA 更新中心 →')}</div></section>
 ${categories()}<section class="section">${sectionTitle('RELEASE NOTES','最新的版本变化','内容仅来自官方已经公开的发布记录。')}<div class="grid two">${[stable,beta].filter(Boolean).map(r=>card(r.prerelease?'BETA':'STABLE',r.tag,r.notes.split('\n').find(Boolean)?.slice(0,180)??'详情见官方发布记录。','/changelog/#'+releaseId(r),'阅读完整更新日志 →')).join('')}</div></section>
 <section class="section">${sectionTitle('PRODUCT VIEWS','原生工具箱，不用效果图冒充','目前未找到官方审核允许用于主页的真机运行截图。产品画面将在获得经核验、脱敏的素材后展示。')}${a(docs+'SCREENSHOTS_ZH-CN.md','查看官方截图审计记录 ↗','text-link')}</section>${signing()}${guidePanel()}${community()}<section class="section" id="help">${sectionTitle('SUPPORT','遇到问题，先查指南','兼容性随系统、版本和权限变化。')}${btn('/help/','打开帮助中心')}${a('/compatibility/','查看兼容性 →','text-link')}</section>`;
const ota=()=>mast('OTA UPDATE CENTER','OTA 更新中心','只有公开清单通过验签、与可访问安装包的大小和摘要一致，才标为实际 OTA 推送。')+pubNotice()+`<div class="grid two">${channels.map(otaBlock).join('')}</div>
 <section class="section">${sectionTitle('HISTORY','通道历史','来自公开通道的历史目录；目录存在不代表旧包仍在推送或通过当前校验。')}<div class="timeline">${(catalog.ota.history??[]).map(h=>`<details class="card"><summary><b>${e(h.version)} · Build ${e(h.build)}</b> <small>${e(h.track==='aurora'?'Aurora / '+h.channel:h.channel)} · ${ts(h.releaseAt)}</small></summary><p>${e(h.status==='withdrawn'?'已撤回。':'历史记录；不推荐旧包。')}</p><ul>${h.notes.map(l=>`<li>${e(l)}</li>`).join('')}</ul></details>`).join('')}</div></section>
 <section class="section">${sectionTitle('VERIFICATION','状态口径','页面只公开可核验的状态，不展示内部构建队列、凭证或未发布日志。')}${defs([['根清单序号',e(catalog.ota.rootSequence)],['根清单生成时间',ts(catalog.ota.rootGeneratedAt)],['GitHub 正式版',e(stable?.tag??'未公开')],['GitHub 测试版',e(beta?.tag??'未公开')],['是否可更新','由 App 根据已安装构建、iOS 版本、通道、灰度和撤回清单判断；官网不读取设备信息。'],['开发中 / 排队中 / 构建中','不从发布记录推断；状态不公开。'],['构建成功 / 构建失败','不是已发布或可下载的判断条件。'],['待验证 / 已发布 / OTA 已推送 / 已撤回','分别依据公开资产、清单签名、下载校验及撤回清单展示。']])}<p class="muted">清单发布时间并非独立推送审计时间。首次观测时间是官网首次校验通过时间。草案不会提供下载；GitHub Release 不自动等于已 OTA 推送。</p></section>`;
const downloads=()=>mast('DOWNLOAD CENTER','版本下载','正式版适合日常使用；测试版用于提前体验。请选与版本、通道对应的唯一已验证 IPA。')+pubNotice()+`<div class="grid two">${releaseBlock(stable,'stable')}${releaseBlock(beta,'beta')}</div><aside class="notice"><p>下载后可能需要重新签名。请先备份数据；不要默认将测试版覆盖正式版。</p>${a('/#signing','安装与签名说明 →','text-link')}</aside><section class="section">${sectionTitle('ARCHIVE','历史版本','历史安装包仅在通过当前校验时提供直链；其他记录保留官方详情。')}${filters()}<div class="grid two">${catalog.releases.map(r=>releaseBlock(r)).join('')}</div></section>`;
function filters(){return `<div class="filters" role="group" aria-label="版本通道筛选"><button type="button" class="button secondary" data-filter="all" aria-pressed="true">全部</button><button type="button" class="button secondary" data-filter="stable" aria-pressed="false">正式版</button><button type="button" class="button secondary" data-filter="beta" aria-pressed="false">测试版</button></div>`;}
const changelog=()=>mast('RELEASE TIMELINE','更新日志','按发布时间排列公开版本。更新内容来自实际发布记录；未公开的变化不做推断。')+`<div class="notice"><p>Aurora 测试版与正式版分开。若官方记录仅列了部分变化，以原始发布记录为准。</p>${a(hub+'/blob/main/CHANGELOG_ZH-CN.md','完整源码更新日志 ↗','text-link')}</div>${filters()}<div class="timeline">${catalog.releases.map(r=>`<details class="card release" id="${e(releaseId(r))}" data-release="${r.prerelease?'beta':'stable'}"><summary><span><b>${e(r.tag)}</b> <small>${r.prerelease?'测试版':'正式版'}</small></span><span>${ts(r.publishedAt)}</span></summary><div class="notes">${r.notes?paragraph(r.notes):'未公开详细变化。'}</div>${a(r.url,'查看原始发布说明 ↗','text-link')}</details>`).join('')}</div>`;
const service=()=>mast('SYSTEM STATUS','服务状态','这是公开数据源的最近一次同步与验证结果，不代表所有服务持续在线。')+pubNotice()+`<div class="grid three">${card('SOURCE / OTA','OTA 根清单',`最近记录的序号：${catalog.ota.rootSequence}。根清单与通道状态分开核对。`,'/ota/','查看通道详情 →')}${card('SOURCE / RELEASE','GitHub 版本目录',`最近记录包含 ${catalog.releases.length} 个公开版本；以网站同步时间与 GitHub 原记录为准。`,hub+'/releases','访问 GitHub Releases ↗')}${card('SOURCE / SITE','官网数据服务','官网从同源静态发布数据展示结果，不在访问者浏览器读取 GitHub API。','/data/sync.json','查看公开同步状态 →')}</div>`;
const compatibility=()=>mast('SUPPORT MATRIX','设备兼容性','设备、iOS 版本、签名和权限需同时满足；不使用一份静态名单承诺所有功能。')+`<div class="grid two">${card('01 / PLATFORM','系统最低版本',`已签名 Stable 清单：${stableOTA?.minimumIOS?'iOS '+stableOTA.minimumIOS:'未公开'}；Aurora Beta：${aurora?.minimumIOS?'iOS '+aurora.minimumIOS:'未公开'}。以对应版本清单为准。`,docs+'COMPATIBILITY_ZH-CN.md','官方兼容性表 ↗')}${card('02 / FEATURES','设备功能与权限','Apple Intelligence、Siri、eSIM 等能力因硬件、地区、账户、系统和应用权限而异，不能保证所有设备可用。','/#guide','查阅对应功能与条件 →')}</div>${signing()}`;
const support=()=>mast('HELP CENTER','使用与故障帮助','建议先备份，再按官方文档检查设备、版本、签名及权限。')+`<div class="grid three">${card('MANUAL','功能使用指南',`查阅 ${catalogCount} 项功能及适用条件。`,'/#guide','查找功能 →')}${card('TRIAGE','安装与故障排查','从签名失败、闪退、无法验证等现象开始定位。',docs+'TROUBLESHOOTING_ZH-CN.md','官方排查手册 ↗')}${card('RECOVERY','备份和恢复','保留原始副本，确认版本、数据与设备状况后再恢复。',docs+'BACKUP_RESTORE_ZH-CN.md','备份恢复手册 ↗')}</div>${signing()}${community()}`;
const about=()=>mast('ABOUT LILASHIFT','关于紫序','紫序 LilaShift 是面向 iPhone 与 iPad 的独立开源系统工具箱，与 Apple Inc. 无关联。')+`<div class="grid two">${card('OPEN SOURCE','项目与维护', '查看项目源码、公开发布及贡献方式。',hub,'访问项目源码 ↗')}${card('DISCLOSURE','能力与风险', '功能目录不代表所有设备均已验证。请阅读适用条件，重要操作前先备份。','/legal/','隐私、条款与许可 →')}</div>${community()}`;
const legal=()=>mast('POLICIES / LICENSE','隐私、条款与开源许可','站点行为说明、第三方服务与项目许可证。')+`<div class="grid two">${card('PRIVACY','隐私与站点设置','官网前端不请求麦克风、相机或设备识别码，不加载分析追踪脚本。主题偏好保存在浏览器本地。GitHub Pages 托管及外部站点按其政策处理访问数据。')}${card('TERMS','使用条款与免责声明','本站展示公开发布记录与文档，不提供设备支持保证。安装与配置前请备份并确认适用条件。紫序为独立项目，与 Apple Inc. 无关联。')}${card('APP LICENSE','紫序项目许可','App 源码许可与第三方声明以仓库为准。',hub+'/blob/main/LICENSE','阅读 GPL-3.0 许可文件 ↗')}${card('VISUAL COMPONENTS','Liquid Glass UI · MIT','Bilal Abdullah Gürşen；保留 MIT 许可与作者署名。','/assets/vendor/LICENSE-LiquidGlass.txt','查看 MIT 许可文本 →')}</div>`;
const nav=[['/','首页'],['/#features','功能介绍'],['/ota/','OTA 更新'],['/downloads/','版本下载'],['/#guide','使用指南'],['/#signing','签名安装'],['/about/#community','官方社区']];
const routes={
  '/':['紫序 LilaShift｜iPhone 与 iPad 进阶工具箱','紫序 LilaShift 官方网站。获取已核验版本、查看公开 OTA 推送、查找使用方法和签名说明。',home],
  '/ota/':['OTA 更新中心','查看紫序 Ed25519 验证的 OTA 通道、构建、SHA-256 和最近同步状态。',ota],
  '/downloads/':['版本下载','下载对应通道已校验的紫序 IPA，区分正式版和 Aurora 测试版。',downloads],
  '/changelog/':['更新日志','查看紫序公开版本和 Aurora 测试版的更新记录。',changelog],
  '/status/':['服务状态','查看公开发布数据与 OTA 清单的最近一次同步结果。',service],
  '/compatibility/':['设备兼容性','了解紫序设备、iOS 版本和签名的适用条件。',compatibility],
  '/help/':['使用与故障帮助','紫序使用指南、签名安装、数据备份和故障排查。',support],
  '/about/':['关于紫序','了解紫序开源项目、开发者与官方社区。',about],
  '/legal/':['隐私、条款与开源许可','查看紫序的网站行为、使用边界和许可证。',legal]
};
const shell=(path,title,desc,content)=>`<!doctype html><html lang="zh-CN"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>${e(path==='/'?title:title+' ｜ 紫序 LilaShift')}</title><meta name="description" content="${e(desc)}">
  <meta name="color-scheme" content="light dark"><meta name="theme-color" content="#130d23" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#f6f0ff" media="(prefers-color-scheme: light)">
  <meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:site_name" content="紫序 LilaShift">
  <meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${site+path}">
  <meta property="og:image" content="${site}/assets/lila-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="紫序 LilaShift 应用图标"><meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${site+path}"><link rel="icon" href="${logo}" type="image/webp">
  <script src="/assets/theme-v3.js"></script><link rel="stylesheet" href="/assets/site-v3.css"><script type="module" src="/assets/site-v3.js"></script>
  </head><body><a class="skip" href="#main">跳到正文</a><header class="top"><div class="nav-shell">
  <a class="brand" href="/" aria-label="紫序 LilaShift 首页"><img src="${logo}" width="36" height="36" alt=""><span>紫序 <small>LilaShift</small></span></a>
  <nav id="main-nav" aria-label="主导航">${nav.map(([url,label])=>`<a href="${e(url)}"${url===path?' aria-current="page"':''}>${e(label)}</a>`).join('')}</nav>
  <div class="nav-actions"><button class="icon theme" type="button" aria-label="切换主题，当前跟随系统" title="切换主题" data-theme-toggle>◐</button>${btn('/downloads/#stable','获取紫序',true)}<button class="icon toggle" type="button" aria-controls="main-nav" aria-expanded="false" aria-label="打开导航">☰</button></div>
  </div></header><main id="main" tabindex="-1">${content}</main><footer><div class="footer-inner"><div><a class="brand" href="/"><img src="${logo}" width="36" height="36" alt=""><span>紫序 <small>LilaShift</small></span></a><p>独立开源项目 · 与 Apple Inc. 无关联</p></div><nav aria-label="页脚导航">${[['/status/','服务状态'],['/changelog/','更新日志'],['/compatibility/','设备兼容性'],['/help/','使用帮助'],['/legal/','隐私与许可'],['/manual/','经典官网'],[hub,'GitHub 项目']].map(([href,txt])=>a(href,txt)).join('')}</nav></div></footer><output class="toast" aria-live="polite"></output></body></html>`;
for(const [path,[title,desc,fn]] of Object.entries(routes)){
  const directory=new URL('.'+path,base);
  await mkdir(directory,{recursive:true});
  await writeFile(new URL('index.html',directory),shell(path,title,desc,fn()));
}
await writeFile(new URL('robots.txt',base),'User-agent: *\nAllow: /\nSitemap: https://fafa888.uk/sitemap.xml\n');
await writeFile(new URL('sitemap.xml',base),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(routes).map(path=>`<url><loc>${site+path}</loc></url>`).join('')}</urlset>\n`);
await writeFile(new URL('404.html',base),shell('/404/','未找到页面','紫序官方网站。',mast('404','没找到这个页面','可能是旧链接或地址有误。')+btn('/','返回首页',true)));
console.log(`Generated ${Object.keys(routes).length} pages and a 404 from ${catalog.releases.length} releases and ${catalogCount} guide records.`);
