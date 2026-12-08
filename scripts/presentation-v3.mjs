// Editorial product explanations. The device frame is drawn by the site;
// the screen content is a real screenshot captured on an iPhone Air (5.5.0).
const chapters=[
 ['intelligence','AI 智能增强','国行设备，也能用上 Apple 智能','为地区受限的机型管理 Apple 智能与 Siri 的能力开关：先检测你的设备条件，再决定开哪些。','✦','探索设备能力',['Apple 智能','Siri','写作工具'],'Apple 智能'],
 ['connectivity','eSIM 与设备能力','eSIM 与地区能力，一处管理','查看并管理 eSIM 与地区相关能力，系统、设备与运营商条件分开列明，先核对再操作。','◈','核对连接条件',['eSIM','蜂窝网络','地区支持'],'eSIM 与地区'],
 ['diagnostics','网络管理','先定位，再做改变','网络探针与诊断报告帮你定位连接问题出在哪一段，报告脱敏后就能放心分享。','∿','运行网络探针',['网络探针','诊断报告','脱敏分享'],'网络探针'],
 ['system','系统及设备工具','系统状态与开关，一屏看清','充电上限、电池健康、设备信息等系统项目集中管理，每项的适用条件与验证记录都写在功能手册里。','◎','查看系统状态',['充电上限','电池健康','功能手册'],'充电上限'],
 ['creative','完整产品体验','从创作到备份，一次看全','壁纸工坊把想法做成锁屏，配置动手改之前先备份、确认可读；全部 91 项功能都在功能探索中心逐项写明条件与验证情况。','❋','打开功能探索中心',['壁纸工坊','备份管理','功能探索中心'],'壁纸工坊']
];

