// Aurora Web 4.0: short synchronized stage and independent chapter pages.
// Screen content is real: iPhone Air captures from the 5.5.0 (55000020)
// device recording and the audited chapter screenshots. Anything that
// is not a real capture is labelled 设计示意 (design mock) on the page.
export function presentation({e,a,btn,opt,features,stable,beta,available,stableOTA,aurora,auroraStable,catalogCount,logo,releaseHref,betaAdvice}){
 const idx = title => features.findIndex(f=>f.title===title);
 const fhref = title => { const i=idx(title); return i<0?'/guide/':'/features/'+i+'/'; };
 const feat = title => features[idx(title)] ?? null;
 const device=(src,label,eager=false,cls='')=>`<div class="device-stack ${cls}"><div class="device-shell"><span class="device-btn device-btn-silent" aria-hidden="true"></span><span class="device-btn device-btn-vol-a" aria-hidden="true"></span><span class="device-btn device-btn-vol-b" aria-hidden="true"></span><span class="device-btn device-btn-power" aria-hidden="true"></span><div class="device-bezel"><div class="device-screen"><img class="device-shot" src="${src}" ${eager?'fetchpriority="high"':''} width="720" height="1564" alt="紫序「${e(label)}」真机截图" loading="${eager?'eager':'lazy'}" decoding="async"><div class="device-island" aria-hidden="true"></div><small class="device-note">真机截图 · iPhone Air</small></div></div></div></div>`;
 const homeStatus=()=>`<aside class="launch-checkpoints" aria-label="公开版本与 OTA 状态">
   <a href="${e(releaseHref(stable))}"><span>正式版</span><b>${e(stable?.tag??'待核实')}</b><small>日常使用</small></a>
   <a href="${e(releaseHref(beta))}"><span>测试版</span><b>${e(beta?.tag??'待核实')}</b><small>${e(betaAdvice().startsWith('较早')?'较早测试版本':'Aurora 独立通道')}</small></a>
   <a href="/ota/"><span>OTA 更新</span><b>${available(auroraStable)?'正式版 '+e(auroraStable.version)+' 已推送':available(aurora)||available(stableOTA)?'已有公开推送':'查看当前状态'}</b><small>${available(auroraStable)?'Aurora Stable 通道':'推送状态持续更新'}</small></a>
 </aside>`;

 /* 01 — flagship hero: staggered devices, normal flow, gentle parallax */
 const hero=()=>`<div class="v5-hero">
   <div class="v5-hero-glow" aria-hidden="true"></div>
   <div class="v5-hero-copy">
    <div class="launch-brand"><img src="/assets/lila-mark-dark.webp" width="62" height="62" alt="" fetchpriority="high"><span>紫序 LilaShift</span></div>
    ${opt('AURORA')}
    <h1>紫序 Aurora<br><span>更多可能，由你掌控。</span></h1>
    <p>智能增强、网络管理、系统工具与个性化创作，一处掌握。</p>
    <div class="actions"><span>${btn(releaseHref(stable),'下载正式版',true)}</span>${btn('/#highlights','探索功能')}</div>
    <div class="launch-caption">正式版 <b>${e(stable?.tag??'待核实')}</b> · ${available(auroraStable)?'OTA 正式通道已推送':'OTA 状态见版本中心'} · 功能目录 ${e(catalogCount)} 项</div>
   </div>
   <div class="v5-hero-devices" data-hero-devices aria-hidden="false">
    <div class="v5-device v5-device-back v5-device-left" data-depth="10">${device('/assets/shots/tab-tools.webp','工具',false)}</div>
    <div class="v5-device v5-device-main" data-depth="4">${device('/assets/shots/tab-home.webp','首页',true)}</div>
    <div class="v5-device v5-device-back v5-device-right" data-depth="16">${device('/assets/shots/tab-studio.webp','个性',false)}</div>
   </div>

 </div>`;

 /* 02 — highlights rail: seven cards, seven compositions */
 const railCard=(cls,tag,title,desc,inner,href)=>`<article class="rail-card ${cls}">${inner}<div class="rail-copy">${opt(tag)}<h3>${e(title)}</h3><p>${e(desc)}</p>${href?a(href,'查看详情 →','text-link'):''}</div></article>`;
 const highlightsRail=()=>`<section class="section v5-act" id="highlights"><div class="section-head">${opt('CORE HIGHLIGHTS')}<h2>核心亮点，先睹为快</h2><p>拖动、滑动或用左右按钮浏览；不想看也可以直接往下滚动跳过。</p></div>
  <div class="rail-wrap">
   <div class="rail" data-rail tabindex="0" role="region" aria-label="核心亮点横向画廊">
    ${railCard('rail-tall','APPLE INTELLIGENCE','Apple Intelligence','为地区受限的机型管理 Apple 智能能力开关，先检测设备条件，再决定开哪些。',`<span class="rail-media"><img src="/assets/shots/intelligence.webp" width="720" height="1563" alt="紫序「仅 AI」与 Apple 智能就绪检查真机界面" loading="lazy" decoding="async"></span>`,fhref('Apple 智能'))}
    ${railCard('rail-icon','SIRI AI','Siri AI','独立的 Siri AI 实验预设与设备端 Siri 能力管理，与其他 AI 项互不干扰。',`<span class="rail-glyph" aria-hidden="true">✦</span>`,fhref('Siri AI 模式'))}
    ${railCard('rail-tall','ESIM & REGION','eSIM 与地区','eSIM、地区码等通信能力集中查看与管理，硬件、系统与运营商条件分开列明。',esimArt(),fhref('eSIM 与地区'))}
    ${railCard('rail-wide','NETWORK HUB','网络中心','订阅、节点、智能路由、DNS 与诊断一处管理；未配置时如实显示为空。',`<span class="rail-media rail-media-wide"><img src="/assets/shots/crop-network.webp" width="720" height="750" alt="紫序网络中心真机截图局部" loading="lazy" decoding="async"></span>`,'/#network')}
    ${railCard('rail-data','SMART ENGINE','紫序智慧引擎','能力指纹、健康评分与故障诊断组成的数据化诊断链路，报告脱敏可分享。',`<span class="rail-data-list" aria-hidden="true"><span>能力指纹</span><span>健康评分</span><span>故障诊断</span><span>智能报告</span></span>`,'/#engine')}
    ${railCard('rail-tall','PERSONALIZATION','个性化创作','壁纸工坊、启动画面与锁屏主题，把想法做成每天看得到的样子。',`<span class="rail-media"><img src="/assets/shots/creative.webp" width="720" height="1563" alt="紫序个性化创作界面真机实拍" loading="lazy" decoding="async"></span>`,'/#create')}
    ${railCard('rail-wide','BACKUP & RESTORE','备份与恢复','动手改之前先备份：记录原值、确认可读，恢复时按可信记录还原。',`<span class="rail-media rail-media-wide"><img src="/assets/shots/crop-profile.webp" width="720" height="750" alt="我的页 · 备份与恢复入口真机实拍（Build 55000020）" loading="lazy" decoding="async"></span>`,'/#security')}
   </div>
   <div class="rail-nav"><button class="icon" type="button" data-rail-prev aria-label="上一组亮点">‹</button><button class="icon" type="button" data-rail-next aria-label="下一组亮点">›</button></div>
  </div></section>`;

 /* 03 — Apple Intelligence & Siri AI: linked tabs, honest demo label */
 const aiTabs=[['Apple 智能','intelligence'],['一键解锁（中国）','intelligence'],['仅开启 AI','intelligence'],['仅 Siri AI 模式','intelligence']];
 const aiSection=()=>`<section class="section v5-act act-ai" id="intelligence"><div class="section-head">${opt('INTELLIGENCE')}<h2>智能，不止一种可能</h2><p>Apple Intelligence 能力管理、一键解锁预设、仅 AI 与 Siri AI 模式——点选切换查看每一项的用途、条件与验证情况。</p><p><span class="badge warn">官网演示</span> 这里只做功能说明联动，不会修改你的设备系统设置，也不会显示伪造的成功提示。</p></div>
  <div class="ai-layout">
   <div class="ai-shot" data-ai-visual><div class="ai-media"><img data-ai-shot="0" src="/assets/shots/tab-home.webp" width="720" height="1564" alt="紫序首页的智能状态概览" loading="lazy" decoding="async"><img data-ai-shot="2" src="/assets/shots/intelligence.webp" width="720" height="1563" alt="紫序「仅 AI」预设及 Apple 智能就绪检查" loading="lazy" decoding="async" aria-hidden="true"></div><small data-ai-caption>真机实拍 · Build 55000020 首页的智能状态概览</small><div class="ai-illustration" data-ai-illustration hidden><span aria-hidden="true">✦</span><strong data-ai-visual-title></strong><small data-ai-visual-note>功能示意 · 无对应真机截图，不代表开启结果</small></div></div>
   <div class="ai-main">
    <div class="tab-row" role="tablist" aria-label="智能增强功能切换">${aiTabs.map(([t],i)=>`<button type="button" role="tab" data-ai-tab="${i}" aria-selected="${i?'false':'true'}">${e(t)}</button>`).join('')}</div>
    ${aiTabs.map(([t],i)=>{const f=feat(t);return `<article class="ai-panel" data-ai-panel="${i}" ${i?'hidden':''}><h3>${e(t)}</h3><p>${e(f?.purpose??'')}</p><dl class="feature-facts"><div><dt>适用条件</dt><dd>${e(f?.conditions??'以 App 内兼容性页读数为准。')}</dd></div><div><dt>验证情况</dt><dd>${e(f?.verification??'未单独真机验证。')}</dd></div></dl><div class="actions">${a(fhref(t),'查看完整条目 →','text-link')}${a('/compatibility/','先核对设备兼容性 →','text-link')}</div></article>`;}).join('')}
    <p class="muted">设备兼容性、地区、系统版本与 Apple 服务资格都会影响实际可用性；能力标记开启不等于功能必然可用。</p>
   </div>
  </div></section>`;

 /* 04 — eSIM & region: full-width light act with SVG link animation */
 const esimItems=[
  ['功能用途','组合 eSIM 与地区能力预设，集中查看并管理 eSIM、地区码等通信能力。'],
  ['硬件要求','需要带真实 eUICC 硬件的机型；无 eUICC 的机型不适用，软件开关不能增加不存在的硬件。'],
  ['系统要求','源码预设对相关条目标注最低系统 iOS 27，地区码与缓存布局须可解析，以 App 内兼容性页读数为准。'],
  ['运营商条件','eSIM 激活与使用还取决于运营商支持与套餐资格，紫序不解除运营商或 Apple 服务侧的限制。'],
  ['实际验证情况','用户真机确认（2026-12-01，限其测试设备及配置）：eSIM 激活成功。其余机型与配置未逐项验证。'],
  ['注意事项','应用前先核对兼容性与原值，并保留修改前备份；读取失败或布局未知时不要强行应用。']];
 const esimSection=()=>`<section class="section v5-act act-esim" id="esim"><div class="section-head">${opt('ESIM & REGION')}<h2>eSIM 与地区能力</h2><p>软件能力、硬件条件与运营商资格分开讲清，先核对，再操作。</p></div>
  <div class="esim-layout">
   <div class="esim-visual">
    <svg viewBox="0 0 320 240" role="img" aria-label="设备、eSIM 与网络连接示意">
     <rect x="118" y="18" width="84" height="170" rx="16" class="esim-phone"/>
     <rect x="128" y="34" width="64" height="120" rx="8" class="esim-screen"/>
     <rect x="36" y="86" width="58" height="44" rx="8" class="esim-chip"/><text x="65" y="112" text-anchor="middle" class="esim-txt">eSIM</text>
     <path d="M94 108 H118" class="esim-link"/><circle cx="106" cy="108" r="3" class="esim-dot"/>
     <path d="M202 108 H236" class="esim-link"/><circle cx="219" cy="108" r="3" class="esim-dot d2"/>
     <g class="esim-arcs"><path d="M244 92a24 24 0 0 1 0 32"/><path d="M256 80a42 42 0 0 1 0 56"/><path d="M268 68a60 60 0 0 1 0 80"/></g>
     <text x="160" y="216" text-anchor="middle" class="esim-txt">设备 · eSIM · 网络与地区</text>
    </svg>
    <small>连接条件示意 · 无同构建的真机 eSIM 结果画面</small>
   </div>
   <div class="esim-main">
    <div class="tab-row" role="tablist" aria-label="eSIM 条件说明切换">${esimItems.map(([t],i)=>`<button type="button" role="tab" data-esim-tab="${i}" aria-selected="${i?'false':'true'}">${e(t)}</button>`).join('')}</div>
    ${esimItems.map(([t,d],i)=>`<article class="esim-panel" data-esim-panel="${i}" ${i?'hidden':''}><h3>${e(t)}</h3><p>${e(d)}</p></article>`).join('')}
    <div class="actions">${a(fhref('eSIM 与地区'),'查看「eSIM 与地区」条目 →','text-link')}${a(fhref('eSIM'),'查看「eSIM」条目 →','text-link')}</div>
   </div>
  </div></section>`;

 /* 05 — network hub: interactive topology, labelled as a schematic */
 const netNodes=[
  ['proxy','代理连接','在 App 内按实际配置建立代理连接；连接状态以 App 读数为准。','状态口径：录屏拍摄时系统 VPN 显示「未设定」，本页不声称已建立连接。'],
  ['nodes','节点管理','导入的节点集中查看与管理，可按订阅分组。','示例结构：订阅分组 → 节点列表（示意，非真实节点）。'],
  ['sub','订阅导入','粘贴本人有权使用的订阅链接导入节点与订阅。','请勿在公开场合分享订阅密钥或完整链接。'],
  ['https','HTTPS 测试','对目标站点做单项 HTTPS 连通测试，定位问题出在哪一段。','示例数据：example.com · TLS 握手完成 · 延迟示意 128ms（示例，非实时检测）。'],
  ['dns','DNS 检测','检查 DNS 解析是否正常、是否被污染或劫持。','示例数据：解析结果与响应时间均为示意，本页不发起真实查询。'],
  ['ip','公网 IP','查看当前网络的公网出口信息。','本页不会读取或展示访客的真实 IP 地址。'],
  ['ai','AI 服务检测','检测 AI 与常用服务的可达性，辅助判断网络限制范围。','示例清单：服务名称与可达状态均为示意数据。'],
  ['log','网络日志','记录网络检测与连接过程，便于复现与反馈问题。','分享日志前请先脱敏：移除地址、账号与密钥。'],
  ['privacy','备份与隐私','网络配置的备份与隐私说明，敏感信息只保存在设备本地。','订阅与节点数据不上传到官网服务器。']];
 const netPos={proxy:[50,16],nodes:[82,30],sub:[86,62],https:[68,86],dns:[32,86],ip:[14,62],ai:[18,30],log:[50,58],privacy:[50,84]};
 const networkSection=()=>`<section class="section v5-act act-net" id="network"><div class="section-head">${opt('NETWORK HUB')}<h2>网络连接与诊断中心</h2><p>深蓝控制台场景里的交互拓扑：点任意节点，看对应功能说明与标注清楚的示例数据。</p><p><span class="badge warn">交互示意</span> 本节是功能结构示意，不会读取你的真实网络、不会发起外部检测，也没有与任何代理建立连接。</p></div>
  <div class="net-layout">
   <div class="net-topo" data-net-topo>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${netNodes.map(([id])=>`<line x1="50" y1="42" x2="${netPos[id][0]}" y2="${netPos[id][1]}"/>`).join('')}</svg>
    <span class="net-core" aria-hidden="true">网络中心</span>
    ${netNodes.map(([id,t],i)=>`<button type="button" class="net-node" data-net-node="${id}" style="left:${netPos[id][0]}%;top:${netPos[id][1]}%" aria-pressed="${i?'false':'true'}">${e(t)}</button>`).join('')}
   </div>
   <div class="net-side">
    <article class="net-panel" data-net-panel aria-live="polite"><h3>${e(netNodes[0][1])}</h3><p>${e(netNodes[0][2])}</p><p class="net-example">${e(netNodes[0][3])}</p></article>
    <div class="net-data" hidden>${netNodes.map(([id,t,d,x])=>`<div data-net-data="${id}" data-title="${e(t)}" data-desc="${e(d)}" data-example="${e(x)}"></div>`).join('')}</div>
    <figure class="net-shot"><img src="/assets/shots/crop-network.webp" width="720" height="750" alt="紫序网络中心真机截图局部：系统 VPN 未设定、订阅与节点为 0" loading="lazy" decoding="async"><figcaption>真机实拍（55000020 录屏）：系统 VPN 未设定，我的订阅 0、节点资料库 0——未配置时如实显示为空。</figcaption></figure>
    <div class="actions">${a(fhref('网络中心'),'查看「网络中心」条目 →','text-link')}${a(fhref('网络探针'),'网络探针条目 →','text-link')}</div>
   </div>
  </div></section>`;

 /* 06 — smart engine: clickable diagnostic flow */
 const flowSteps=[
  ['设备状态','读取设备型号、系统版本、电池与存储等基础状态，先确认读数完整。','设备诊断'],
  ['能力检查','用装置能力指纹核对设备实际具备的能力与限制。','设备能力指纹'],
  ['分析','依赖分析与智慧型故障诊断把现象拆到具体环节。','智能故障诊断'],
  ['报告','生成结构化智能报告，脱敏后可放心分享给开发者。','系统健康评分'],
  ['查看建议','故障翻译器把报错翻成人话，再按建议逐项处理。','修改后验收']];
 const engineSection=()=>`<section class="section v5-act act-engine" id="engine"><div class="section-head">${opt('SMART ENGINE')}<h2>紫序智慧引擎</h2><p>从设备状态到处理建议的五步诊断流程，点任意阶段查看对应真实功能。没有真实统计数据时，这里不编造评分、成功率或性能比例。</p></div>
  <ol class="flow" data-flow>${flowSteps.map(([t,d,f],i)=>`<li><button type="button" data-flow-step="${i}" aria-pressed="${i?'false':'true'}"><b>${e(t)}</b><span>第 ${i+1} 步</span></button></li>`).join('')}</ol>
  ${flowSteps.map(([t,d,f],i)=>`<article class="flow-panel" data-flow-panel="${i}" ${i?'hidden':''}><h3>${e(t)}</h3><p>${e(d)}</p><div class="actions">${a(fhref(f),'查看「'+e(f)+'」条目 →','text-link')}</div></article>`).join('')}
  <div class="engine-strip"><img src="/assets/shots/diagnostics.webp" width="720" height="1563" alt="紫序诊断功能真机实拍" loading="lazy" decoding="async"><div><h3>真实界面，不是效果图</h3><p>诊断、监控与报告页面均来自 iPhone Air 真机实拍；示例流程与实时检测在页面上分开标注。</p>${a('/guide/?category='+encodeURIComponent('E · 诊断与监控')+'#guide','浏览诊断与监控全部功能 →','text-link')}</div></div>
 </section>`;

 /* 07 — system tools: bento grid with local UI close-ups */
 const bento=[
  ['bento-lg','设备信息','型号、系统、CPU 架构、硬件标识、电池与存储，一屏看清。','crop-home.webp','设备诊断'],
  ['','文件浏览器','浏览 App 可达的文件与目录，配合本机 plist 工作区使用。','crop-tools.webp','文件浏览器'],
  ['','实时资源监控','资源占用与实时监控图表，异常先定位再处理。','crop-tools.webp','资源监控'],
  ['bento-lg','IPA 安全审计','本地静态检查 IPA 构成与风险，报告不安装、不执行文件。','crop-tools.webp','IPA 安全审计'],
  ['','DVT 虚拟定位','开发者定位模拟，配对与连接状态在 App 内确认。','crop-home.webp','DVT 开发者定位模拟'],
  ['','MG 控制','浏览 MobileGestalt 键值的高风险进阶工具，只建议查看与恢复。','crop-profile.webp','MG 控制'],
  ['','设备配对','配对档案与设备配对指引，连接前先核对条件。','crop-network.webp','设备配对指引'],
  ['','系统能力管理','充电上限、电池健康等系统项目集中管理，条件逐项写明。','crop-home.webp','系统健康评分']];
 const toolsBento=()=>`<section class="section v5-act act-tools" id="tools"><div class="section-head">${opt('SYSTEM TOOLS')}<h2>系统管理与设备工具</h2><p>通过真机标签页局部了解工具的入口；这些图不是各工具的操作结果。点卡片可打开站内详情。</p></div>
  <div class="bento5">${bento.map(([cls,t,d,img,f])=>`<a class="bento5-card ${cls}" href="${fhref(f)}"><span class="bento5-media"><img src="/assets/shots/${img}" width="720" height="750" alt="紫序相关标签页真机截图局部 · 作为导航参考" loading="lazy" decoding="async"></span><span class="bento5-copy"><b>${e(t)}</b><span>${e(d)}</span></span></a>`).join('')}</div>
  <p class="muted">紫序不能无条件修改所有系统参数；每项功能的适用条件、风险与恢复方法都在详情页写明。</p></section>`;

 /* 08 — personalization gallery: mixed real shots + labelled mocks */
 const createSection=()=>`<section class="section v5-act act-create" id="create"><div class="section-head">${opt('PERSONALIZATION STUDIO')}<h2>个性化创作平台</h2><p>壁纸、启动画面、3D 视差与卡面主题的作品展廊。真机成果与设计示意分开标注，不冒充 App 实际生成结果。</p></div>
  <div class="gallery" data-gallery>
   <figure class="g-item g-real"><img src="/assets/shots/creative.webp" width="720" height="1563" alt="紫序个性页的壁纸工坊入口" loading="lazy" decoding="async"><figcaption><b>壁纸工坊入口</b><span>真机界面 · 未展示导出作品</span>${a(fhref('壁纸工坊'),'查看条目 →','text-link')}</figcaption></figure>
   <figure class="g-item g-real"><img src="/assets/shots/crop-studio.webp" width="720" height="750" alt="紫序个性化中心真机截图局部" loading="lazy" decoding="async"><figcaption><b>个性化中心</b><span>真机实拍 · 含启动画面、亮度写入、壁纸工坊入口</span></figcaption></figure>
   <div class="g-item g-mock g-tilt" data-tilt><div class="tilt-layer l1" aria-hidden="true"></div><div class="tilt-layer l2" aria-hidden="true"></div><div class="tilt-layer l3" aria-hidden="true">3D</div><figcaption><b>裸眼 3D 视差</b><span>设计示意 · 桌面可移动指针感受层次</span></figcaption></div>
   <div class="g-item g-mock g-daynight" data-daynight><div class="dn-half dn-day" aria-hidden="true">昼</div><div class="dn-half dn-night" aria-hidden="true">夜</div><figcaption><b>昼夜双生</b><span>设计示意</span><button class="button secondary" type="button" data-dn-toggle aria-pressed="false">切换到夜景</button></figcaption></div>
   <div class="g-item g-mock g-xray"><div class="xray-layer" aria-hidden="true"></div><figcaption><b>X-Ray 透明效果</b><span>设计示意 · 透明层与背景对比</span></figcaption></div>
   <div class="g-item g-mock g-wallet"><div class="wallet-stack" aria-hidden="true"><span></span><span></span><span></span></div><figcaption><b>Wallet 卡面</b><span>设计示意 · 卡片堆叠</span></figcaption></div>
   <div class="g-item g-mock g-particles"><div class="particles" aria-hidden="true">${'<i></i>'.repeat(14)}</div><figcaption><b>粒子流光</b><span>设计示意 · 局部轻量动画</span></figcaption></div>
   <figure class="g-item g-real"><img src="/assets/shots/tab-studio.webp" width="720" height="1564" alt="紫序个性标签页真机截图" loading="lazy" decoding="async"><figcaption><b>创作工具全景</b><span>真机实拍 · 个性标签页</span>${a(fhref('视频海报帧导出'),'影片转帧导出条目 →','text-link')}</figcaption></figure>
  </div></section>`;

 /* 09 — security, backup & restore: honest flow */
 const secSteps=['记录当前状态','检查备份','用户确认','恢复操作','验证结果'];
 const securitySection=()=>`<section class="section v5-act act-security" id="security"><div class="section-head">${opt('SECURITY & DATA')}<h2>安全审计、数据备份与恢复</h2><p>先记录、再确认、后恢复、终验证。不宣传绝对安全或永久可恢复；恢复能力以 App 实际验证情况为准。</p></div>
  <ol class="sec-flow">${secSteps.map((t,i)=>`<li><b>${i+1}</b><span>${e(t)}</span></li>`).join('')}</ol>
  <div class="sec-layout">
   <figure class="sec-shot"><img src="/assets/shots/tab-profile.webp" width="720" height="1564" alt="紫序我的页中备份、智慧还原引擎和恢复入口" loading="lazy" decoding="async"><figcaption>真机实拍 · Build 55000020 的入口，不代表还原成功</figcaption></figure>
   <div class="grid two">
    ${[['备份管理','升级、换设备或续签之前，先导出配置备份并保留独立副本。'],['智慧还原引擎','按可信记录恢复原值；恢复记录原值不等于恢复出厂。'],['已修改的值','每一处改动都有记录，核对差异后再决定保留还是还原。'],['IPA 安全审计','静态分析先看清包内构成，审计不等于保证软件无风险。']].map(([t,d])=>`<article class="card"><h3>${e(t)}</h3><p>${e(d)}</p>${a(fhref(t),'查看条目 →','text-link')}</article>`).join('')}
   </div>
  </div>
  <p class="muted">涉及修改系统的功能都有风险与前置条件：不支持、读取失败或校验不通过时应停止操作，并保留原包与备份。</p></section>`;

 /* 10 — five-tab interactive app preview (user-driven, skippable) */
 const tabs=[
  ['home','首页','设备概览、智能状态总览与最近修改记录，打开就知道设备现在什么样。',['设备型号、系统版本、CPU 架构与硬件标识','电池状态、存储空间、网络与配对状态','一键解锁、仅 AI、App 启动画面、恢复']],
  ['tools','工具','诊断、审计、定位与系统能力工具集中一页，按问题找工具。',['eSIM 与地区、紫序智慧引擎、SafePatch 模拟器（工具目录）','装置能力指纹、智慧型故障诊断、IPA 安全审计','文件浏览器、资源监控、本机 plist 工作区、MG 控制']],
  ['network','网络','系统 VPN 状态、订阅与节点、网络检测工具目录。',['录屏拍摄时：系统 VPN 未设定','我的订阅 0 · 节点资料库 0（未配置如实显示）','HTTPS 测试、DNS 检测、公网 IP、网络日志']],
  ['studio','个性','个性化中心与全部创作工具：壁纸、启动画面、3D 视差与卡面。',['App 启动画面、屏幕亮度写入、壁纸工坊','裸眼 3D 视差、AI 抠图壁纸、粒子流光','Wallet 卡面、锁屏密码键盘主题']],
  ['profile','我的','版本与更新、备份恢复、已修改的值与设置都在这里收尾。',['版本卡 5.5.0 (55000020)','软件更新、智慧还原引擎、备份与恢复','关于紫序 Aurora、GitHub 仓库、Telegram 更新频道']]];
 const tabFeature={home:'设备诊断',tools:'IPA 安全审计',network:'网络中心',studio:'壁纸工坊',profile:'备份管理'};
 const tabsPreview=(withVideo=true)=>`<section class="section v5-act act-preview" id="app-preview"><div class="section-head">${opt('APP TOUR')}<h2>五大原生界面，点着看</h2><p>这是可主动操作的产品预览：点底部导航或左右滑动查看 iPhone Air · Build 55000020 真机界面。</p></div>
  <div class="preview-layout" data-app-tour data-active="home">
   <div class="preview-device">
    ${device('/assets/shots/tab-home.webp','首页',false)}
    <div class="preview-tabs" role="tablist" aria-label="App 五大导航预览">${tabs.map(([id,t],i)=>`<button type="button" role="tab" data-preview-tab="${id}" data-shot="/assets/shots/tab-${id}.webp" aria-selected="${i?'false':'true'}">${e(t)}</button>`).join('')}</div>
    <button class="button secondary" type="button" data-preview-zoom>全屏预览</button>
   </div>
   <div class="preview-side"><div class="preview-panels">
    ${tabs.map(([id,t,d,rows],i)=>`<article class="preview-panel" data-preview-panel="${id}" ${i?'hidden':''}><h3>${e(t)}</h3><p>${e(d)}</p><ul>${rows.map(r=>`<li>${e(r)}</li>`).join('')}</ul>${a(fhref(tabFeature[id]),'对应功能详情 →','text-link')}</article>`).join('')}</div>
    <div class="actions">
     ${a(withVideo?'/guide/':'/experience/#app-preview',withVideo?'查看官网功能手册 →':'打开完整 App 体验 →','text-link')}
     <button class="button secondary" type="button" data-copy="https://fafa888.uk${withVideo?'/experience/':'/'}#app-preview">复制分享链接</button>
     ${a('/#versions','跳过预览，看版本与更新 ↓','text-link')}
    </div>
${withVideo?`<figure class="preview-video"><video data-lazy-video controls muted loop playsinline preload="none" poster="/assets/app-preview-poster.jpg" width="720" height="1564" aria-label="紫序 5.5.0 真机录屏精简版"><source data-src="/assets/app-preview.webm" type="video/webm"><source data-src="/assets/app-preview.mp4" type="video/mp4"></video><figcaption>真机录屏精简版（7.5 秒）· Build 55000020 · 离开视口即暂停</figcaption></figure>`:''}
   </div>
  </div>
  <dialog class="preview-dialog" data-preview-dialog aria-label="真机截图全屏预览"><div class="showroom-dialog-bar"><p data-preview-dialog-title>真机截图 · iPhone Air · 紫序 5.5.0</p><button class="button secondary" type="button" data-preview-close autofocus>关闭预览</button></div><div data-preview-dialog-body></div></dialog>
 </section>`;

 const scenes=[
  ['brand','01 · 品牌','紫序 LilaShift','熟悉的紫序标志，打开面向 iPhone 与 iPad 的独立工具箱。','/assets/lila-icon.webp','/about/','246 170 234'],
  ['aurora','02 · 旗舰','Aurora','从设备概览出发，连接系统能力、网络管理和创作工具。','tab-home.webp','/experience/#app-preview','160 137 255'],
  ['intelligence','03 · 智能','智能增强','先核对机型、系统与地区，再查看 Apple Intelligence 和各独立预设。','intelligence.webp','/experience/#intelligence','199 108 240'],
  ['esim','04 · 通信','eSIM 与地区','分别查看设备硬件、系统与运营商条件。软件不能替代 eUICC。',null,'/experience/#esim','76 192 176'],
  ['network','05 · 连接','网络中心','订阅、节点与网络探针集中管理；拍摄时系统 VPN 未设定。','tab-network.webp','/experience/#network','98 144 251'],
  ['create','06 · 创作','个性化','在壁纸工坊、启动画面和锁屏工具里，找到自己的风格。','tab-studio.webp','/experience/#create','229 128 159'],
  ['engine','07 · 诊断','紫序智慧引擎','沿设备状态、能力检查、分析和建议，逐步定位问题。','diagnostics.webp','/experience/#engine','249 164 104'],
  ['security','08 · 数据','备份与恢复','重要改动前留存备份，恢复后再核对真实结果。','tab-profile.webp','/experience/#security','114 208 184']
 ];
 const esimArt=()=>`<div class="esim-card-art"><span aria-hidden="true">eSIM</span><small>条件示意 · 不展示激活结果</small></div>`;
 const story=()=>`<section class="section story" aria-labelledby="story-title">
 <div class="section-head">${opt('THE AURORA STORY')}<h2 id="story-title">从紫序，到 Aurora</h2><p>滚动或选择章节。依次看见产品的八个侧面。</p></div>
 <div class="story-run" data-story><div class="story-stage" data-story-stage tabindex="-1">
  <div class="story-scenes" role="region" aria-label="Aurora 八个章节" tabindex="0">
  ${scenes.map(([id,k,t,d,src,href,tone],i)=>`<article id="${id}" class="story-scene" data-scene="${id}" style="--scene-light:${tone}">
    <div class="story-copy">${opt(k)}<h3>${t}</h3><p>${d}</p>${a(href,'浏览章节详情 →','text-link')}</div>
    <div class="story-art">${id==='esim'?esimArt():i?device('/assets/shots/'+src,id==='security'?'我的 · 备份与恢复入口':id==='intelligence'?'仅 AI · 功能界面':t):`<img class="story-logo" src="${src}" width="256" height="256" alt="紫序原品牌标志" loading="lazy" decoding="async">`}</div>
   </article>`).join('')}
   </div>
   <nav class="story-nav" aria-label="选择展示章节" hidden><p data-story-progress></p><ol>${scenes.map(([id,k,t],i)=>`<li><a href="#${id}" aria-label="第 ${i+1} 章：${t}">${String(i+1).padStart(2,'0')}</a></li>`).join('')}</ol></nav>
 </div></div></section>`;
 const experience=()=>`<section class="experience-head mast">${opt('APP EXPERIENCE','LILASHIFT')}<h1>亲手看一遍紫序。</h1><p>iPhone Air · Build 55000020 真机素材。页面不会修改设备，也不会把设计示意当作真机结果。</p><div class="actions">${btn('/downloads/','获取正式版',true)}${a('/guide/','浏览全部功能','text-link')}</div></section>${tabsPreview(true)}
 <nav class="section chapter-links" aria-label="功能专题">${[['intelligence','智能增强'],['esim','eSIM'],['network','网络'],['create','个性化'],['engine','智慧引擎'],['tools','系统工具'],['security','备份与审计']].map(([id,t])=>a('#'+id,t,'button secondary')).join('')}</nav>
 ${aiSection()}${esimSection()}${networkSection()}${createSection()}${engineSection()}${toolsBento()}${securitySection()}
 <section class="section"><h2>选择发布轨道</h2><p>${e(betaAdvice())}</p>${homeStatus()}<div class="actions">${btn('/changelog/','阅读站内更新记录')}${btn('/help/#install','签名安装说明')}</div></section>`;
 return {hero,highlightsRail,story,aiSection,esimSection,networkSection,engineSection,toolsBento,createSection,securitySection,tabsPreview,homeStatus,experience};
}
