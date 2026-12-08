// Editorial product explanations. The device frame is drawn by the site;
// the screen content is a real screenshot captured on an iPhone Air (5.5.0).
const chapters=[
 ['intelligence','智能增强','国行设备，也能用上 Apple 智能','为地区受限的机型管理 Apple 智能与 Siri 的能力开关：先检测你的设备条件，再决定开哪些。','✦','探索设备能力',['Apple 智能','Siri','写作工具'],'Apple 智能'],
 ['connectivity','通信能力','eSIM 与地区能力，一处管理','查看并管理 eSIM 与地区相关能力，系统、设备与运营商条件分开列明，先核对再操作。','◈','核对连接条件',['eSIM','蜂窝网络','地区支持'],'eSIM 与地区'],
 ['diagnostics','网络与诊断','先定位，再做改变','网络探针与诊断报告帮你定位连接问题出在哪一段，报告脱敏后就能放心分享。','∿','运行网络探针',['网络探针','诊断报告','脱敏分享'],'网络探针'],
 ['creative','个性化创作','把想法变成自己的壁纸','壁纸工坊把你的想法做成锁屏壁纸，实时预览，满意了再保存到设备。','❋','打开创作工作台',['壁纸工坊','锁屏样式','导出图片'],'壁纸工坊'],
 ['system','系统管理','系统状态与开关，一屏看清','充电上限、电池健康等系统项目集中管理，每项的适用条件与验证记录都写在功能手册里。','◎','查看系统状态',['充电上限','电池健康','功能手册'],'充电上限'],
 ['backup','数据与安全','动手改之前，先留一份备份','配置先备份、确认可读，再做改动；换设备或试用测试版时，按恢复说明退回原样。','▤','确认备份可读',['备份管理','恢复副本','完整性检查'],'备份管理']
];

