// Aurora Web 4.1 — Editorial Product Story.
// One real screenshot + one explanation + one detail entry per module,
// in normal document flow. No sticky stage, no horizontal gallery,
// no tab-controlled device frame, no scroll scrubbing. Images leave
// with the scroll; the next module arrives on its own.
export function presentation({e,a,btn,opt,features,stable,beta,available,stableOTA,aurora,auroraStable,catalogCount,logo,releaseHref,betaAdvice}){
 const idx = title => features.findIndex(f=>f.title===title);
 const fhref = title => { const i=idx(title); return i<0?'/guide/':'/features/'+i+'/'; };
 const srcset=src=>` srcset="${src.replace('/assets/shots/','/assets/shots/360/')} 360w, ${src} 720w" sizes="(max-width:860px) 78vw, 400px"`;
 const dims={ 'crop-home.webp':[720,600],'crop-profile.webp':[720,600],'crop-network.webp':[720,750],'crop-tools.webp':[720,750],'crop-studio.webp':[720,750] };
 const shot=(file,alt,eager=false)=>{
   const src='/assets/shots/'+file; const [w,h]=dims[file]??[720,1564];
   return `<figure class="story-figure${h<1000?' crop':''}"><button class="story-zoom" type="button" data-lightbox data-full="${src}" data-caption="${e(alt)}" aria-label="全屏查看：${e(alt)}"><img src="${src}"${srcset(src)} width="${w}" height="${h}" alt="${e(alt)}" loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high"':''} decoding="async"></button><figcaption>${e(alt)} · 点击图片可全屏查看</figcaption></figure>`;
 };
 // module: [id, no, eyebrow, title, lead, detail, abilities[], imgFile, imgAlt, href, linkLabel]
 const storyModule=(m,i)=>{
   const [id,no,eyebrow,title,lead,detail,abilities,img,alt,href,label]=m;
   const flip=i%2===1;
   return `<section class="story-module tone-${i%3}${flip?' flip':''}" id="${id}" data-story-module="${id}">
    <div class="story-inner">
     <div class="story-media">${shot(img,alt)}</div>
     <div class="story-copy">
      <p class="story-no">${no} <span>/</span> ${e(eyebrow)}</p>
      <h2>${e(title)}</h2>
      <p class="story-lead">${e(lead)}</p>
      <p>${e(detail)}</p>
      <ul class="story-points">${abilities.map(x=>`<li>${e(x)}</li>`).join('')}</ul>
      <p>${a(href,label??'查看详情 →','text-link')}</p>
     </div>
    </div>
   </section>`;
 };
 const themes=[
  ['intelligence','02','APPLE INTELLIGENCE','智能增强','Apple 智能与 Siri AI，先核对条件，再决定开哪些。',
   '一键解锁、仅 AI 与 Siri AI 模式彼此独立。机型、系统、地区与 Apple 服务资格都会影响实际可用性，能力标记开启不等于功能必然可用。',
   ['Apple Intelligence 就绪检查','仅 AI / Siri AI 独立预设','条件与验证情况逐项写明'],
   'intelligence.webp','紫序「仅 AI」预设与 Apple 智能就绪检查真机截图',fhref('Apple 智能'),'了解智能增强 →'],
  ['network','03','NETWORK HUB','网络中心','订阅、节点、智能路由、DNS 与诊断，一处管理。',
   '未配置时如实显示为空：录屏拍摄时系统 VPN 未设定、订阅与节点为 0，本站不声称已建立代理连接，也不展示虚构的实时延迟。',
   ['订阅与节点资料库','HTTPS / DNS / 公网 IP 检测工具','网络日志，分享前先脱敏'],
   'connectivity.webp','紫序网络中心真机截图：系统 VPN 未设定，订阅与节点为 0',fhref('网络中心'),'了解网络中心 →'],
  ['esim','04','ESIM & REGION','eSIM 与地区','软件能力、硬件条件与运营商资格，分开讲清。',
   'eSIM 需要带真实 eUICC 硬件的机型，软件开关不能增加不存在的硬件；激活还取决于运营商支持与套餐资格。图中为首页快捷入口，含「eSIM 与地区」入口。',
   ['eSIM 与地区码集中查看','硬件 / 系统 / 运营商条件分列','应用前核对原值并备份'],
   'system.webp','紫序首页真机截图，快捷功能含「eSIM 与地区」入口',fhref('eSIM 与地区'),'了解通信能力 →'],
  ['tools','05','SYSTEM TOOLS','系统工具','诊断、审计、定位与系统能力工具，按问题找工具。',
   '紫序不能无条件修改所有系统参数；每项功能的适用条件、风险与恢复方法都在详情页写明，不支持或读取失败时应停止操作。',
   ['IPA 安全审计（本地静态检查）','设备诊断与资源监控','文件浏览器与 MG 控制'],
   'backup.webp','紫序工具页真机截图：智慧引擎、系统备份与设备诊断入口',fhref('IPA 安全审计'),'了解系统工具 →'],
  ['create','06','PERSONALIZATION','个性化创作','壁纸、启动画面、3D 视差与卡面主题，把想法做成每天看得到的样子。',
   '壁纸工坊、App 启动画面、锁屏主题等创作工具集中在个性页。图中为真机界面，未展示导出作品，不冒充 App 实际生成结果。',
   ['壁纸工坊与 AI 抠图壁纸','启动画面与锁屏密码键盘主题','裸眼 3D 视差与粒子流光'],
   'creative.webp','紫序个性页真机截图：壁纸工坊与创作工具入口',fhref('壁纸工坊'),'了解个性化创作 →'],
  ['engine','07','SMART ENGINE','紫序智慧引擎','从设备状态到处理建议的五步诊断，逐步定位问题。',
   '能力指纹、健康评分与故障诊断组成数据化诊断链路。没有真实统计数据时，这里不编造评分、成功率或性能比例；图中评分为该设备当次真机读数。',
   ['设备能力指纹与健康评分','智慧型故障诊断与故障翻译','结构化智能报告，脱敏可分享'],
   'diagnostics.webp','紫序智慧引擎真机截图：能力指纹、故障诊断与健康评分',fhref('智能故障诊断'),'了解智慧引擎 →'],
  ['security','08','SECURITY & DATA','数据备份与恢复','先记录、再确认、后恢复、终验证。',
   '动手改之前先备份：记录原值、确认可读，恢复时按可信记录还原。不宣传绝对安全或永久可恢复，恢复能力以 App 实际验证情况为准。',
   ['备份管理与独立副本','智慧还原引擎与已修改的值','恢复后核对真实结果'],
   'crop-profile.webp','紫序我的页局部真机截图：软件更新、智慧还原引擎与备份入口','/help/#recovery','了解备份与恢复 →'],
 ];
 const five=[
  ['tab-home','01','HOME','首页','设备概览与智能状态，打开就知道设备现在什么样。',
   '设备型号、系统版本、电池与存储、网络与配对状态一屏看清，还有一键解锁、仅 AI 等快捷入口与最近修改记录。',
   ['设备概览与智能状态总览','快捷功能与最近修改'],
   'crop-home.webp','紫序首页设备概览局部真机截图',fhref('设备诊断'),'对应功能详情 →'],
  ['tab-tools','02','TOOLS','工具','全部工具集中一页，按问题找工具。',
   '装置能力指纹、智慧型故障诊断、IPA 安全审计、文件浏览器、资源监控与 MG 控制都在这里。',
   ['诊断与审计工具目录','系统能力管理入口'],
   'crop-tools.webp','紫序工具页局部真机截图：修改后验收、故障诊断与设备诊断',fhref('IPA 安全审计'),'对应功能详情 →'],
  ['tab-network','03','NETWORK','网络','系统 VPN 状态、订阅与节点、网络检测工具目录。',
   '拍摄时系统 VPN 未设定、订阅与节点为 0，未配置如实显示；HTTPS 测试、DNS 检测、公网 IP 与网络日志在检测工具区。',
   ['订阅与节点资料库','网络检测工具目录'],
   'crop-network.webp','紫序网络中心局部真机截图：系统 VPN 未设定',fhref('网络中心'),'对应功能详情 →'],
  ['tab-studio','04','STUDIO','个性','个性化中心与全部创作工具。',
   'App 启动画面、屏幕亮度写入、壁纸工坊、裸眼 3D 视差、Wallet 卡面与锁屏主题。',
   ['个性化中心入口','创作工具全景'],
   'crop-studio.webp','紫序个性页局部真机截图：个性化中心与壁纸工坊入口',fhref('壁纸工坊'),'对应功能详情 →'],
  ['tab-profile','05','PROFILE','我的','版本与更新、备份恢复与设置，在这里收尾。',
   '版本卡、软件更新、智慧还原引擎、备份与恢复、已修改的值，以及关于紫序与官方更新频道入口。',
   ['版本与软件更新','备份、恢复与已修改的值'],
   'tab-profile.webp','紫序我的页真机截图（iPhone Air · Build 55000020）',fhref('备份管理'),'对应功能详情 →'],
 ];
 const homeStatus=()=>`<aside class="launch-checkpoints" aria-label="公开版本与 OTA 状态">
   <a href="${e(releaseHref(stable))}"><span>正式版</span><b>${e(stable?.tag??'待核实')}</b><small>日常使用</small></a>
   <a href="${e(releaseHref(beta))}"><span>测试版</span><b>${e(beta?.tag??'待核实')}</b><small>${e(betaAdvice().startsWith('较早')?'较早测试版本':'Aurora 独立通道')}</small></a>
   <a href="/ota/"><span>OTA 更新</span><b>${available(auroraStable)?'正式版 '+e(auroraStable.version)+' 已推送':available(aurora)||available(stableOTA)?'已有公开推送':'查看当前状态'}</b><small>${available(auroraStable)?'Aurora Stable 通道':'推送状态持续更新'}</small></a>
 </aside>`;
 const hero=()=>`<section class="story-hero" id="brand"><span id="aurora"></span><span id="highlights"></span>
   <div class="story-hero-grid">
    <div class="story-hero-copy">
     <p class="hero-pill">紫序 Aurora · iOS 增强工具</p>
     <h1>紫序，让 iPhone<br>拥有<span>更多可能</span>。</h1>
     <p class="story-lead">智能增强、网络管理、系统工具与个性化创作，让你的 iPhone 拥有更强大的能力。</p>
     <div class="actions"><span>${btn(releaseHref(stable),'下载紫序',true)}</span>${btn('/guide/','了解全部功能 →')}</div>
     <div class="launch-caption">正式版 <b>${e(stable?.tag??'待核实')}</b> · ${available(auroraStable)?'OTA 正式通道已推送':'OTA 状态见版本中心'} · 功能目录 ${e(catalogCount)} 项</div>
    </div>
    <div class="story-hero-media">${shot('tab-home.webp','紫序首页真机截图（iPhone Air · Build 55000020）',true)}</div>
   </div>
 </section>`;
 const themeModules=()=>themes.map(storyModule).join('');
 const fiveModules=(startTone=7)=>`<section class="story-five" id="app-preview">
   <div class="story-five-head"><p class="story-no">09 <span>/</span> APP TOUR</p><h2>五大界面，一页一页看</h2>
   <p>首页、工具、网络、个性、我的——五个独立模块，各自一张真机截图，随页面自然向下阅读。</p>
   <nav class="story-five-nav" aria-label="五大界面快速跳转">${five.map(([id,, ,t])=>`<a href="#${id}">${e(t)}</a>`).join('')}</nav></div>
   ${five.map((m,i)=>storyModule(m,startTone+i)).join('')}
 </section>`;
 const lightbox=()=>`<dialog class="lightbox" data-lightbox-dialog aria-label="图片全屏预览">
   <div class="lightbox-bar"><p data-lightbox-caption></p><button class="button secondary" type="button" data-lightbox-close autofocus>关闭</button></div>
   <div class="lightbox-stage" data-lightbox-stage><img data-lightbox-img alt=""></div>
   <p class="lightbox-hint">双指缩放 · 拖动查看 · ESC 关闭</p>
 </dialog>`;
 const videoBlock=()=>`<section class="story-module tone-1" id="video"><div class="story-inner">
   <div class="story-media"><figure class="story-figure"><video data-lazy-video controls muted loop playsinline preload="none" poster="/assets/app-preview-poster.jpg" width="720" height="1564" aria-label="紫序 5.5.0 真机录屏精简版"><source data-src="/assets/app-preview.webm" type="video/webm"><source data-src="/assets/app-preview.mp4" type="video/mp4"></video><figcaption>真机录屏精简版（7.5 秒）· Build 55000020</figcaption></figure></div>
   <div class="story-copy"><p class="story-no">VIDEO <span>/</span> 真机录屏</p><h2>真机画面，不加修饰</h2>
   <p class="story-lead">录屏来自 iPhone Air · Build 55000020。</p>
   <p>拍摄时系统 VPN 未设定、订阅与节点为 0，画面如实保留。视频离开视口自动暂停，减少动态模式下不自动播放。</p>
   <p>${a('/downloads/','获取正式版 →','text-link')}</p></div>
 </div></section>`;
 const experience=()=>`<section class="experience-head mast">${opt('APP EXPERIENCE','LILASHIFT')}<h1>一页一页，看一遍紫序。</h1><p>iPhone Air · Build 55000020 真机素材。页面不会修改设备，也不会把设计示意当作真机结果。</p><div class="actions">${btn('/downloads/','获取正式版',true)}${a('/guide/','浏览全部功能','text-link')}</div></section>
 <nav class="section chapter-links" aria-label="功能专题">${[['intelligence','智能增强'],['network','网络'],['esim','eSIM'],['tools','系统工具'],['create','个性化'],['engine','智慧引擎'],['security','备份与恢复'],['app-preview','五大界面']].map(([id,t])=>a('#'+id,t,'button secondary')).join('')}</nav>
 ${themeModules()}${fiveModules()}${videoBlock()}
 <section class="section"><h2>选择发布轨道</h2><p>${e(betaAdvice())}</p>${homeStatus()}<div class="actions">${btn('/changelog/','阅读站内更新记录')}${btn('/help/#install','签名安装说明')}</div></section>${lightbox()}`;
 return {hero,themeModules,fiveModules,lightbox,homeStatus,experience};
}
