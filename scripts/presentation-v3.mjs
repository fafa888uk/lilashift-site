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

export function presentation({e,a,btn,features,stable,media,matrix,install,primaryDownload,freeDownload,telegram,dev,qr}) {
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
  const lightbox=()=>`<dialog class="lightbox" data-lightbox-dialog aria-label="查看真机截图">
    <div class="lightbox-bar"><p data-lightbox-caption></p><button class="frame-next" type="button" data-next-image hidden>下一张</button><button class="icon" type="button" data-lightbox-close aria-label="关闭预览" autofocus>${icon('close')}</button></div>
    <div class="lightbox-stage"><button type="button" aria-pressed="false" aria-label="切换原图大小" data-zoom><img data-lightbox-img alt=""></button></div>
  </dialog>`;
  const checker=()=>`<form class="compat-form" data-compat-form action="/compatibility/#checker">
    <div class="compat-grid">
      <label>设备型号<input required id="compat-device" name="device" maxlength="60" list="models" placeholder="例如 iPhone Air" autocomplete="off"></label>
      <datalist id="models">${[...new Set(['iPhone Air','iPhone 17 Pro','iPhone 17 Pro Max','iPhone 17','iPhone 16 Pro','iPhone 16','iPhone 15 Pro','iPad Pro',...matrix.records.map(r=>r.device)])].map(d=>`<option value="${e(d)}"></option>`).join('')}</datalist>
      <label>完整系统版本<input required id="compat-ios" name="ios" autocomplete="off" placeholder="例如 27.2.1" pattern="[0-9]{1,2}\\.[0-9]{1,2}(\\.[0-9]{1,2})?( [bB][eE][tT][aA] [1-9][0-9]?)?" title="如 27.2.1 或 27.3 beta 1" maxlength="18"></label>
      <label>销售地区<select required id="compat-region" name="region"><option value="">请选择地区</option>${[['cn','中国大陆'],['hk','中国香港'],['mo','中国澳门'],['tw','中国台湾'],['us','美国'],['jp','日本'],['sg','新加坡'],['other','其他地区']].map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select></label>
      <label>目标功能<select required id="compat-feature" name="feature"><option value="all">智能、eSIM、启动图</option>${matrix.features.map(f=>`<option value="${e(f.key)}">${e(f.label)}</option>`).join('')}</select></label>
    </div>
    <div class="compat-submit"><button type="submit" class="button primary">查询兼容性 ${icon('arrow')}</button><span>按 ${e(stable?.tag??'当前版本')}（${e(stable?.build)}）的版本条件对照，不会读取设备。</span></div>
    <div class="compat-result" data-compat-result role="status" hidden></div>
    <noscript>查询需要 JavaScript。${a('/guide/','查阅功能适用条件')}</noscript>
    <script type="application/json" id="compat-data">${JSON.stringify({version:stable?.tag,build:stable?.build,minimum:install.minimum,testedMinimum:'27.0',allModels:false,features:matrix.features,records:matrix.records}).replace(/</g,'\\u003c')}</script>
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
  const dock=()=>`<nav aria-label="快捷操作" class="dock glass" hidden>
    <a href="/tutorial/">使用教程</a><a href="#versions" class="button primary">下载紫序</a></nav>`;
  const hero=()=>`<section class="hero" id="brand"><span id="aurora"></span>
   <div class="wrap hero-grid">
    <div class="hero-copy">
      <div class="product">
        <img width="66" height="66" src="/assets/lila-icon.webp" alt="">
        <div><strong>紫序 LilaShift</strong><a class="kicker" href="/changelog/#release-${e(stable?.tag)}">${e(stable?.tag)} 正式版 ${icon('arrowRight')}</a></div>
      </div>
      <h1>让你的 iPhone<br>拥有更多可能。</h1>
      <p class="lead">从应用美化、壁纸创作，到签名续签与网络诊断。<br>为 iPhone 和 iPad 打造的开源工具箱。</p>
      <div class="hero-actions">
        <div class="actions">
          <a class="button primary" href="#versions" data-primary>${icon('down')}下载紫序</a>
          <a class="button secondary watch" href="#video" data-watch>${icon('play')}观看真机演示</a>
        </div>
        <p class="install-note">iOS ${e(install.minimum||'26.0')} 起　·　IPA 需重新签名</p>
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
      ${carouselNav('真机截图位置')}
      <div class="native-tabs glass" role="group" aria-label="切换真机界面" data-previews inert>
        ${screens.map(([id,label],i)=>`<button type="button" aria-pressed="${!i}" data-preview="${id}">${icon(id)}<span>${label}</span></button>`).join('')}
      </div>
      <p class="source" aria-live="polite"><span data-current-screen>首页</span> · ${capture.version} 真机录屏截帧 · 点按放大</p>
    </div>
   </div>
   <dialog class="movie" aria-label="观看真机演示"><div class="movie-top"><span>紫序 ${capture.version} · 真机导览</span><button class="icon" aria-label="关闭视频" type="button" autofocus>${icon('close')}</button></div><div data-screening></div></dialog>
  </section>`;
  const film=()=>`<section id="video" class="video-block"><div class="wrap">
    <div><p class="eyebrow">${icon('play')} 真机导览</p><h2>跟着录屏，找到入口。</h2>
    <p>选一段开始看。想动手操作，可以接着读旁边的图文教程。</p>
    <div class="chapter-list">${[
      [0,'首页与设备状态',73],[4.5,'检查版本与更新',92],[10.5,'测量可清理缓存',99],[15,'启动图与图标预览',51],
      [18,'工具与修改后验收',70],[26.5,'订阅和 VPN 连接',96],[35,'创作工具',53],[38,'我的与配置备份',86]
    ].map(([time,title,route])=>`<div><button type="button" data-jump-time="${time}">${icon('play')}<time>00:${String(Math.floor(time)).padStart(2,'0')}</time>${title}</button>${a('/features/'+route+'/','教程 →')}</div>`).join('')}</div>
    <p class="source">${e(source)}<br>约 44 秒 · 真机录屏剪辑 · 无旁白，含中文字幕</p>
    <div class="actions">${a('/experience/#tab-home','浏览五个页面 →','text-link')}</div></div>
    <div class="screening">
      <div class="playback" data-player>
        <video controls muted playsinline preload="none" poster="/assets/shots/native-home.webp" width="448" height="960" aria-label="紫序 5.8 真机导览">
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
    <div class="section-heading"><h2>从这里开始</h2>${a('/tutorial/','全部教程 →','text-link')}</div>
    <div class="start-grid">${[
      ['down','下载与安装','选 Full 还是 Free？','/tutorial/#install'],
      ['shield','签名体检','查看证书与到期时间','/features/122/'],
      ['backup','备份与恢复','把首次备份存到「文件」','/tutorial/#backup'],
      ['search','查找功能','按名称、俗称和状态搜索','/guide/']
    ].map(([symbol,name,desc,url])=>`<a href="${url}"><span class="start-symbol">${icon(symbol)}</span><span><b>${name}</b><small>${desc}</small></span>${icon('arrowRight')}</a>`).join('')}</div>
  </section>`;
  const topics=[
    {id:'intelligence',label:'Apple 智能与 Siri',icon:'ai',title:'先看系统支持，<br>再看智能预设。',file:'native-display',alt:'首页的 Apple Intelligence 与国行 eSIM 入口',desc:'系统自带的 Apple 智能、紫序的能力预设和 Siri 的第三方扩展各有条件。用「设置」看原生服务，用「修改后验收」看配置记录。',condition:'iOS 27.3 对紫序核心新写入的限制，不等于系统原生智能服务不可用。',href:'/tutorial/#siri',action:'分清三种入口',target:'apple'},
    {id:'esim',label:'eSIM 与地区',icon:'sim',title:'已配置，<br>不等于已激活。',file:'native-activation',alt:'国行 eSIM 突破页，显示已配置与地区代码',desc:'紫序显示的是本机配置。添加套餐、激活号码和蜂窝联网，需要在系统设置和运营商侧分别确认。',condition:'请保留正在使用的套餐。不要为了测试删除号码。',href:'/features/3/',action:'查看 eSIM 核对方法',target:'esim'},
    {id:'create',label:'应用启动图',icon:'photo',title:'开屏的一瞬，<br>换上喜欢的照片。',file:'native-launch',alt:'应用启动图设置中的应用更改、恢复原值和图标预览',desc:'先保存原图，选照片后再冷启动应用。下方的图标和名称只作预览。你也可以在这里选两张自己的截图，切换对比。',condition:'仅适用于可读取启动图的应用。对比图片只在本机显示。',href:'/features/51/',action:'查看启动图教程',target:'launch'}
  ];
  const topic=t=>`<section id="${t.id}" class="story-module ${t.id}" data-story-module="${t.id}">
    <div class="wrap story-inner">
      <div class="story-copy">
        <p class="eyebrow">${icon(t.icon)} ${t.label}</p><h2>${t.title}</h2>
        <p class="story-lead">${t.desc}</p><p class="condition">${t.condition}</p>
      </div>
      <figure class="story-media">
        <div class="stage">${zoom(t.file,t.alt,'focus-shot')}</div>
        <figcaption>${t.label} · ${capture.version} 真机录屏截帧</figcaption>
      </figure>
      <div class="story-action">${t.id==='create'?compare():''}<a href="${t.href}" class="text-link">${t.action}${icon('arrow')}</a>
        <a class="text-link" data-target="${t.target}" href="#compatibility">查看适配</a></div>
    </div></section>`;

  const common=()=>`<section class="wrap section more" id="tools">
    <span id="engine"></span><span id="security"></span>
    <div class="section-heading"><h2>首页的八个常用工具</h2>${a('/guide/','浏览 '+count+' 项目录 →','text-link')}</div>
    <div class="common-list">${[
      [97,'studio','应用液态玻璃','核对微信、QQ 等应用的显示效果。'],
      [101,'phone','Duo 全屏适配','核对配置，分别记录内外屏布局。'],
      [75,'network','网络环境检测','查看出口、DNS 与泄露检测结果。'],
      [96,'wifi','VPN 连接','Full 版的隧道与分流设置。'],
      [95,'certificate','签名与自动续签','核对到期时间和刷新结果。'],
      [99,'box','真清缓存','测量、选择与复查释放量。'],
      [14,'pulse','虚拟定位','分清配对、连接和模拟位置。'],
      [106,'tools','状态栏','预览文字调整，了解如何还原。']
    ].map(([id,g,title,desc])=>`<a ${id===75?'id="network"':''} href="/features/${id}/">${icon(g)}<span><b>${title}</b><small>${desc}</small></span>${icon('arrowRight')}</a>`).join('')}</div>
    <div id="app-preview">${a('/experience/','五个底栏页面怎么用 →','text-link')}</div>
  </section>`;
  const faq=()=>`<section class="wrap section support-grid" id="help"><div><p class="eyebrow">帮助</p><h2>常见问题</h2>${a('/help/','前往帮助中心 →','text-link')}</div>
    <div class="questions">${[
      ['下载 IPA 后可以直接安装吗？','这是未签名的文件。用免费 Apple 账户签名请选 Free；Full 需要对应的隧道权限。','/tutorial/#install'],
      ['iOS 27.3 还能用紫序吗？','可以安装。紫序 5.8 的 MobileGestalt 核心新写入受限，常亮、灵动岛等同类预设也受影响。其他工具分别看机型和权限。','/compatibility/'],
      ['备份已经导入，为什么系统没变？','保存到本地只增加一份可查阅的副本。确认来源、设备和差异后，才考虑恢复到设备。','/features/86/'],
      ['打开全局高刷就有 120 帧吗？','屏幕规格是上限，实际刷新率还取决于系统、画中画状态和应用。本版属于实验功能。','/features/104/']
    ].map(([q,answer,href])=>`<details name="home-faq"><summary>${q}</summary><p>${e(answer)}</p>${a(href,'查看详细说明 →','text-link')}</details>`).join('')}</div>
    <div id="community"><h3>与紫序保持联系</h3><a data-community-invite href="/community/">扫码加入微信群 →</a>${a('/community/','官方社群 →')}${a(telegram,'Telegram 更新频道 ↗')}${a('mailto:fa@fafa888.uk','fa@fafa888.uk')}${a('/help/#feedback','反馈问题 →')}</div>
    </section>`;
  const sponsors=()=>`<section class="wrap section sponsors" id="sponsors"><p class="eyebrow">致谢</p><h2>紫序首批赞助商</h2>
    <p class="sponsors-note">感谢以下 13 位朋友的支持，共 150 元，将全部用于紫序的构建额度和服务器开销。名单长期保留。</p>
    <div class="sponsor-card glass"><ol class="sponsor-list">${[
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
    ].map(([name,nick,amount])=>`<li><span class="sponsor-name">${e(name)}</span>${amount?`<b class="sponsor-amount">${e(amount)}</b>`:''}${nick?`<small>群昵称：${e(nick)}</small>`:''}</li>`).join('')}</ol></div>
  </section>`;
  const home=()=>`${hero()}<div id="features">${overview()}${topics.map(topic).join('')}${film()}${common()}</div>
    <section id="compatibility"><div class="wrap section"><p class="eyebrow">设备兼容性</p><h2>我的设备适合用哪些功能？</h2>
      <p>iOS 26.0 起可安装。紫序 5.8 核心预设主要适用于 iOS 27.0–27.2.1。<br>27.3 正式版不支持 MobileGestalt 核心新写入，换证书也不改变此限制。</p>${checker()}</div></section>
    <section class="wrap section" id="versions"><span id="download-section"></span><div class="download-panel" id="signing">
      <div><p class="eyebrow">${e(install.short)}</p><h2>下载紫序 <span>${e(stable?.tag??'')}</span></h2>
      <p>Full 含内置 VPN，需要 packet-tunnel 权限。<br>使用免费 Apple 账户自签，请选择 Free。</p></div>
      ${qr()}<div class="actions">${primaryDownload()}${freeDownload()}${a('/downloads/','包型与文件校验 →','text-link')}</div></div>
      <div class="install-links">${a('/tutorial/#install','签名安装教程 →','text-link')}${a('/tutorial/#certificate','没有证书？联系开发者 →','text-link')}${a('/ota/','查看 OTA 通道 →','text-link')}</div></section>
    ${faq()}${sponsors()}${lightbox()}${dock()}`;
  const experience=()=>`<section class="mast wrap" id="app-preview"><p class="eyebrow">产品体验</p><h1>认识紫序的五个页面</h1>
    <p>${e(source)}。点按真机截帧可放大，逐项教程会告诉你下一步怎么做。</p>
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
    <section class="section wrap"><h2>接下来，试试这些功能</h2><div class="common-list">${[
      ['intelligence','Apple 智能',1],['esim','eSIM 与地区',3],['create','应用启动图',51],['network','网络环境检测',75],
      ['tools','IPA 检查',85],['engine','智能故障诊断',71],['security','配置备份',86],['dvt','虚拟定位',14]
    ].map(([id,title,n])=>`<a id="${id}" href="/features/${n}/">${icon('book')}<span>${title}</span>${icon('arrowRight')}</a>`).join('')}</div></section>${lightbox()}`;
  return {home,experience,checker,zoom,lightbox,film};
}
