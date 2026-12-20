const paths={
  arrow:'M4 12h16m-7-7 7 7-7 7',out:'M5 19 19 5M6 5h13v13',down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  computer:'M3 4h18v13H3ZM1 20h22M9 17l-1 3m7-3 1 3',certificate:'M14 16H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7M6 7h8M6 11h4M20 14a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM14 17v5l2.5-1.6L19 22v-5',
  menu:'M3 8h18M3 16h18',close:'m6 6 12 12M6 18 18 6',zoom:'M19 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2.5 6.5L22 22M8 10h6m-3-3v6',
  play:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM10 8l6 4-6 4Z',
  ai:'M10 4c0 6-3 9-8 9 5 0 8 3 8 9 0-6 3-9 8-9-5 0-8-3-8-9ZM19 1v7m-3.5-3.5h7',
  sim:'M5 3h9l5 5v13H5ZM9 10h6v7H9Zm3 0v7m-3-4h6',
  photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 16l5-5 4 4 3-3 6 6M16 8h.1',
  wifi:'M2 8q10-9 20 0M5 12q7-7 14 0M8 16q4-4 8 0M12 20v-.2',
  pulse:'M2 12h5l3-9 4 18 3-9h5',backup:'M5 5a9 9 0 1 1-2 10m0-13v6h6m3-1v6l4 2',
  shield:'M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6',box:'M4 7l8-4 8 4v10l-8 4-8-4ZM4 7l8 4 8-4m-8 4v10',phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 5h4m-3 14h2'
};
export function icon(name) {
  return `<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

export function presentation({e,a,btn,features,stable,media,matrix,install,primaryDownload,telegram,dev,qr,supportStatus}) {
  const state=title=>supportStatus(features.find(f=>f.title===title)).label;
  const link=title=>{
    const i=features.findIndex(f=>f.title===title);
    if(i<0) throw Error(`Unknown feature ${title}`);
    return `/features/${i}/`;
  };
  const capture=name=>{
    const record=media.captures.find(c=>c.files.includes(name));
    if(!record) throw Error(`Missing capture ${name}`);
    return record;
  };
  const source=(name,full=false)=>{
    const c=capture(name);
    return `${c.device} · ${c.system} · 紫序 ${c.version}${full?` (${c.build}) · ${c.captured??'拍摄日期未记录'}`:''}`;
  };
  const zoom=(name,label,cls='',eager=false)=>{
    const src=`/assets/shots/${name}.webp`;
    return `<button type="button" class="device ${cls}" data-lightbox data-full="${src}" data-caption="${e(label+' · '+source(name,true))}" aria-label="放大${e(label)}">
      <img src="${src}" srcset="/assets/shots/360/${name}.webp 360w, ${src} 720w" sizes="(max-width: 700px) ${eager?'68vw':'84vw'}, ${eager?'250px':'460px'}" width="720" height="${({intelligence:1109,system:514,dvt:983,launch:1314})[name]??(name.startsWith('tab-')?1564:1563)}" alt="${e(label)}" ${eager?'loading="eager"'+(name==='tab-home'?' fetchpriority="high"':''):'loading="lazy"'} decoding="async">
      <span class="zoom-hint">${icon('zoom')}</span></button>`;
  };
  const lightbox=()=>`<dialog class="lightbox" data-lightbox-dialog aria-label="查看真机截图">
    <div class="lightbox-bar"><p data-lightbox-caption></p><button class="icon" type="button" data-lightbox-close aria-label="关闭预览" autofocus>${icon('close')}</button></div>
    <div class="lightbox-stage"><button type="button" aria-pressed="false" aria-label="切换原图大小" data-zoom><img data-lightbox-img alt=""></button></div>
  </dialog>`;
  const video=()=>`<div class="playback" data-player>
    <video controls muted playsinline loading="lazy" preload="none" poster="/assets/app-preview-poster.jpg" width="720" height="1564" aria-label="紫序 5.6 首页、工具、网络、创作和我的真机录屏，无旁白">
      <source src="/assets/app-preview.mp4" type="video/mp4"><source src="/assets/app-preview.webm" type="video/webm">
      <a href="/assets/app-preview.mp4">打开原视频</a>
    </video>
    <div class="audio-line glass"><button type="button" data-toggle-play>播放</button><button type="button" aria-label="视频静音" aria-pressed="true" data-mute>取消静音</button><a href="/assets/app-preview.mp4">原片 ↗</a></div>
    <div class="media-recovery" hidden><p role="status"></p><button class="button secondary" type="button" data-retry>重试</button><a href="/assets/app-preview.mp4">直接打开视频</a></div>
  </div>`;
  const film=()=>`<section id="video" class="video-block"><div class="wrap">
    <div><p class="eyebrow">${icon('play')} 界面、操作与功能演示</p><h2>先看一遍，再开始。</h2>
    <p>从首页查看设备概览，切换到工具和网络中心，再看创作与我的页面。</p>
    <p class="source">${e(source('app-preview',true))}<br>23 秒 · 无声 · 5.6 真机界面导览</p>
    <div class="actions"><a href="/assets/app-preview.mp4" class="button primary" data-play>${icon('play')}播放真机录屏</a>
    ${a('/experience/#tab-home','浏览五个界面 →','text-link')}</div></div>
    <div class="screening">${video()}</div>
    </div></section>`;
  const previews=[['home','首页','紫序首页与设备概览'],['tools','工具','工具页与设备诊断'],['network','网络','网络中心与订阅管理']];
  const hero=()=>`<section class="hero" id="brand"><span id="aurora"></span>
   <div class="wrap hero-grid">
    <div class="hero-copy">
      <div class="product"><img width="72" height="72" src="/assets/lila-icon.webp" alt=""><div><p class="kicker">iPhone 进阶工具</p><strong>紫序 LilaShift</strong></div></div>
      <h1>开启更多能力，<br>定制你的体验。</h1>
      <p class="lead">国行 AI、eSIM、签名续签、内置 VPN 与系统美化，<br>集中在一个 App 里。</p>
      <div class="hero-actions"><div class="actions">
        <a class="button primary" href="#versions" data-primary>${icon('down')}下载紫序</a>
        <a class="text-link watch" href="#video" data-watch>${icon('play')}观看功能演示</a>
      </div><p class="install-note">${e(install.short)}</p>
      <a class="text-link" href="/help/#install">安装教程 ${icon('arrow')}</a>　<a class="text-link compatibility-link" href="#compatibility">查看兼容性 ${icon('arrow')}</a></div>
    </div>
    <div class="hero-media" id="hero-preview">
      <div class="gallery" data-selected="home">
        ${previews.map(([id,label,alt],i)=>zoom('tab-'+id,alt,'shot-'+id,!i).replace('data-lightbox',`data-screen="${id}" data-lightbox`)).join('')}
      </div>
      <div class="switches glass" role="group" aria-label="界面预览" data-previews inert>
        ${previews.map(([id,label],i)=>`<button type="button" aria-pressed="${!i}" data-preview="${id}">${label}</button>`).join('')}
      </div>
      <p class="source" aria-live="polite"><span data-current-screen>首页</span> · 紫序 ${capture('tab-home').version} 真机截图 · 点按放大</p>
    </div>
   </div>
   <dialog class="movie" aria-label="观看功能演示"><div class="movie-top"><span>紫序 ${capture('app-preview').version} · 真机导览</span><button class="icon" aria-label="关闭视频" type="button" autofocus>${icon('close')}</button></div><div data-screening></div></dialog>
  </section>`;
  const dock=()=>`<nav aria-label="快捷操作" class="dock glass" hidden>
    <a href="#compatibility">查看兼容性</a><a href="#versions" class="button primary">下载紫序</a></nav>`;

  const compare=()=>`<div class="art-compare" data-art>
    <div class="sample" data-sample aria-hidden="true"><span></span></div>
    <small data-sample-note>紫序图标配色示例 · 仅演示对比操作，非 App 实拍</small>
    <div role="group" aria-label="比较启动图" class="switches glass">
      <button type="button" data-side="before" aria-pressed="true">修改前</button>
      <button type="button" data-side="after" aria-pressed="false">修改后</button>
    </div>
    <p data-side-text aria-live="polite">先保存目标 App 的原始启动画面。</p>
    <div class="compare-actions"><button type="button" class="text-link" data-pick>选择修改前截图</button><button type="button" data-clear hidden>清除图片</button></div>
    <input type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="从本地选取截图">
    <small>也可选择同一个 App 的两张截图，在本机对比。</small>
  </div>`;
  const topics=[
    {id:'intelligence',no:'01',label:'Apple Intelligence',icon:'ai',title:'国行 AI，打开更多可能。',file:'intelligence',alt:'「仅 AI」中的 Apple 智能就绪检查 4/4 界面',caption:'仅 AI · Apple 智能就绪检查 4/4 · 5.6 真机截图',desc:'国行 AI 强开 Apple Intelligence：在「仅 AI」里查看 Apple 智能的就绪检查，图中地区代码、监管型号、eSIM 门控与本机 AI 资格四项均已就绪。模型下载和 Siri 的可用性仍需分别核对。',condition:'AI 预设标注 iOS 27 起，需核对机型、地区与账号资格。',href:'Apple 智能',action:'了解国行 AI'},
    {id:'esim',no:'02',label:'eSIM',icon:'sim',title:'eSIM，连接更多选择。',file:'system',alt:'「eSIM 与地区」已设定、地区代码 LL 的真机界面',caption:'eSIM 与地区 · 已设定 LL · 5.6 真机截图',desc:'突破国行 eSIM 两张限制：图中 eSIM 已设定，地区代码为 LL。添加套餐、激活和蜂窝联网仍需分别确认。',condition:'地区预设标注 iOS 27 起，需内置 eUICC 和适用套餐。',href:'eSIM 与地区',action:'了解 eSIM'},
    {id:'create',no:'03',label:'App 启动图',icon:'photo',title:'启动画面，换成你的风格。',file:'launch',alt:'美团自定义启动图真机预览，提示启动画面已储存',caption:'美团 · 自定义启动图已储存 · 5.6 真机截图',desc:'自定义启动图真机效果：为美团选好照片并预览，图中提示启动画面已储存，关闭并重新打开该 App 即可查看。也可以去壁纸工坊管理图片，只针对所选 App 的启动画面。',condition:'仅限可读取启动图的 App，套用前请先关闭目标 App，iOS 可能刷新画面。',href:'App 启动图／壁纸管理',action:'了解启动图修改'}
  ];
  const overview=()=>`<section class="wrap overview" id="highlights">
    <h2>你关心的功能，直接看效果。</h2>
    <div class="grid three">${topics.map((t,i)=>`<a href="#${t.id}" class="overview-link">
      <span class="tile-icon">${icon(t.icon)}</span><h3>${['国行 AI 强开 Apple Intelligence','突破国行 eSIM 两张限制','App 启动图'][i]}</h3>
      <p>${['查看 Apple 智能的就绪检查。','eSIM 与地区已设定，查看实机效果。','美团启动图已储存，看真机效果。'][i]}</p>
      <span class="jump">${icon('arrow')}</span></a>`).join('')}</div>
  </section>`;
  const topic=t=>`<section id="${t.id}" class="story-module ${t.id}" data-story-module="${t.id}">
    <div class="wrap story-inner">
      <div class="story-copy">
        <p class="eyebrow">${icon(t.icon)} ${t.no} <i></i> ${t.label}</p>
        <h2>${t.title.replace('，','，<br>')}</h2>
        <p class="story-lead">${t.desc}</p>
        <p class="condition">${t.condition}</p>
      </div>
      <figure class="story-media">
        <div class="stage">${zoom(t.file,t.alt,'focus-shot')}</div>
        <figcaption>${t.caption} · ${capture(t.file).version} 真机</figcaption>
      </figure>
      <div class="story-action">${t.id==='create'?compare():''}<a href="${link(t.href)}" class="text-link">${t.action}${icon('arrow')}</a>
        <a class="text-link" data-target="${({intelligence:'apple',esim:'esim',create:'launch'})[t.id]}" href="#compatibility">查看适配</a></div>
    </div></section>`;
  const formalGroups=[
      ['unlock','ai','解锁与适配','国行 AI 强开 Apple Intelligence、突破国行 eSIM 两张限制、120Hz 流畅优化。'],
      ['sign','certificate','签名与安装','Apple ID 签名、证书导入、自动续签、到期提醒、给其他 App 签名。'],
      ['network','wifi','网络与代理','内置 VPN、订阅与节点导入、VPN 规则配置导入。'],
      ['apps','pulse','应用增强','微信液态玻璃、QQ 液态玻璃容器识别、Siri 大模型配置；抖音为只读探查，开关尚未实现。'],
      ['beauty','photo','美化与系统','Facet 状态栏与图标、视频壁纸、桌面布局备份、字体安装器、通话录音提示音。'],
      ['cleanup','box','文件与清理','真清缓存排行、应用容器管理、重复文件查找、数据迁移、Wi-Fi 文件分享。']
    ];
  const previewItems=[
      ['Duo 全屏适配','逐应用开关，重启后内屏铺满。代码已实现、真机列表可读，卡顿修复与抖音内屏铺满待确认；强制适配不等于官方原生。'],
      ['网络环境检测','风控值、IP 类型、DNS/STUN/IPv6 泄露与一致性检查；本地评估，非官方分。'],
      ['应用液态玻璃扩展','淘宝、小红书、哔哩哔哩写入测试中；微博、X、企业微信补齐中。'],
      ['首页重排','实用功能前置、收藏置顶、最近使用、俗称搜索。'],
      ['全局高刷','帮助被限制约 80Hz 的应用恢复最高 120Hz 自适应，不保证锁死 120 帧。'],
      ['温控实验、禁止系统升级、签名体检','实验与高风险功能，温控可能写不进，失败会明确报错。']
    ];
  const tools=()=>`<section class="wrap section more" id="tools">
    <div class="section-heading"><h2>正式版 v5.8.0 已包含</h2>
      <a class="text-link" href="/guide/">浏览功能中心 ${icon('arrow')}</a></div>
    <span id="engine"></span><span id="security"></span><div class="domain-bento utilities">${formalGroups.map(([id,g,name,d])=>`<a class="tool" id="${id}" href="/guide/">${icon(g)}<h3>${name}</h3><p>${d}</p><small>正式版包含</small>${icon('out')}</a>`).join('')}</div>
    <div class="section-heading" style="margin-top:48px"><h2>下一版预告 · 测试中</h2></div>
    <p>以下功能正在测试，未进入正式版 v5.8.0，效果与发布时间以正式发布为准。</p>
    <div class="domain-bento utilities">${previewItems.map(([name,d])=>`<article class="tool"><h3>${name}</h3><p>${d}</p><small>测试中 · 待确认</small></article>`).join('')}</div>
    <div id="app-preview"><a class="text-link" href="/experience/">浏览完整 App 界面 ${icon('arrow')}</a></div>
  </section>`;
  const checker=()=>`<form class="compat-form" data-compat-form action="/compatibility/#checker">
    <div class="compat-grid">
      <label>设备型号<input required id="compat-device" name="device" maxlength="60" list="models" placeholder="例如 iPhone Air" autocomplete="off"></label>
      <datalist id="models">${[...new Set(['iPhone Air','iPhone 17 Pro','iPhone 17 Pro Max','iPhone 17','iPhone 16 Pro','iPhone 16','iPhone 15 Pro','iPad Pro',...matrix.records.map(r=>r.device)])].map(d=>`<option value="${e(d)}"></option>`).join('')}</datalist>
      <label>完整系统版本<input required id="compat-ios" name="ios" autocomplete="off" placeholder="例如 27.0.1" pattern="[0-9]{1,2}\\.[0-9]{1,2}(\\.[0-9]{1,2})?" title="填写完整的数字版本，如 27.0 或 27.0.1" maxlength="8"></label>
      <label>销售地区<select required id="compat-region" name="region"><option value="">请选择地区</option>${[['cn','中国大陆'],['hk','中国香港'],['mo','中国澳门'],['tw','中国台湾'],['us','美国'],['jp','日本'],['sg','新加坡'],['other','其他地区']].map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select></label>
      <label>目标功能<select required id="compat-feature" name="feature"><option value="all">三项核心功能</option>${matrix.features.map(f=>`<option value="${e(f.key)}">${e(f.label)}</option>`).join('')}</select></label>
    </div>
    <div class="compat-submit"><button type="submit" class="button primary">查询兼容性 ${icon('arrow')}</button><span>最低 iOS 26.0，核心功能最佳范围 iOS 27.0–27.2.1。按 ${e(stable?.tag??'当前版本')}（${e(stable?.build)}）口径查询，不读取你的设备。</span></div>
    <div class="compat-result" data-compat-result role="status" hidden></div>
    <noscript>查询需要 JavaScript。${a('/guide/','查阅功能适用条件')}</noscript>
    <script type="application/json" id="compat-data">${JSON.stringify({version:stable?.tag,build:stable?.build,minimum:install.minimum,testedMinimum:'27.0',allModels:false,features:matrix.features,records:matrix.records}).replace(/</g,'\\u003c')}</script>
   </form>`;
  const faq=()=>`<section class="wrap section support-grid" id="help"><div><p class="eyebrow">FAQ</p><h2>常见问题</h2>${a('/help/','前往帮助中心 →','text-link')}</div>
    <div class="questions">${[
      ['开启国行 AI 后，所有功能都能用吗？','Apple 智能和 Siri AI 模式分别设置。各项服务还受机型、账号、语言、地区和模型下载状态影响。'],
      ['能看到 eSIM 入口，就能添加套餐吗？','入口只说明可以查看设置。请向运营商确认设备和套餐资格，添加后再检查激活与蜂窝数据连接。'],
      ['可以修改任意 App 的启动画面吗？','仅支持列表内有可读启动图的 App。建议先保存原图，iOS 更新或重新生成画面可能影响结果。'],
      ['下载 IPA 后怎么安装？',install.signing+'。有电脑可以用自己的 Apple 账户。手机安装需要可用的签名工具和证书。','/tutorial/#install']
    ].map(([q,answer,href])=>`<details><summary>${q}</summary><p>${e(answer)}</p>${href?a(href,'打开安装与使用教程 →','text-link'):''}</details>`).join('')}</div>
    <div id="community"><h3>与紫序保持联系</h3>${a(telegram,'Telegram 更新频道 ↗')}${a(dev,'联系开发者 Telegram ↗')}${a('/help/#feedback','反馈问题 →')}</div>
    </section>`;
  const home=()=>`${hero()}<div id="features">${overview()}${topics.map(topic).join('')}${film()}${tools()}</div>
    <section id="compatibility"><div class="wrap section"><p class="eyebrow">兼容性查询</p><h2>最低 iOS 26.0，核心功能最佳 iOS 27.0–27.2.1。</h2>${checker()}</div></section>
    <section class="wrap section" id="versions"><span id="download-section"></span><div class="download-panel" id="signing"><div><p class="eyebrow">下载安装</p><h2>下载紫序 <span>${e(stable?.tag??'')}</span></h2>
    <p>${e([install.minimum&&'iOS '+install.minimum+' 起',install.signing].filter(Boolean).join(' · '))}。${e(install.direct)}</p></div>${qr()}<div class="actions">${primaryDownload()}${a('/downloads/','版本与校验 →','text-link')}</div></div>
    <div class="install-links"><span>${e(install.ota)}</span>${a('/ota/','App 内 OTA')}${a('/tutorial/#install','安装与使用教程 →','text-link')}${a(dev,'没有证书？联系开发者购买 ↗','text-link')}</div></section><section class="wrap section"><div class="card"><p class="eyebrow">使用教程</p><h2>签名下载与全部功能教程</h2><p>Full/Free 怎么选、证书怎么签、包名怎么改、装不上怎么排查，以及全部 123 项功能入口与步骤。</p><div class="actions">${a('/tutorial/#install','看签名安装教程 →','text-link')}${a('/tutorial/','看全部功能教程 →','text-link')}</div></div></section>${faq()}${lightbox()}${dock()}`;
  const tour=[
    ['home','首页','查看机型、系统版本和设备状态。','设备诊断'],
    ['tools','工具','从设备诊断到日志与报告，按需选用。','智能故障诊断'],
    ['network','网络','查看网络概览、订阅与节点，系统 VPN 状态一目了然。','网络中心'],
    ['studio','创作','在这里找到 App 启动画面、壁纸与创作工具。','App 启动图／壁纸管理'],
    ['profile','我的','检查更新，查看备份和已修改值。','备份管理']
  ];
  const experience=()=>`<section class="mast wrap" id="app-preview"><p class="eyebrow">产品体验</p><h1>紫序的五个常用页面。</h1>
    <p>${source('tab-home',true)}。以下均为 5.6 真机截图，图内繁体文字保留原样。</p>
    <div class="actions"><a class="button primary" href="#video" data-jump-film>播放真机录屏</a>${btn('/guide/','查看功能手册')}</div></section>
    <div class="wrap tour">${tour.map(([id,label,desc,title],i)=>`<figure id="tab-${id}">${zoom('tab-'+id,'紫序'+label+'页','tour-shot',i<2)}
      <figcaption><h2>${label}</h2><p>${desc}</p>${a(link(title),'查看功能 →','text-link')}</figcaption></figure>`).join('')}</div>
    <section class="wrap section"><h2>DVT 虚拟定位</h2><figure>${zoom('dvt','DVT 虚拟定位配对成功真机界面','dvt-shot')}<figcaption><p>DVT 虚拟定位 · 配对成功 · 5.6 真机截图。地图定位效果以实际地图 App 为准。</p></figcaption></figure></section>
    ${film()}
    <section class="section wrap"><h2>继续了解</h2><div class="domain-bento">${[...topics.map(t=>[t.id,t.href]),['network','网络中心'],['tools','IPA 安全审计'],['engine','智能故障诊断'],['security','备份管理']].map(([id,t])=>`<a id="${id}" class="tool" href="${link(t)}">${t} ${icon('arrow')}</a>`).join('')}</div></section>${lightbox()}`;
  return {home,experience,checker};
}
