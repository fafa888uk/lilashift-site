const paths={
  arrow:'M4 12h16m-7-7 7 7-7 7',out:'M5 19 19 5M6 5h13v13',down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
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

export function presentation({e,a,btn,features,stable,media,matrix,install,primaryDownload,telegram,dev}) {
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
      <img src="${src}" srcset="/assets/shots/360/${name}.webp 360w, ${src} 720w" sizes="(max-width: 700px) ${eager?'42vw':'84vw'}, ${eager?'270px':'420px'}" width="720" height="${name.startsWith('tab-')?1564:1563}" alt="${e(label)}" ${eager?'loading="eager" fetchpriority="high"':'loading="lazy"'} decoding="async">
      <span class="zoom-hint">${icon('zoom')}</span></button>`;
  };
  const lightbox=()=>`<dialog class="lightbox" data-lightbox-dialog aria-label="查看真机截图">
    <div class="lightbox-bar"><p data-lightbox-caption></p><button class="icon" type="button" data-lightbox-close aria-label="关闭预览" autofocus>${icon('close')}</button></div>
    <div class="lightbox-stage"><button type="button" aria-pressed="false" aria-label="切换原图大小" data-zoom><img data-lightbox-img alt=""></button></div>
  </dialog>`;
  const video=()=>`<div class="playback"><video controls muted playsinline preload="none" poster="/assets/app-preview-poster.jpg" width="720" height="1564" aria-label="紫序五个页面的真机录屏，无旁白">
    <source src="/assets/app-preview.mp4" type="video/mp4"><source src="/assets/app-preview.webm" type="video/webm">
    <a href="/assets/app-preview.mp4">打开原视频</a></video><div class="audio-line"><span>原录屏无音轨</span><button type="button" aria-label="视频静音" aria-pressed="true" data-mute>取消静音</button></div></div>`;
  const hero=()=>`<section class="hero" id="brand"><span id="aurora"></span>
   <div class="wrap hero-grid">
    <div class="hero-copy"><p class="kicker">国行 AI · eSIM · App 启动画面</p>
      <h1>你的 iPhone。<br><span>由你定义。</span></h1>
      <p class="lead">从国行 AI、eSIM 到 App 启动画面，把你关心的设备能力与个性化工具，集中到紫序。</p>
    </div>
    <div class="hero-media">
      <div class="pair">${zoom('tab-home','紫序首页与设备概览','front',true)}${zoom('tab-studio','个性化工具与 App 启动画面入口','back',true)}</div>
      <a class="watch" href="/experience/#video" data-watch>${icon('play')}观看真机演示 <span>· ${capture('tab-home').version}</span></a>
    </div>
    <div class="hero-actions">
      <div class="actions"><a class="button primary" href="#compatibility">查看支持情况 ${icon('arrow')}</a><a class="button secondary" href="#versions">${icon('down')}下载紫序</a></div>
      <p>${e(install.short)}</p>
    </div>
   </div>
   <dialog class="movie" aria-label="真机演示"><button class="icon" aria-label="关闭视频" type="button" autofocus>${icon('close')}</button>${video()}</dialog>
  </section>`;

  const compare=()=>`<div class="art-compare" data-art>
    <div role="group" aria-label="比较启动图" class="switches">
      <button type="button" data-side="before" aria-pressed="true">修改前</button>
      <button type="button" data-side="after" aria-pressed="false">修改后</button>
    </div>
    <p data-side-text aria-live="polite">先保存目标 App 的原始启动画面。</p>
    <div class="compare-actions"><button type="button" class="text-link" data-pick>选择修改前截图</button><button type="button" data-clear hidden>清除图片</button></div>
    <input type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="从本地选取截图">
    <small>可用自己的两张截图对比，图片仅在本机显示。</small>
  </div>`;
  const topics=[
    {id:'intelligence',no:'01',label:'Apple Intelligence',icon:'ai',title:'国行 AI，打开更多可能。',file:'intelligence',alt:'「仅 AI」中的 Apple 智能检查界面',caption:'仅 AI · 设备条件检查',desc:'在「仅 AI」中查看 Apple 智能的设备条件。Siri AI 模式单独设置，仍在测试中。模型下载和各项服务需分别确认。',condition:'目录预设要求 iOS 27 起，还需核对机型、地区与账号资格。',href:'Apple 智能',action:'了解国行 AI'},
    {id:'esim',no:'02',label:'eSIM',icon:'sim',title:'eSIM，让连接多一种选择。',file:'system',alt:'首页快捷功能中的「eSIM 与地区」入口',caption:'eSIM 与地区 · 功能入口',desc:'在紫序查看 eSIM 与地区设置。能否添加套餐取决于运营商，激活后还需用蜂窝数据确认能否联网。',condition:'地区预设标注 iOS 27 起，需内置 eUICC 和适用套餐。',href:'eSIM 与地区',action:'了解 eSIM'},
    {id:'create',no:'03',label:'App Launch',icon:'photo',title:'启动画面，换成你喜欢的样子。',file:'tab-studio',alt:'「个性」页中的 App 启动画面入口',caption:'App 启动图／壁纸管理 · 入口，暂无实拍对比',desc:'为支持的 App 选择一张喜欢的图片，预览打开时的第一帧。改动只针对选中的 App，不影响 iPhone 开机画面。',condition:'测试中 · 仅限可读取启动图的 App，iOS 可能刷新画面。',href:'App 启动图／壁纸管理',action:'了解启动图修改'}
  ];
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
      <div class="story-action">${t.id==='create'?compare():''}<a href="${link(t.href)}" class="text-link">${t.action}${icon('arrow')}</a></div>
    </div></section>`;
  const tools=()=>`<section class="wrap section more" id="tools">
    <div class="section-heading"><div><p class="eyebrow">工具箱</p><h2>还有更多，随时用得上。</h2></div>
      <a class="text-link" href="/guide/">浏览全部 ${features.length} 项功能 ${icon('arrow')}</a></div>
    <div class="domain-bento">${[
      ['network','wifi','网络中心','管理订阅和节点，检查网络连接。'],
      ['engine','pulse','设备诊断','查看设备状态，排查异常读数。'],
      ['security','backup','备份管理','导出设置，恢复前核对改动。']
    ].map(([id,g,name,d])=>`<a class="tool" id="${id}" href="${link(name)}">${icon(g)}<h3>${name}</h3><p>${d}</p>${icon('out')}</a>`).join('')}</div>
    <div id="app-preview"><a class="text-link" href="/experience/">${icon('play')} 浏览完整 App 界面</a></div>
  </section>`;
  const checker=()=>`<form class="compat-form" data-compat-form action="/compatibility/#checker">
    <div class="compat-grid">
      <label>设备型号<input required id="compat-device" name="device" maxlength="60" list="models" placeholder="例如 iPhone Air" autocomplete="off"></label>
      <datalist id="models">${[...new Set(['iPhone Air','iPhone 17 Pro','iPhone 17 Pro Max','iPhone 17','iPhone 16 Pro','iPhone 16','iPhone 15 Pro','iPad Pro',...matrix.records.map(r=>r.device)])].map(d=>`<option value="${e(d)}"></option>`).join('')}</datalist>
      <label>完整系统版本<input required id="compat-ios" name="ios" autocomplete="off" placeholder="例如 27.0.1" pattern="[0-9]{1,2}\\.[0-9]{1,2}(\\.[0-9]{1,2})?" title="填写完整的数字版本，如 27.0 或 27.0.1" maxlength="8"></label>
      <label>销售地区<select required id="compat-region" name="region"><option value="">请选择地区</option>${[['cn','中国大陆'],['hk','中国香港'],['mo','中国澳门'],['tw','中国台湾'],['us','美国'],['jp','日本'],['sg','新加坡'],['other','其他地区']].map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select></label>
      <label>目标功能<select required id="compat-feature" name="feature"><option value="">请选择功能</option>${matrix.features.map(f=>`<option value="${e(f.key)}">${e(f.label)}</option>`).join('')}</select></label>
    </div>
    <div class="compat-submit"><button type="submit" class="button primary">查询兼容性 ${icon('arrow')}</button><span>按 ${e(stable?.tag??'当前版本')} 公开记录查询，不读取你的设备。</span></div>
    <div class="compat-result" data-compat-result role="status" hidden></div>
    <noscript>查询需要 JavaScript。${a('/guide/','查阅功能适用条件')}</noscript>
    <script type="application/json" id="compat-data">${JSON.stringify({version:stable?.tag,build:stable?.build,minimum:install.minimum,features:matrix.features,records:matrix.records}).replace(/</g,'\\u003c')}</script>
   </form>`;
  const faq=()=>`<section class="wrap section support-grid" id="help"><div><p class="eyebrow">FAQ</p><h2>常见问题</h2>${a('/help/','前往帮助中心 →','text-link')}</div>
    <div class="questions">${[
      ['开启国行 AI 后，所有功能都能用吗？','Apple 智能和 Siri AI 模式分别设置。各项服务还受机型、账号、语言、地区和模型下载状态影响。'],
      ['能看到 eSIM 入口，就能添加套餐吗？','入口只说明可以查看设置。请向运营商确认设备和套餐资格，添加后再检查激活与蜂窝数据连接。'],
      ['可以修改任意 App 的启动画面吗？','仅支持列表内有可读启动图的 App。建议先保存原图，iOS 更新或重新生成画面可能影响结果。'],
      ['下载 IPA 后怎么安装？',install.signing+'。先核对校验值并备份数据，再使用自己的有效证书签名安装。']
    ].map(([q,answer])=>`<details><summary>${q}</summary><p>${e(answer)}</p></details>`).join('')}</div>
    <div id="community"><h3>与紫序保持联系</h3>${a(telegram,'Telegram 更新频道 ↗')}${a(dev,'联系开发者 ↗')}${a('/help/#feedback','反馈问题 →')}</div>
    </section>`;
  const home=()=>`${hero()}<div id="features"><div id="highlights">${topics.map(topic).join('')}</div>${tools()}</div>
    <section id="compatibility"><div class="wrap section"><p class="eyebrow">兼容性查询</p><h2>你的设备，支持哪些功能？</h2>${checker()}</div></section>
    <section class="wrap section" id="versions"><span id="download-section"></span><div class="download-panel" id="signing"><div><p class="eyebrow">下载安装</p><h2>下载紫序 <span>${e(stable?.tag??'')}</span></h2>
    <p>${e([install.minimum&&'iOS '+install.minimum+' 起',install.signing].filter(Boolean).join(' · '))}。${e(install.direct)}</p></div><div class="actions">${primaryDownload()}${a('/downloads/','版本与校验 →','text-link')}</div></div>
    <div class="install-links"><span>${e(install.ota)}</span>${a('/ota/','App 内 OTA')}${a('/help/#install','签名安装指南')}</div></section>${faq()}${lightbox()}`;
  const tour=[
    ['home','首页','查看机型、系统版本和设备状态。','设备诊断'],
    ['tools','工具','从设备诊断到日志与报告，按需选用。','智能故障诊断'],
    ['network','网络','录制时系统 VPN 未设定，订阅和节点均为 0。','网络中心'],
    ['studio','个性','在这里找到 App 启动画面与壁纸工坊。','App 启动图／壁纸管理'],
    ['profile','我的','检查更新，查看备份和已修改值。','备份管理']
  ];
  const experience=()=>`<section class="mast wrap" id="app-preview"><p class="eyebrow">产品体验</p><h1>在紫序里，走一圈。</h1>
    <p>${source('tab-home',true)}。当前正式版为 ${e(stable?.tag)}，界面可能略有不同。</p>
    <div class="actions"><a class="button primary" href="#video" data-play>播放真机录屏</a>${btn('/guide/','查看功能手册')}</div></section>
    <div class="wrap tour">${tour.map(([id,label,desc,title],i)=>`<figure id="tab-${id}">${zoom('tab-'+id,'紫序'+label+'页','tour-shot',i<2)}
      <figcaption><h2>${label}</h2><p>${desc}</p>${a(link(title),'查看功能 →','text-link')}</figcaption></figure>`).join('')}</div>
    <section id="video" class="video-block"><div class="wrap"><div><p class="eyebrow">真机演示</p><h2>从首页到「我的」。</h2><p>${source('app-preview',true)}</p><p>约 8 秒，点按播放，可随时暂停。</p>
    <div class="actions">${btn('/downloads/','下载紫序',true)}</div></div>${video()}</div></section>
    <section class="section wrap"><h2>继续了解</h2><div class="domain-bento">${[...topics.map(t=>[t.id,t.href]),['network','网络中心'],['tools','IPA 安全审计'],['engine','智能故障诊断'],['security','备份管理']].map(([id,t])=>`<a id="${id}" class="tool" href="${link(t)}">${t} ${icon('arrow')}</a>`).join('')}</div></section>${lightbox()}`;
  return {home,experience,checker};
}