export function presentation({e,a,btn,opt,features,stable,beta,available,stableOTA,aurora,catalogCount,logo}){
 const scene = (item,i)=> {
  const [id,label,title,desc,icon,lead,rows,feature]=item;
  const fi=features.findIndex(f=>f.title===feature);
  return {id,label,title,desc,icon,lead,rows,feature,href:fi<0?'/guide/':'/guide/#feature-'+fi,i};
 };
 const all=chapters.map(scene);
 const device=(s,eager=false)=>`<div class="device-stack"><div class="device-shell"><span class="device-btn device-btn-silent" aria-hidden="true"></span><span class="device-btn device-btn-vol-a" aria-hidden="true"></span><span class="device-btn device-btn-vol-b" aria-hidden="true"></span><span class="device-btn device-btn-power" aria-hidden="true"></span><div class="device-bezel"><div class="device-screen"><img class="device-shot" src="/assets/shots/${s.id}.webp" width="720" height="1563" alt="紫序「${e(s.label)}」实机截图" loading="${eager?'eager':'lazy'}" decoding="async"><div class="device-island" aria-hidden="true"></div><small class="device-note">实机截图 · iPhone Air</small></div></div></div></div>`;
 function showroom(id,entries,header){
  const n=entries.length;
  // Pinned scrub stage: the container is ~340svh tall (4 beats) or ~420svh
  // (6 beats). Anchor proxies sit at each beat midpoint's scroll offset,
  // expressed as a percentage of container height so vh/svh differences
  // cancel out: offset% = ((i+.5)/n) * (H-100)/H * 100.
  const H=n>4?380:300;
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
    <div class="showroom-track" data-track>${entries.map((s,i)=>`<article class="showroom-chapter" data-chapter="${i}" data-chapter-label="${e(s.label)}">${opt(String(i+1).padStart(2,'0'),s.label)}<h3>${e(s.title)}</h3><p>${e(s.desc)}</p>${a(s.href,'查看「'+s.feature+'」详情 →','text-link')}</article>`).join('')}</div>
   </div>
   <dialog class="showroom-dialog" aria-label="实机截图放大预览"><div class="showroom-dialog-bar"><p>实机截图 · iPhone Air · 紫序 5.5.0</p><button class="button secondary" type="button" data-showroom-close autofocus>关闭预览</button></div><div data-showroom-dialog-body></div></dialog>
   <div class="showroom-outro">${btn('/downloads/','前往版本下载',true)} ${a('/guide/','浏览完整手册 →','text-link')}</div>
  </section>`;
 }
 const compact=()=>showroom('tour',[all[0],all[2],all[3],all[5]],'能干什么，一屏一屏看清楚。');
 const latestLabel=beta?.tag??stable?.tag??'暂未公开';
 const homeStatus=()=>`<aside class="launch-checkpoints" aria-label="公开版本与 OTA 状态">
   <a href="/downloads/#stable"><span>正式版</span><b>${e(stable?.tag??'待核实')}</b><small>日常使用</small></a>
   <a href="/downloads/?track=beta#beta"><span>测试版</span><b>${e(beta?.tag??'待核实')}</b><small>Aurora 独立通道</small></a>
   <a href="/ota/"><span>OTA 更新</span><b>${available(aurora)||available(stableOTA)?'已有公开推送':'查看当前状态'}</b><small>推送状态持续更新</small></a>
 </aside>`;
 const highlights=[
  ['/#tour-intelligence','intelligence','智能增强','为国行等地区受限机型开启 Apple 智能与 Siri AI 能力'],
  ['/experience/#experience-scenes-connectivity','connectivity','eSIM 与地区','eSIM、地区码等通信能力，集中查看与管理'],
  ['/#features','system',`${catalogCount} 项功能`,'系统管理、个性化、诊断监控与备份恢复，一站全有']
 ];
 const hero=()=>`<div class="launch-hero">
   <div class="launch-ambient" aria-hidden="true"></div><div class="launch-inner">
    <div class="launch-brand"><img src="${logo}" width="62" height="62" alt="" fetchpriority="high"><span>紫序 LilaShift</span></div>
    ${opt('面向 iPhone 与 iPad','独立开源工具箱')}
    <h1>让你的 iPhone，<br>多解锁一点本事。</h1>
    <p>紫序是一款开源的 iOS 能力管理工具：开启受地区限制的 Apple 智能与 eSIM 等能力，管理 ${e(catalogCount)} 项系统功能，还能做网络诊断、个性化创作与配置备份恢复。</p>
    <div class="actions"><span data-liquid-wrapper>${btn('/#download-section','下载紫序',true)}</span>${btn('/#tour','看看能做什么')}</div>
    <div class="launch-caption">正式版 <b>${e(stable?.tag??'待核实')}</b> · 最新公开版本 <b>${e(latestLabel)}</b> · ${e(catalogCount)} 项功能目录</div>
   </div><a class="launch-product" href="/experience/" aria-label="进入版本体验，查看真机实拍">${device(all[0])}<span>探索真机实拍 →</span></a>
   <ul class="launch-highlights">${highlights.map(([href,shot,title,desc])=>`<li><a href="${e(href)}"><span class="hl-thumb" aria-hidden="true"><img src="/assets/shots/${e(shot)}.webp" width="720" height="1563" alt="" loading="lazy" decoding="async"></span><span class="hl-copy"><b>${e(title)}</b><small>${e(desc)}</small></span></a></li>`).join('')}</ul>${homeStatus()}</div>`;
 const experience=()=>`<section class="experience-head mast">${opt('RELEASE EXPERIENCE','LILASHIFT')}<h1>探索紫序的最新版本</h1><p>${e(latestLabel)} · 公开版本展示。画面为 iPhone Air 真机实拍截图，以下内容不代表修改了你的设备。</p><div class="actions">${btn('/downloads/','跳过展示，直接下载',true)}${a('/','返回首页','text-link')}${a('/changelog/','站内版本对比','text-link')}</div></section>${showroom('experience-scenes',all,'六个场景，读懂紫序。')}<section class="section"><h2>正式版与 Aurora 测试版</h2><p>正式版和测试版是不同发布渠道。稳定性、签名、可覆盖安装范围和上架时间都不应相互推断。</p>${homeStatus()}<div class="actions">${btn('/changelog/?track=beta','查看测试版更新记录')}${btn('/help/#install','查看签名安装说明')}</div></section>`;
 return {hero,compact,experience,homeStatus};
}
