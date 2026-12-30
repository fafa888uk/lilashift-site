const paths={
  home:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',tools:'M14 6a5 5 0 0 0 3 6L8 21a3 3 0 1 1-4-4l9-9m1-2 3 3 4-4a5 5 0 0 1-4 7M4 3l5 5M4 3l-1 3 2 1m10 8 5 5',
  network:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q9 10 0 20-9-10 0-20Z',
  studio:'M12 3a9 9 0 1 0 0 18q3 0 2-3c-1-2 0-3 2-3h2c6 0 3-12-6-12ZM7 13h.3M9 8h.3M14 7h.3M17 10h.3',
  profile:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18Zm0 4a3 3 0 1 1 0 6 3 3 0 1 1 0-6ZM6 18q6-7 12 0',
  search:'M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Zm-2.5 6L22 22',
  chevL:'m15 5-7 7 7 7',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  arrowRight:'m9 5 7 7-7 7',check:'m4 12 5 5L20 6',chevron:'m5 9 7 7 7-7',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 3v18',
  moon:'M20 15A9 9 0 0 1 9 3a9.2 9.2 0 1 0 11 12Z',
  save:'M5 3h14v18l-7-5-7 5Z',
  copy:'M9 9h12v12H9ZM5 15H3V3h12v2',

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

export function presentation({e,a,btn,features,stable,media,matrix,install,primaryDownload,freeDownload,telegram,qr,community,card}) {
  const compare=()=>`<div class="art-compare" data-art>
    <div class="sample" data-sample aria-hidden="true"><span></span></div>
    <div><h3>启动图对比</h3><small data-sample-note>图标配色示例 · 仅演示对比操作，非 App 实拍</small>
    <small>选择同一应用的两张截图，在本机切换对比。</small></div><div>
    <div role="group" aria-label="比较启动图" class="switches glass">
      <button type="button" data-side="before" aria-pressed="true">修改前</button>
      <button type="button" data-side="after" aria-pressed="false">修改后</button>
    </div>
    <p data-side-text aria-live="polite">先保存目标 App 的原始启动画面。</p>
    <div class="compare-actions"><button type="button" class="text-link" data-pick>选择修改前截图</button><button type="button" data-clear hidden>清除图片</button></div>
    <input type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="从本地选取截图">
    </div>
  </div>`;
  const lightbox=()=>`<dialog class="lightbox" data-lightbox-dialog aria-label="查看真机截图">
    <div class="lightbox-bar"><p data-lightbox-caption></p><button class="frame-next" type="button" data-next-image hidden>下一张</button><button class="icon" type="button" data-lightbox-close aria-label="关闭预览" autofocus>${icon('close')}</button></div>
    <div class="lightbox-stage"><button type="button" aria-pressed="false" aria-label="切换原图大小" data-zoom><img data-lightbox-img alt=""></button></div>
  </dialog>`;
  const checker=()=>`<form class="compat-form" data-compat-form action="/compatibility/#checker">
    <div class="compat-grid">
      <label>设备型号<input required id="compat-device" name="device" maxlength="60" list="models" placeholder="例如 iPhone Air" autocomplete="off"></label>
      <datalist id="models">${[...new Set(['iPhone Air','iPhone 17 Pro','iPhone 17 Pro Max','iPhone 17','iPhone 16 Pro','iPhone 16','iPhone 15 Pro','iPad Pro',...matrix.records.map(r=>r.device)])].map(d=>`<option value="${e(d)}"></option>`).join('')}</datalist>
      <label>完整系统版本<input required id="compat-ios" name="ios" autocomplete="off" placeholder="例如 27.4" pattern="[0-9]{1,2}\\.[0-9]{1,2}(\\.[0-9]{1,2})?( [bB][eE][tT][aA] [1-9][0-9]?)?" title="如 27.4 或 27.4 beta 1" maxlength="18"></label>
      <label>销售地区<select required id="compat-region" name="region"><option value="">请选择地区</option>${[['cn','中国大陆'],['hk','中国香港'],['mo','中国澳门'],['tw','中国台湾'],['us','美国'],['jp','日本'],['sg','新加坡'],['other','其他地区']].map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select></label>
      <label>目标功能<select required id="compat-feature" name="feature"><option value="all">智能、eSIM、启动图</option>${matrix.features.map(f=>`<option value="${e(f.key)}">${e(f.label)}</option>`).join('')}</select></label>
    </div>
    <div class="compat-submit"><button type="submit" class="button primary">查询兼容性 ${icon('arrow')}</button><span>按 ${e(stable?.tag??'当前版本')} 公开条件查询，不读取设备信息。</span></div>
    <div class="compat-result" data-compat-result role="status" hidden></div>
    <noscript>查询需要 JavaScript。${a('/guide/','查阅功能适用条件')}</noscript>
    <script type="application/json" id="compat-data">${JSON.stringify({version:stable?.tag,build:stable?.build,minimum:install.minimum,fullSupport:matrix.fullSupport,allModels:false,features:matrix.features,records:matrix.records}).replace(/</g,'\\u003c')}</script>
   </form>`;

  const capture=media.captures.find(c=>c.files.includes('native-tour'));
  const version=`${capture.version} · ${capture.build}`;
  const source=`${capture.device} · ${capture.system} · 紫序 ${version}`;
  const count=features.length;
  const feature=(id,label)=>a('/features/'+id+'/',label,'text-link');
  const screens=[
    ['home','首页','在状态卡查看本机、配置备份与软件更新。',73],
    ['tools','工具','按名称搜索，长按收藏，或查看最近使用。',70],
    ['network','网络','核对系统 VPN 状态、订阅与节点。',91],
    ['studio','创作','从一张照片开始，抠图、叠加前景并导出。',53],
    ['profile','我的','查看版本、应用签名和配置备份。',86]
  ];
  function zoom(name,label,cls='',eager=false,screen='',rect=null){
    const focus=rect?.map((v,i)=>(v*100/(i%2?960:448)).toFixed(3)+'%');
    const path='/assets/shots/'+name+'.webp';
    return `<button type="button" class="device ${cls}" ${screen?`data-screen="${screen}"`:''} data-lightbox data-full="${path}" data-caption="${e(label+' · '+source)}" aria-label="放大${e(label)}">
      <img src="${path}" width="448" height="960" alt="${e(label)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">
      ${focus?`<span aria-hidden="true" class="reticle" style="left:${focus[0]};top:${focus[1]};width:${focus[2]};height:${focus[3]}"></span>`:''}<span class="zoom-hint">${icon('zoom')}</span></button>`;
  }
  const carouselNav=label=>`<div class="carousel-nav" data-carousel-nav>
        <button type="button" class="carousel-btn" data-carousel-prev aria-label="上一张">${icon('chevL')}</button>
        <div class="carousel-dots" data-carousel-dots role="group" aria-label="${label}"></div>
        <button type="button" class="carousel-btn" data-carousel-next aria-label="下一张">${icon('arrowRight')}</button>
      </div>`;
  const hero=()=>`<section class="hero" id="brand"><span id="aurora"></span>
   <div class="wrap hero-grid">
    <div class="hero-copy">
      <a class="kicker" href="/changelog/#release-${e(stable?.tag)}"><span>正式版</span> ${e(stable?.tag)} ${icon('arrowRight')}</a>
      <h1>让 iPhone 操作<br><span>更清晰，更简单。</span></h1>
      <p class="lead">紫序 LilaShift，iPhone 与 iPad 的开源工具箱。<br>从应用美化、壁纸创作到签名安装与网络诊断，<br>在这里查看适用条件、操作教程和版本信息。</p>
      <div class="hero-actions">
        <div class="actions">
          <a class="button primary" href="https://install.fafa888.uk/" data-primary>${icon('down')}立即安装</a>
          <a class="button secondary watch" href="#video" data-watch>${icon('play')}观看真机演示</a>
        </div>
        <p class="install-note">${e(install.fullSupport)}　·　${e(install.signing)}</p>
        <div class="quick-links">${a('/tutorial/#install','安装教程','text-link')}${a('#compatibility','查看兼容性','text-link')}${a('/guide/',count+' 项功能','text-link')}</div>
      </div>
    </div>
    <div class="hero-media" id="hero-preview">
      <div class="gallery" data-selected="home" data-embla>
        <div class="phone-frame">
          <i aria-hidden="true"></i>
          <div class="embla-viewport" data-embla-viewport>
            <div class="embla-container">
              ${screens.map(([id,label],i)=>zoom('native-'+id,'紫序「'+label+'」真机界面','shot-'+id+' embla-slide',!i,id)).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="hero-controls">
        <button type="button" class="carousel-btn" data-carousel-prev aria-label="上一张">${icon('chevL')}</button>
      <div class="native-tabs glass" role="group" aria-label="切换真机界面" data-previews inert>
        ${screens.map(([id,label],i)=>`<button type="button" aria-pressed="${!i}" data-preview="${id}">${icon(id)}<span>${label}</span></button>`).join('')}
      </div>
        <button type="button" class="carousel-btn" data-carousel-next aria-label="下一张">${icon('arrowRight')}</button>
      </div>
      <p class="source" aria-live="polite">${e(capture.device)} · 紫序 ${e(capture.version)}「<span data-current-screen>首页</span>」· 点按放大</p>
    </div>
   </div>
   <dialog class="movie" aria-label="观看真机演示"><div class="movie-top"><span>紫序 ${capture.version} · 真机导览</span><button class="icon" aria-label="关闭视频" type="button" autofocus>${icon('close')}</button></div><div data-screening></div></dialog>
  </section>`;
  const film=()=>`<section id="video" class="video-block"><div class="wrap">
    <div><p class="eyebrow">${icon('play')} 真机导览</p><h2>真机演示，按章节观看</h2>
    <p>选择章节跳到对应操作，或打开图文教程逐步核对。</p>
    <div class="chapter-list">${[
      [0,'首页与设备状态',73],[4.5,'检查版本与更新',92],[10.5,'测量可清理缓存',99],[15,'启动图与图标预览',51],
      [18,'工具与修改后验收',70],[26.5,'订阅和 VPN 连接',96],[35,'创作工具',53],[38,'我的与配置备份',86]
    ].map(([time,title,route])=>`<div><button type="button" data-jump-time="${time}">${icon('play')}<time>00:${String(Math.floor(time)).padStart(2,'0')}</time>${title}</button>${a('/features/'+route+'/','教程 →')}</div>`).join('')}</div>
    <p class="source">${e(source)}<br>约 44 秒 · 真机录屏剪辑 · 无旁白，含中文字幕</p>
    <div class="actions">${a('/experience/#tab-home','浏览五个主界面 →','text-link')}</div></div>
    <div class="screening">
      <div class="playback" data-player>
        <video controls muted playsinline preload="none" poster="/assets/shots/native-home.webp" width="448" height="960" aria-label="紫序 ${e(capture.version)} 真机导览">
          <source src="/assets/native-tour.mp4" type="video/mp4">
          <track label="简体中文" srclang="zh" kind="captions" src="/assets/native-tour.vtt" default>
          <a href="/assets/native-tour.mp4">打开视频</a>
        </video>
        <div class="audio-line glass"><button type="button" data-toggle-play>播放</button><button type="button" title="中文字幕" aria-pressed="true" data-captions>隐藏字幕</button><a href="/assets/native-tour.mp4">视频 ↗</a></div>
        <div class="media-recovery" hidden><p role="status"></p><button class="button secondary" type="button" data-retry>重试</button><a href="/assets/native-tour.mp4">直接打开视频</a></div>
      </div>
    </div>
  </div></section>`;
  const overview=()=>`<section class="wrap overview" id="highlights">
    <div class="section-heading"><div><h2>快速入口</h2><p>从安装准备到功能查询，快速找到需要的指南。</p></div>${a('/tutorial/','全部教程 →','text-link')}</div>
    <div class="start-grid">${[
      ['down','下载与安装','比较 Full 与 Free','/tutorial/#install'],
      ['shield','签名体检','查看证书与到期时间','/features/122/'],
      ['backup','备份与恢复','导出并核对本机备份','/tutorial/#backup'],
      ['search','查找功能','按名称或状态筛选','/guide/']
    ].map(([symbol,name,desc,url])=>`<a href="${url}"><span class="start-symbol">${icon(symbol)}</span><span><b>${name}</b><small>${desc}</small></span>${icon('arrowRight')}</a>`).join('')}</div>
  </section>`;
  const topics=[
    {id:'intelligence',label:'Apple 智能与 Siri',icon:'ai',title:'智能预设与系统服务',file:'native-display',alt:'首页的 Apple Intelligence 与国行 eSIM 入口',desc:'在「设置」核对系统服务，在「修改后验收」查看预设记录。Siri 扩展另有使用条件。',condition:'预设状态不代表模型已下载或服务已开通。',href:'/tutorial/#siri',action:'查看 Siri 教程',target:'apple'},
    {id:'esim',label:'eSIM 与地区',icon:'sim',title:'从配置到蜂窝联网',file:'native-activation',alt:'国行 eSIM 页面显示本机配置和地区代码',desc:'紫序显示本机配置。请在系统和运营商侧分别确认套餐、激活与联网状态。',condition:'请保留现有套餐，勿为测试删除号码。',href:'/features/3/',action:'核对激活条件',target:'esim'},
    {id:'create',label:'应用个性化',icon:'photo',title:'更换应用启动图',file:'native-launch',alt:'应用启动图设置中的应用更改、恢复原值和图标预览',desc:'先保存原图，再选择新照片。完全退出应用后重新打开，核对启动画面。',condition:'仅部分应用支持。图标与名称只作预览。',href:'/features/51/',action:'查看启动图教程',target:'launch'}
  ];
  const topic=t=>`<article id="${t.id}" class="story-module ${t.id}" data-story-module="${t.id}">
      <div class="story-copy">
        <p class="eyebrow">${icon(t.icon)} ${t.label}</p><h3>${t.title}</h3>
        <p class="story-lead">${t.desc}</p><p class="condition">${t.condition}</p>
      </div>
      <figure class="story-media">
        <div class="stage">${zoom(t.file,t.alt,'focus-shot')}</div>
        <figcaption>${t.id==='create'?'应用启动图':t.label} · ${capture.version} 真机录屏截帧</figcaption>
      </figure>
      <div class="story-action"><a href="${t.href}" class="text-link">${t.action}${icon('arrow')}</a>
        <a class="text-link" data-target="${t.target}" href="#compatibility">查看适配</a></div>
    </article>`;

  const common=()=>`<section class="wrap section more" id="tools">
    <span id="engine"></span><span id="security"></span>
    <div class="section-heading"><div><h2>常用工具</h2><p>查看操作步骤、验证方法和恢复说明。</p></div>${a('/guide/','全部 '+count+' 项功能 →','text-link')}</div>
    <div class="common-list">${[
      [97,'studio','应用液态玻璃','核对微信、QQ 等应用的显示效果。'],
      [101,'phone','Duo 全屏适配','实验性检查，仅记录内外屏布局。'],
      [75,'network','网络环境检测','查看出口、DNS 与泄露检测结果。'],
      [96,'wifi','VPN 连接','Full 版的隧道与分流设置。'],
      [95,'certificate','签名与自动续签','核对到期时间和刷新结果。'],
      [99,'box','真清缓存','对比清理前后的可用空间。'],
      [14,'pulse','虚拟定位','分清配对、连接和模拟位置。'],
      [106,'tools','状态栏','预览文字调整，了解如何还原。']
    ].map(([id,g,title,desc])=>`<a ${id===75?'id="network"':''} href="/features/${id}/">${icon(g)}<span><b>${title}</b><small>${desc}</small></span>${icon('arrowRight')}</a>`).join('')}</div>
  </section>`;
  const frames=()=>`<section class="wrap section" id="app-preview">
    <div class="section-heading"><div><h2>iPhone 真机界面</h2><p>${e(source)}。点按放大，当前版本布局可能不同。</p></div>${a('/experience/','浏览产品体验 →','text-link')}</div>
    <div class="frame-tour" data-embla>
      <div class="embla-viewport" data-embla-viewport><div class="grid three frame-grid embla-container">${[
      ['common','首页 · 常用入口',73],['beauty','工具 · 美化与系统',53],['backup','我的 · 备份与恢复',86]
    ].map(([key,label,id])=>`<figure>${zoom('native-'+key,label)}<figcaption><h3>${label}</h3>${feature(id,'查看教程 →')}</figcaption></figure>`).join('')}</div></div>
      ${carouselNav('真机界面位置')}
    </div>
  </section>`;
  const gettingStarted=()=>`<section class="wrap section" id="getting-started">
    <div class="section-heading"><div><h2>安装与使用指南</h2><p>按顺序完成版本选择、签名安装和首次备份。</p></div>${a('/tutorial/','打开教程目录 →','text-link')}</div>
    <div class="grid three">
      ${card('01 / 选择版本','确认安装条件','核对系统版本、证书和扩展权限，再选 Full 或 Free。','/tutorial/#download','比较包型 →')}
      ${card('02 / 签名安装','校验原包再签名','比对文件大小和 SHA-256，按所用设备选择签名方式。','/tutorial/#tools','查看安装步骤 →')}
      ${card('03 / 首次使用','保存配置备份','确认本机信息，导出配置副本，修改前先了解恢复方法。','/tutorial/#backup','查看备份教程 →')}
    </div>
  </section>`;
  const faq=()=>`<section class="wrap section support-grid" id="help"><div><p class="eyebrow">帮助</p><h2>常见问题</h2>${a('/help/','前往帮助中心 →','text-link')}</div>
    <div class="questions">${[
      ['下载 IPA 后可以直接安装吗？','下载后需先校验原包并重新签名。Full 需要隧道权限；使用免费 Apple 账户自签时，请先确认有已校验的 Free 包。','/tutorial/#install'],
      ['紫序支持哪些 iOS 版本？',`当前版紫序${install.fullSupport}。教程中关于核心写入的版本限制仅适用于紫序 5.8。单项功能还需核对机型和权限。`,'/compatibility/'],
      ['备份已经导入，为什么系统没变？','保存到本地只增加一份可查阅的副本。确认来源、设备和差异后，才考虑恢复到设备。','/features/86/'],
      ['打开全局高刷就有 120 帧吗？','屏幕规格是上限，实际刷新率还取决于系统、画中画状态和应用。本版属于实验功能。','/features/104/']
    ].map(([q,answer,href])=>`<details name="home-faq"><summary>${q}</summary><p>${e(answer)}</p>${a(href,'查看详细说明 →','text-link')}</details>`).join('')}</div>
    </section>`;
  const sponsors=()=>`<section class="wrap section sponsors" id="sponsors"><p class="eyebrow">致谢</p><h2>紫序首批赞助商</h2>
    <p class="sponsors-note">感谢以下 13 位朋友支持紫序的开发和服务器维护。</p>
    <div class="sponsor-card card"><ol class="sponsor-list">${[
      ['早早睡','Air 27.3b1 6.0.0','¥20'],
      ['用大的16pro 26.5','','¥20'],
      ['18pm 27.01','',''],
      ['巴巴大人','Duo27.3-5.7',''],
      ['Y.T','iPhone16 pm27.3.1正式版',''],
      ['优机堂数码','浦旗17Pro - 27.3',''],
      ['、不忘初心','iphone16PRO-27.3-6.0.0',''],
      ['赵安英硕','dou27.3.1',''],
      ['3235315','17 pm 27.0.1 -5.7.0',''],
      ['靖新｜紫点灰灰','18PM 27.3.1 6.0',''],
      ['Evo','',''],
      ['潇瑞','17 air27.3.1',''],
      ['ℒℴѵℯ 彼岸🥀花开 এ','15pm 27.3.1-6009','']
    ].map(([name,nick])=>`<li><span class="sponsor-name">${e(name)}</span>${nick?`<small>群昵称：${e(nick)}</small>`:''}</li>`).join('')}</ol></div>
  </section>`;
  const versions=()=>`<section class="wrap section" id="versions"><span id="download-section"></span>
    <div class="download-panel" id="signing">
      <div><p class="eyebrow">最新正式版</p><h2>紫序 ${e(stable?.tag)}</h2>
        <p>${e(install.signing)}。Full 含内置 VPN，需 packet-tunnel 权限。免费 Apple 账户自签适用 Free，不含内置隧道。</p>
        <small>${e(install.ota)}</small>
      </div>
      ${qr()}<div class="actions">${primaryDownload()}${freeDownload()}${a('/downloads/','比较包型与校验文件 →','text-link')}</div>
    </div>
    <div class="install-links">${a('/tutorial/#install','签名安装教程 →','text-link')}${a('/tutorial/#certificate','证书与签名说明 →','text-link')}${a('/ota/','查看 OTA 通道 →','text-link')}</div>
    </section>`;
  const nextPreview=()=>`<section class="wrap section" id="next-preview">
    <div class="download-panel">
      <div><p class="eyebrow">下一版预告 · 测试中</p><h2>动口不动手。</h2>
        <p>紫序正在打磨一项全新的能力——语音操控手机。</p>
        <p>无需触碰屏幕，只需开口说一句，点按、滑动、输入，一气呵成。</p>
        <p>它不是外挂，不是插件，而是深度内置于紫序本身：一次安装，完整体验；一如既往，免费开放。</p>
        <p>目前正在封闭测试中。好东西，值得等。</p>
      </div>
    </div>
    </section>`;
  const home=()=>`${hero()}<div id="features">
    ${overview()}${versions()}${nextPreview()}
    <section class="wrap section" id="topics">
      <div class="section-heading"><div><h2>功能专题</h2><p>结合真机截图，了解功能入口与使用限制。</p></div>${a('/guide/','进入功能中心 →','text-link')}</div>
      <div class="grid three stories">${topics.map(topic).join('')}</div>${compare()}
    </section>
    ${common()}${frames()}${film()}</div>
    <section id="compatibility"><div class="wrap section"><h2>设备兼容性查询</h2>
      <p>当前版紫序${e(install.fullSupport)}${install.minimum?'，最低安装要求为 iOS '+e(install.minimum):''}。输入机型与系统版本，查看目标功能的适用条件。</p>${checker()}</div></section>
    ${gettingStarted()}${faq()}${community()}${sponsors()}${lightbox()}`;
  const experience=()=>`<section class="mast wrap" id="app-preview"><p class="eyebrow">产品体验</p><h1>浏览五个主界面</h1>
    <p>${e(source)}。左右滑动浏览录屏截帧，点按放大或打开对应教程。</p>
    <div class="actions"><a class="button primary" href="#video" data-jump-film>${icon('play')}播放真机录屏</a>${btn('/tutorial/','打开使用教程')}</div></section>
    <div class="wrap tour" data-embla>
      <div class="embla-viewport" data-embla-viewport>
        <div class="embla-container">
          ${screens.map(([id,label,desc,route],i)=>`<figure class="embla-slide" id="tab-${id}">${zoom('native-'+id,'紫序'+label+'页','tour-shot',i===0)}
      <figcaption><h2>${label}</h2><p>${desc}</p>${feature(route,'查看教程 →')}</figcaption></figure>`).join('')}
        </div>
      </div>
      ${carouselNav('五个页面位置')}
    </div>
    ${film()}
    <section class="section wrap"><h2>相关功能与教程</h2><div class="common-list">${[
      ['intelligence','Apple 智能',1],['esim','eSIM 与地区',3],['create','应用启动图',51],['network','网络环境检测',75],
      ['tools','IPA 检查',85],['engine','智能故障诊断',71],['security','配置备份',86],['dvt','虚拟定位',14]
    ].map(([id,title,n])=>`<a id="${id}" href="/features/${n}/">${icon('book')}<span>${title}</span>${icon('arrowRight')}</a>`).join('')}</div></section>${lightbox()}`;
  return {home,experience,checker,zoom,lightbox,film};
}
