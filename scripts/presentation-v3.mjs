// Editorial product explanations. The device frame is drawn by the site;
// the screen content is a real screenshot captured on an iPhone Air (5.5.0).
const chapters=[
 ['intelligence','智能增强','先看你的设备支持什么','Apple 智能与 Siri 的可用性受设备、系统、地区和服务资格影响。先读兼容条件，不把能力标记当成已可用。','✦','探索设备能力',['Apple 智能','Siri','写作工具'],'Apple 智能'],
 ['connectivity','通信能力','了解 eSIM 与地区条件','把 eSIM 的系统、设备和运营商条件分开核对。示意不会更改地区或激活任何蜂窝服务。','◈','核对连接条件',['eSIM','蜂窝网络','地区支持'],'eSIM 与地区'],
 ['diagnostics','网络与诊断','先定位，再做改变','从网络探针和诊断报告入手分辨连接问题。分享报告前先检查并移除识别信息。','∿','运行网络探针',['网络探针','诊断报告','脱敏分享'],'网络探针'],
 ['creative','个性化创作','把想法变成自己的壁纸','从壁纸工坊预览创作方向，再以产品内支持的格式保存。锁屏效果以设备和系统设置为准。','❋','打开创作工作台',['壁纸工坊','锁屏样式','导出图片'],'壁纸工坊'],
 ['system','系统管理','把状态与适用条件放在一起','从功能手册核对系统管理项目的设备条件、风险与验证记录。目录收录不代表所有设备可用。','◎','查看系统状态',['充电上限','电池健康','功能手册'],'充电上限'],
 ['backup','数据与安全','重要变化之前，先保留备份','确认备份可读取并留出独立副本。更换设备或试用测试版时，先看恢复边界。','▤','确认备份可读',['备份管理','恢复副本','完整性检查'],'备份管理']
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
    <div class="stage-intro-copy">${opt('EXPLORE LILASHIFT')}<h2>${e(header)}</h2><p>滚动浏览，或直接选择章节。屏内为 iPhone Air 上的真机实拍截图；本站不访问你的设备，也不会执行系统操作。</p></div>
    <p class="stage-closing"><strong>更多可能，尽在掌握。</strong><span>继续向下，逐项核对每个场景的条件与记录。</span></p>
    <span class="stage-arrow" aria-hidden="true">↓</span>
   </div>
   <div class="scrub" data-scrub-zone style="--sh:${H}">
    ${entries.map((s,i)=>`<span class="scrub-anchor" id="${id}-${s.id}" data-anchor="${i}" style="top:${anchorTop(i)}%" aria-hidden="true"></span>`).join('')}
    <div class="scrub-stage">
     <div class="stage-brandrow"><span class="stage-brand"><img src="${logo}" width="22" height="22" alt="">紫序 LilaShift</span><span class="stage-tag">真机实拍 · iPhone Air</span></div>
     <div class="scrub-copies">${entries.map((s,i)=>`<div class="scrub-copy" data-beat-copy="${i}">${opt(String(i+1).padStart(2,'0'),s.label)}<h3>${e(s.title)}</h3><p>${e(s.desc)}</p>${a(s.href,'查看「'+s.feature+'」使用条件 →','text-link')}</div>`).join('')}</div>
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
    <div class="showroom-track" data-track>${entries.map((s,i)=>`<article class="showroom-chapter" data-chapter="${i}" data-chapter-label="${e(s.label)}">${opt(String(i+1).padStart(2,'0'),s.label)}<h3>${e(s.title)}</h3><p>${e(s.desc)}</p>${a(s.href,'查看「'+s.feature+'」使用条件 →','text-link')}</article>`).join('')}</div>
   </div>
   <dialog class="showroom-dialog" aria-label="实机截图放大预览"><div class="showroom-dialog-bar"><p>实机截图 · iPhone Air · 紫序 5.5.0</p><button class="button secondary" type="button" data-showroom-close autofocus>关闭预览</button></div><div data-showroom-dialog-body></div></dialog>
   <div class="showroom-outro">${btn('/downloads/','前往版本下载',true)} ${a('/guide/','浏览完整手册 →','text-link')}</div>
  </section>`;
 }
 const compact=()=>showroom('tour',[all[0],all[2],all[3],all[5]],'每一项能力，都清晰可见。');
 const latestLabel=beta?.tag??stable?.tag??'暂未公开';
 const homeStatus=()=>`<aside class="launch-checkpoints" aria-label="公开版本与 OTA 状态">
   <a href="/downloads/#stable"><span>正式版</span><b>${e(stable?.tag??'待核实')}</b><small>日常使用</small></a>
   <a href="/downloads/?track=beta#beta"><span>测试版</span><b>${e(beta?.tag??'待核实')}</b><small>Aurora 独立通道</small></a>
   <a href="/ota/"><span>OTA 更新</span><b>${available(aurora)||available(stableOTA)?'已核验公开推送':'查看当前状态'}</b><small>清单与下载包分别校验</small></a>
 </aside>`;
 const hero=()=>`<div class="launch-hero">
   <div class="launch-ambient" aria-hidden="true"></div><div class="launch-inner">
    <div class="launch-brand"><img src="${logo}" width="62" height="62" alt="" fetchpriority="high"><span>紫序 LilaShift</span></div>
    ${opt('面向 iPhone 与 iPad','独立开源工具箱')}
    <h1>看清设备能力，<br>再决定怎么用。</h1>
    <p>从系统状态与网络诊断，到个性化创作、配置备份和恢复。先了解所用设备的条件，再选择适合你的工具。</p>
    <div class="actions"><span data-liquid-wrapper>${btn('/downloads/#stable','获取正式版',true)}</span>${btn('/downloads/?track=beta#beta','体验测试版')}${a('/experience/','探索最新版本 →','text-link')}</div>
    <div class="launch-caption">最新公开版本 <b>${e(latestLabel)}</b> · ${e(catalogCount)} 项目录记录</div>
   </div><a class="launch-product" href="/experience/" aria-label="进入版本体验，查看真机实拍">${device(all[0])}<span>探索真机实拍 →</span></a>${homeStatus()}</div>`;
 const experience=()=>`<section class="experience-head mast">${opt('RELEASE EXPERIENCE','LILASHIFT')}<h1>探索紫序的最新版本</h1><p>${e(latestLabel)} · 公开版本展示。画面为 iPhone Air 真机实拍截图，以下内容不代表修改了你的设备。</p><div class="actions">${btn('/downloads/','跳过展示，直接下载',true)}${a('/','返回首页','text-link')}${a('/changelog/','站内版本对比','text-link')}</div></section>${showroom('experience-scenes',all,'六个场景，读懂紫序。')}<section class="section"><h2>正式版与 Aurora 测试版</h2><p>正式版和测试版是不同发布渠道。稳定性、签名、可覆盖安装范围和上架时间都不应相互推断。</p>${homeStatus()}<div class="actions">${btn('/changelog/?track=beta','查看测试版更新记录')}${btn('/help/#install','查看签名安装说明')}</div></section>`;
 return {hero,compact,experience,homeStatus};
}