export function presentation({e,a,btn,opt,features,stable,beta,available,stableOTA,aurora,auroraStable,catalogCount,logo}){
 const scene = (item,i)=> {
  const [id,label,title,desc,icon,lead,rows,feature]=item;
  const fi=features.findIndex(f=>f.title===feature);
  return {id,label,title,desc,icon,lead,rows,feature,href:fi<0?'/guide/':'/guide/#feature-'+fi,i};
 };
 const all=chapters.map(scene);
 const device=(s,eager=false)=>`<div class="device-stack"><div class="device-shell"><span class="device-btn device-btn-silent" aria-hidden="true"></span><span class="device-btn device-btn-vol-a" aria-hidden="true"></span><span class="device-btn device-btn-vol-b" aria-hidden="true"></span><span class="device-btn device-btn-power" aria-hidden="true"></span><div class="device-bezel"><div class="device-screen"><img class="device-shot" src="/assets/shots/${s.id}.webp" width="720" height="1563" alt="紫序「${e(s.label)}」实机截图" loading="${eager?'eager':'lazy'}" decoding="async"><div class="device-island" aria-hidden="true"></div><small class="device-note">实机截图 · iPhone Air</small></div></div></div></div>`;
 function showroom(id,entries,header){
  const n=entries.length;
  // Aurora Web V4: ONE short immersive scrub zone on desktop only —
  // container 210svh (4 beats) or 270svh (6 beats), so each beat gets
  // ~27svh of travel and the stage releases quickly. Mobile never enters
  // scrub mode (see experience-v4 static mode): chapters render as a
  // normal vertical image+text flow. Anchor proxies sit at each beat
  // midpoint's scroll offset, expressed as a percentage of container
  // height so vh/svh differences cancel out:
  // offset% = ((i+.5)/n) * (H-100)/H * 100.
  const H=140+26*n;
  const anchorTop=i=>(((i+.5)/n)*((H-100)/H)*100).toFixed(2);
  return `<section class="showroom" id="${e(id)}" data-showroom>
   <div class="stage-head">
    <div class="stage-intro-copy">${opt('EXPLORE LILASHIFT')}<h2>${e(header)}</h2><p>往下滚动，手机逐屏换章；也可以点选章节直达。屏内是 iPhone Air 上的真机实拍，不是效果图。</p></div>
    <p class="stage-closing"><strong>更多可能，尽在掌握。</strong><span>每个场景适合什么设备、需要什么条件，章节里都写清了。</span></p>
    <span class="stage-arrow" aria-hidden="true">↓</span>
   </div>
   <div class="scrub" data-scrub-zone style="--sh:${H}">
    ${entries.map((s,i)=>`<span class="scrub-anchor" id="${id}-${s.id}" data-anchor="${i}" style="top:${anchorTop(i)}%" aria-hidden="true"></span>`).join('')}
    <div class="scrub-stage">
     <div class="stage-brandrow"><span class="stage-brand"><img src="${logo}" width="22" height="22" alt="">紫序 LilaShift</span><span class="stage-tag">真机实拍 · iPhone Air</span></div>
     <div class="scrub-copies">${entries.map((s,i)=>`<div class="scrub-copy" data-beat-copy="${i}">${opt(String(i+1).padStart(2,'0'),s.label)}<h3>${e(s.title)}</h3><p>${e(s.desc)}</p>${a(s.href,'查看「'+s.feature+'」详情 →','text-link')}</div>`).join('')}</div>
     <div class="showroom-visual" data-visual>
      <div class="showroom-glow" aria-hidden="true"></div>
      <div class="showroom-model" data-model>${entries.map((s,i)=>`<div class="showroom-screen" data-screen="${i}" data-scene="${s.id}" ${i?'hidden':''}>${device(s,i<2)}</div>`).join('')}</div>
     </div>
     <p class="showroom-caption" data-showroom-caption>${e(entries[0].label)}</p>
     <div class="showroom-progress" aria-hidden="true"><span data-progress-fill></span></div>
     <div class="showroom-dots">${entries.map((s,i)=>`<button type="button" data-dot="${i}" aria-label="切换到${e(s.label)}"${i?'':' data-on'}><span class="dot-pip" aria-hidden="true"><span class="dot-fill" data-dot-fill></span></span></button>`).join('')}</div>
     <div class="showroom-nav"><button class="showroom-step" type="button" data-showroom-prev aria-label="上一章">‹</button><span data-showroom-index>1 / ${entries.length}</span><button class="showroom-step" type="button" data-showroom-next aria-label="下一章">›</button><button class="showroom-zoom" type="button" data-showroom-zoom>放大实拍</button><a class="showroom-zoom showroom-learn" data-showroom-link href="${entries[0].href}">查阅条件</a></div>
    </div>
   </div>
   <div class="showroom-chapters">
    <nav aria-label="产品展示章节" class="showroom-picker">${entries.map((s,i)=>`<a href="#${id}-${s.id}" data-jump="${i}" ${i?'':'aria-current="step"'}>${e(s.label)}</a>`).join('')}</nav>
    <div class="showroom-track" data-track>${entries.map((s,i)=>`<article class="showroom-chapter" id="${id}-chapter-${s.id}" data-chapter="${i}" data-chapter-label="${e(s.label)}"><div class="chapter-shot" aria-hidden="true">${device(s)}</div><div class="chapter-copy">${opt(String(i+1).padStart(2,'0'),s.label)}<h3>${e(s.title)}</h3><p>${e(s.desc)}</p>${a(s.href,'查看「'+s.feature+'」详情 →','text-link')}</div></article>`).join('')}</div>
   </div>
   <dialog class="showroom-dialog" aria-label="实机截图放大预览"><div class="showroom-dialog-bar"><p>实机截图 · iPhone Air · 紫序 5.5.0</p><button class="button secondary" type="button" data-showroom-close autofocus>关闭预览</button></div><div data-showroom-dialog-body></div></dialog>
   <div class="showroom-outro">${btn('/downloads/','前往版本下载',true)} ${a('/guide/','浏览完整手册 →','text-link')}</div>
  </section>`;
 }
 const compact=()=>showroom('tour',all,'能干什么，一屏一屏看清楚。');
 const latestLabel=beta?.tag??stable?.tag??'暂未公开';
 const homeStatus=()=>`<aside class="launch-checkpoints" aria-label="公开版本与 OTA 状态">
   <a href="/downloads/#stable"><span>正式版</span><b>${e(stable?.tag??'待核实')}</b><small>日常使用</small></a>
   <a href="/downloads/?track=beta#beta"><span>测试版</span><b>${e(beta?.tag??'待核实')}</b><small>Aurora 独立通道</small></a>
   <a href="/ota/"><span>OTA 更新</span><b>${available(auroraStable)?'正式版 '+e(auroraStable.version)+' 已推送':available(aurora)||available(stableOTA)?'已有公开推送':'查看当前状态'}</b><small>${available(auroraStable)?'Aurora Stable 通道':'推送状态持续更新'}</small></a>
 </aside>`;
 const hero=()=>`<div class="launch-hero">
   <div class="launch-ambient" aria-hidden="true"></div><div class="launch-inner">
    <div class="launch-brand"><img src="/assets/lila-mark-dark.webp" width="62" height="62" alt="" fetchpriority="high"><span>紫序 LilaShift</span></div>
    <h1>紫序，让 iPhone<br>拥有更多可能。</h1>
    <p>面向 iPhone 与 iPad 的独立开源工具箱：开启受地区限制的 Apple 智能与 eSIM 等能力，管理 ${e(catalogCount)} 项系统功能，还能做网络诊断、个性化创作与配置备份恢复。</p>
    <div class="actions"><span data-liquid-wrapper>${btn('/downloads/#stable','下载正式版',true)}</span>${btn('/#features','探索功能')}</div>
    <div class="launch-caption">正式版 <b>${e(stable?.tag??'待核实')}</b> · 最新公开版本 <b>${e(latestLabel)}</b> · ${e(catalogCount)} 项功能目录</div>
   </div><a class="launch-product" href="/experience/" aria-label="进入版本体验，查看真机实拍">${device(all[0])}<span>探索真机实拍 →</span></a>
   ${homeStatus()}</div>`;
 const catCount=name=>features.filter(f=>f.category===name).length;
 const featHref=title=>{const i=features.findIndex(f=>f.title===title);return i<0?'/guide/':'/guide/#feature-'+i;};
 const highlightsSection=()=>`<section class="section v4-highlights" id="highlights"><div class="section-head">${opt('CORE HIGHLIGHTS')}<h2>先看三个最常用的本事</h2><p>Apple 智能、Siri AI 与 eSIM，是紫序被打开最多的三个理由。能不能用，先在这里核对条件。</p></div>
  <div class="bento">
   <article class="card bento-main"><span class="bento-shot"><img src="/assets/shots/intelligence.webp" width="720" height="1563" alt="紫序智能增强界面真机实拍" loading="lazy" decoding="async"></span><div class="bento-copy">${opt('APPLE INTELLIGENCE')}<h3>Apple 智能与 Siri AI</h3><p>为地区受限的机型管理 Apple 智能与 Siri 的能力开关：先检测设备条件，再决定开哪些，不盲目改。</p><div class="actions">${a(featHref('Apple 智能'),'查看「Apple 智能」条目 →','text-link')}${a('/#tour-intelligence','在展示区看实拍 →','text-link')}</div></div></article>
   <article class="card"><span class="bento-shot"><img src="/assets/shots/connectivity.webp" width="720" height="1563" alt="紫序 eSIM 与地区能力界面真机实拍" loading="lazy" decoding="async"></span><div class="bento-copy">${opt('ESIM & REGION')}<h3>eSIM 与地区能力</h3><p>eSIM、地区码等通信能力集中查看与管理，系统、设备与运营商条件分开列明。</p>${a('/#tour-connectivity','查看通信能力 →','text-link')}</div></article>
   <article class="card bento-wide"><div class="bento-copy">${opt('FULL CATALOG')}<h3>${e(catalogCount)} 项功能，一个目录查完</h3><p>智能增强 ${catCount('A · 智能增强')} 项 · 系统管理 ${catCount('C · 系统管理')} 项 · 个性化 ${catCount('D · 个性化')} 项 · 诊断与监控 ${catCount('E · 诊断与监控')} 项 · 数据与安全 ${catCount('F · 数据与安全')} 项。每项都写明适用条件与验证情况。</p><div class="actions">${btn('/guide/','打开功能探索中心',true)}${a('/#features','按领域浏览 →','text-link')}</div></div></article>
  </div></section>`;
 const domainRow=(flip,shotId,tag,title,desc,links)=>`<article class="domain-row${flip?' flip':''}"><div class="domain-shot">${device({id:shotId,label:title})}</div><div class="domain-copy">${opt(tag)}<h3>${e(title)}</h3><p>${e(desc)}</p><div class="actions">${links.map(([href,text])=>a(href,text,'text-link')).join('')}</div></div></article>`;
 const domainsSection=()=>`<section class="section v4-domains" id="domains"><div class="section-head">${opt('NETWORK · SYSTEM · MORE')}<h2>网络、设备与系统，一处管好</h2><p>按你真正要解决的问题分组，而不是按源码目录排列。</p></div>
  ${domainRow(false,'diagnostics','NETWORK CENTER','网络中心与设备管理','网络探针先定位问题出在哪一段，诊断报告脱敏后可放心分享；eSIM、地区与连接能力在同一处核对条件、再做改变。',[['/#tour-diagnostics','网络探针实拍 →'],['/guide/?category='+encodeURIComponent('E · 诊断与监控')+'#guide','诊断与监控功能 →'],['/guide/?category='+encodeURIComponent('B · 定位与设备')+'#guide','定位与设备功能 →']])}
  ${domainRow(true,'system','SYSTEM & PERSONALIZATION','系统管理、个性化与备份恢复','充电上限、电池健康等系统项目集中管理；壁纸工坊把想法做成锁屏；IPA 审计先看清包内构成；动手改之前，配置先备份、确认可读。',[['/#tour-system','系统管理实拍 →'],[featHref('IPA 安全审计'),'IPA 安全审计 →'],['/guide/?category='+encodeURIComponent('D · 个性化')+'#guide','个性化功能 →'],['/guide/?category='+encodeURIComponent('F · 数据与安全')+'#guide','备份与安全功能 →']])}
 </section>`;
 const experience=()=>`<section class="experience-head mast">${opt('RELEASE EXPERIENCE','LILASHIFT')}<h1>探索紫序的最新版本</h1><p>${e(latestLabel)} · 公开版本展示。画面为 iPhone Air 真机实拍截图，以下内容不代表修改了你的设备。</p><div class="actions">${btn('/downloads/','跳过展示，直接下载',true)}${a('/','返回首页','text-link')}${a('/changelog/','站内版本对比','text-link')}</div></section>${showroom('experience-scenes',all,'五个场景，读懂紫序。')}<section class="section"><h2>正式版与 Aurora 测试版</h2><p>正式版和测试版是不同发布渠道。稳定性、签名、可覆盖安装范围和上架时间都不应相互推断。</p>${homeStatus()}<div class="actions">${btn('/changelog/?track=beta','查看测试版更新记录')}${btn('/help/#install','查看签名安装说明')}</div></section>`;
 return {hero,compact,experience,homeStatus,highlightsSection,domainsSection};
}
