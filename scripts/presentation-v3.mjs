// Editorial product explanations. The device art is deliberately schematic, not a screenshot.
const chapters=[
 ['intelligence','智能增强','先看你的设备支持什么','Apple 智能与 Siri 的可用性受设备、系统、地区和服务资格影响。先读兼容条件，不把能力标记当成已可用。','✦','智能能力','设备条件','服务资格','支持说明','Apple 智能'],
 ['connectivity','通信能力','了解 eSIM 与地区条件','把 eSIM 的系统、设备和运营商条件分开核对。示意不会更改地区或激活任何蜂窝服务。','◈','连接能力','机型与系统','运营商支持','地区条件','eSIM 与地区'],
 ['diagnostics','网络与诊断','先定位，再做改变','从网络探针和诊断报告入手分辨连接问题。分享报告前先检查并移除识别信息。','∿','诊断概览','网络观察','问题记录','脱敏再反馈','网络探针'],
 ['creative','个性化创作','把想法变成自己的壁纸','从壁纸工坊预览创作方向，再以产品内支持的格式保存。锁屏效果以设备和系统设置为准。','❋','创作工作台','选择素材','预览样式','导出图片','壁纸工坊'],
 ['system','系统管理','把状态与适用条件放在一起','从功能手册核对系统管理项目的设备条件、风险与验证记录。目录收录不代表所有设备可用。','◎','系统能力','查看当前状态','核对机型条件','阅读风险说明','充电上限'],
 ['backup','数据与安全','重要变化之前，先保留备份','确认备份可读取并留出独立副本。更换设备或试用测试版时，先看恢复边界。','▤','备份概览','区分来源','确认备份可读','保留原始副本','备份管理']
];

export function presentation({e,a,btn,opt,features,stable,beta,available,stableOTA,aurora,catalogCount,logo}){
 const scene = (item,i)=> {
  const [id,label,title,desc,icon,name,x,y,z,feature]=item;
  const fi=features.findIndex(f=>f.title===feature);
  return {id,label,title,desc,icon,name,items:[x,y,z],feature,href:fi<0?'/guide/':'/guide/#feature-'+fi,i};
 };
 const all=chapters.map(scene);
 const device=s=>`<div class="device-shell"><div class="device-screen"><div class="device-top"><img src="${logo}" width="28" height="28" alt=""><span>紫序 LilaShift</span><span class="device-camera" aria-hidden="true"></span></div><div class="device-kicker">功能示意 <b>${String(s.i+1).padStart(2,'0')}</b></div><span class="device-glyph" aria-hidden="true">${e(s.icon)}</span><strong>${e(s.name)}</strong><ul>${s.items.map((x,i)=>`<li><span aria-hidden="true">0${i+1}</span>${e(x)}</li>`).join('')}</ul><small>仅供展示 · 非真机截图</small></div></div>`;
 function showroom(id,entries,header){
  return `<section class="showroom" id="${e(id)}" data-showroom>
   <header class="showroom-intro">${opt('LILASHIFT / PRODUCT TOUR')}<h2>${e(header)}</h2><p>滚动浏览，或直接选择章节。下面是功能示意，不访问设备，也不会执行系统操作。</p></header>
   <div class="showroom-grid">
    <div class="showroom-visual" data-visual>
      <div class="showroom-light" aria-hidden="true"></div>
      <div class="showroom-model" data-swipe-area>${entries.map((s,i)=>`<div class="showroom-screen" data-screen="${i}" ${i?'hidden':''}>${device(s)}</div>`).join('')}</div>
      <p class="showroom-caption" data-showroom-caption>${e(entries[0].label)}</p><div class="showroom-nav"><button class="showroom-step" type="button" data-showroom-prev aria-label="上一章">‹</button><span data-showroom-index>1 / ${entries.length}</span><button class="showroom-step" type="button" data-showroom-next aria-label="下一章">›</button><button class="showroom-zoom" type="button" data-showroom-zoom>放大示意</button><a class="showroom-zoom showroom-learn" data-showroom-link href="${entries[0].href}">查阅条件</a></div>
    </div>
    <div class="showroom-chapters">
      <nav aria-label="产品展示章节" class="showroom-picker">${entries.map((s,i)=>`<a href="#${id}-${s.id}" data-jump="${i}" ${i?'':'aria-current="step"'}>${e(s.label)}</a>`).join('')}</nav>
      ${entries.map((s,i)=>`<article class="showroom-chapter" id="${id}-${s.id}" data-chapter="${i}" data-chapter-label="${e(s.label)}">${opt(String(i+1).padStart(2,'0'),s.label)}<h3>${e(s.title)}</h3><p>${e(s.desc)}</p>${a(s.href,'查看「'+s.feature+'」使用条件 →','text-link')}</article>`).join('')}
    </div>
   </div>
   <dialog class="showroom-dialog" aria-label="功能示意放大预览"><div class="showroom-dialog-bar"><p>功能示意 · 非真机截图</p><button class="button secondary" type="button" data-showroom-close autofocus>关闭预览</button></div><div data-showroom-dialog-body></div></dialog>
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
   </div><a class="launch-product" href="/experience/" aria-label="进入版本体验，查看功能示意">${device(all[0])}<span>探索功能示意 →</span></a>${homeStatus()}</div>`;
 const experience=()=>`<section class="experience-head mast">${opt('RELEASE EXPERIENCE','LILASHIFT')}<h1>探索紫序的最新版本</h1><p>${e(latestLabel)} · 公开版本展示。新版画面使用产品功能示意，以下内容不代表修改了你的设备。</p><div class="actions">${btn('/downloads/','跳过展示，直接下载',true)}${a('/','返回首页','text-link')}${a('/changelog/','站内版本对比','text-link')}</div></section>${showroom('experience-scenes',all,'六个场景，读懂紫序。')}<section class="section"><h2>正式版与 Aurora 测试版</h2><p>正式版和测试版是不同发布渠道。稳定性、签名、可覆盖安装范围和上架时间都不应相互推断。</p>${homeStatus()}<div class="actions">${btn('/changelog/?track=beta','查看测试版更新记录')}${btn('/help/#install','查看签名安装说明')}</div></section>`;
 return {hero,compact,experience,homeStatus};
}
