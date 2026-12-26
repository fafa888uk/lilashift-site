import {handbook} from './handbook.mjs';
import {readingFor} from './references.mjs';
import {icon} from './presentation-v3.mjs';
import {lessons,issues} from './lessons.mjs';
import {supportStatus} from './support-v3.mjs';

// Routes are permanent bookmarks. The order of the catalog is deliberately independent.
export const redirects=new Map([[102,75],[103,97]]);
export function learning({guide,e,a,btn,copy,present,site,hub,groups,dev,installInfo,hasFree}){
  const book=handbook({e,a,btn,copy,dev});
  const entries=guide.features;
  const byNumber=new Map(entries.map(f=>[f.route,f]));
  const version=e(guide.sourceVersion);
  const featurePath=f=>'/features/'+f.route+'/';
  const steps=items=>`<ol class="step-list">${items.map(item=>`<li>${e(item)}</li>`).join('')}</ol>`;
  const links=refs=>refs?.length?`<div class="doc-links">${refs.map(([href,label])=>a(href,label,'text-link')).join('')}</div>`:'';
  const topics=ids=>`<div class="related">${ids.map(id=>byNumber.get(id)).map(f=>a(featurePath(f),f.title)).join('')}</div>`;
  const shot=(key,label)=>`<figure class="lesson-screen">${present.zoom(key,label,'instruction-shot')}<figcaption>${e(label)}<br>58000047 真机参考 · 点按放大</figcaption></figure>`;
  const siri=()=>`<figure class="siri-demo">
    <div lang="zh-Hant" class="ios-diagram" role="img" aria-label="Siri 系統設定示意：延伸功能下的 ChatGPT 和自動圖像查詢">
      <div><strong>Siri</strong><span>語言 <em>中文（國語）</em></span><small>延伸功能</small>
      <span>ChatGPT ${icon('arrowRight')}</span><span>自動圖像查詢 <i></i></span></div>
    </div><figcaption>iOS 系统设置示意 · 繁体中文<br>不同地区、机型和语言的选项会有差异。</figcaption></figure>`;
  const route=(id,title,sub,body)=>`<details id="${id}" class="how-route">
    <summary><span><b>${e(title)}</b><small>${e(sub)}</small></span>${icon('chevron')}</summary>
    <div>${body}</div></details>`;
  const method=(id,title,sub,rows,refs)=>route(id,title,sub,steps(rows)+links(refs));
  const link=(id,label)=>a('/tutorial/#'+id,label,'text-link');
  const certificate=()=>route('certificate','证书与签名服务','免费签名、购买证书与签名服务的区别',book.certificate());
  const install=()=>`<section class="chapter installation-chapter" id="install">
    <div class="chapter-hd"><span>01</span><h2>下载与安装</h2></div>
    <p>先核对设备和权限，再按包型选择一种签名方式。</p>${book.kit()}
    <div class="learn-card">
      <h3 id="download">选择安装包</h3>
      <p>${e(installInfo.short)}。更新前请备份，并核对签名团队与应用标识。Full 和 Free 不一定同时发布。</p>
      <div class="choice-grid">
        <a href="/downloads/#full"><b>Full <small>含内置 VPN</small></b><span>已有支持 packet-tunnel 的证书，并能为主应用和扩展签名。</span><strong>查看 Full 下载 ${icon('arrow')}</strong></a>
        <a href="/downloads/#free"><b>Free <small>免费账户</small></b><span>用自己的 Apple 账户自签。保留分享扩展，不含内置 VPN 隧道。</span><strong>${hasFree?'查看 Free 下载':'暂无同构建已校验包'} ${icon('arrow')}</strong></a>
      </div>
      <p class="inline-tip">签名前，先在「文件」中确认后缀为 .ipa。${a('/help/#install-check','在本机核对文件大小和 SHA-256 →','text-link')}</p>
      ${certificate()}
    </div>
    <div class="learn-card" id="tools">
      <h3>选择签名方式</h3><p>请从作者的官方渠道获取工具。仅在自己的设备上输入密码和验证码。</p>
      <h4>免费 Apple 账户 · 仅适用于 Free</h4>
      ${method('iloader','iLoader','Windows / macOS / Linux · 数据线安装',[
        '从 iLoader 项目主页下载对应系统版本。按其安装页配好 USB 连接组件；Windows 按提示安装驱动，Linux 检查 usbmuxd，macOS 使用系统组件。',
        '用支持传输数据的线连接设备，解锁并确认信任这台电脑。在 iLoader 里核对设备名，不显示时先换线或 USB 接口。',
        '选择安装本地 IPA（不是安装商店），导入文件名带 Free 的紫序原包，用自己的 Apple 账户完成登录和验证，选择自己的个人团队。',
        '等安装完成再拔线。首次打开如提示未受信任或需要开发者模式，按下方「安装后的系统提示」操作。记录到期日期，提前重新签名。'
      ],[['https://iloader.app/','iLoader 官网 ↗'],['https://github.com/nab138/iloader','项目与发行版 ↗']])}
      ${method('altstore','AltStore Classic','Windows / Mac · 通过 AltServer 安装和刷新',[
        '下载 AltServer。Windows 按 AltStore 当前文档安装 Microsoft Store 版 iTunes，Mac 使用 Finder。USB 连接并信任后，在电脑端核对设备，按需开启 Wi-Fi 同步。',
        '运行 AltServer，在菜单里选 Install AltStore 和自己的设备。在本人电脑上登录个人 Apple 账户，在手机上完成信任。',
        '保持 AltServer 运行，设备通过数据线或同一局域网连接。把 Free 包存到「文件」，打开 AltStore → My Apps → ＋，选择该文件。',
        '免费个人签名通常为 7 天，在 My Apps 核对有效期。续签时先确认 AltServer 可连接，再点 Refresh All；以到期日确实延后为准。'
      ],[['https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows','Windows 图文 ↗'],['https://faq.altstore.io/altstore-classic/how-to-install-altstore-macos','Mac 图文 ↗'],['https://faq.altstore.io/altstore-classic/your-altstore','使用手册 ↗']])}
      ${method('sidestore','SideStore','首次安装按项目向导，后续在设备上刷新',[
        '按 SideStore 当前安装向导准备电脑和手机，先装好 SideStore 及其要求的连接组件。涉及设备配对的资料保存在本机，不传群。',
        '完成官方向导中的设备连接设置，按向导在 LocalDevVPN 中连接，再回 SideStore 用自己的 Apple 账户登录。只在有需要时启用其本地连接配置，避免与其他 VPN 抢占连接。',
        '把紫序 Free 存入「文件」。打开 SideStore 的 My Apps，点 ＋，选 Free IPA。若提示额度不足，先核对已签应用和扩展占用。',
        '等安装记录和有效期出现，打开紫序确认版本。到期前按 SideStore 说明在所需网络条件下刷新，确认新有效期。'
      ],[['https://docs.sidestore.io/docs/installation/install','SideStore 安装图解 ↗']])}
      <h4>已有证书 · 在手机上签名</h4>
      ${route('bundle-id','先检查签名 ID','随机包名、通配和免费账户的区别',`
        <p><b>绑定指定包名（包括随机包名）</b>：从自己的描述文件中复制绑定的应用标识 Bundle ID，粘贴到「签名 ID / 应用标识」栏。逐字核对大小写、点号与空格。别把团队编号、证书名称或 App 显示名当成包名。</p>
        <p><b>通配证书、免费账户</b>：通常保留工具自动分配的标识。通配不代表具备 VPN 等特定权限；Full 还需核对隧道扩展是否能单独匹配。</p>
        <p>覆盖安装时，包名或签名团队变了都可能导致安装冲突或产生另一份 App。先导出备份，保留旧版，不要用卸载来测试。</p>`)}
      ${method('quan-neng','全能签','向全能签作者获取工具，菜单名称以所用版本为准',[
        '从作者处购买并安装全能签。在证书管理里导入自己的签名材料和匹配的描述文件，检查本机是否在允许范围内。',
        '把下载的原包分享到全能签或在文件页导入，加入应用库。在待签名应用中核对版本和 Full / Free。',
        '点签名，按上方「签名 ID」规则核对标识，选匹配的证书与描述文件。Full 缺少隧道权限时暂停，重新选择包型。',
        '签名成功后从已签名列表选择安装，按系统提示确认。打开紫序，进入「签名体检」核对包名、有效期和权限。'
      ],[['/tutorial/#bundle-id','怎样核对签名 ID →']])}
      ${method('qing-song','轻松签','向轻松签作者获取工具，使用自己的证书',[
        '从作者处购买并安装轻松签。在文件列表导入证书和描述文件，只在本机输入证书密码；到证书管理核对期限与设备。',
        '将下载好的 IPA 导入文件列表，点该文件，选择导入应用库。到「应用 → 未签名」选择正确的紫序包。',
        '点「签名」，核对证书与签名 ID，检查签名工具是否保留了所需的扩展。Full 需同时支持 Packet Tunnel。若提示扩展不匹配，取消并检查包型，而不是忽略提示。',
        '在「已签名」里点安装。安装完成后返回主屏幕核对能否启动，再做首次备份。'
      ],[['/tutorial/#bundle-id','怎样核对签名 ID →']])}
      ${method('trust','安装后的系统提示','只在系统要求时操作',[
        '如果出现「未受信任的开发者」，在「设置 → 通用 → VPN 与设备管理」核对开发者身份，只信任自己确认的来源。没有对应提示可略过。',
        '如果系统明确要求开发者模式，先了解其影响，再在「设置 → 隐私与安全性 → 开发者模式」按系统提示重启并确认。受管理设备请咨询管理员。',
        '从主屏幕打开紫序，核对「我的」中的版本。出现「无法验证完整性」时，检查网络、证书状态、签名 ID 与描述文件，保留旧数据。'
      ],[['https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device','Apple 开发者模式说明 ↗'],['/help/#troubleshoot','逐项排查安装错误 →'],['/tutorial/#after-install','第一次打开紫序 →']])}
      ${route('token','沙盒令牌与紫序令牌助手','随机包名证书需要时使用，官方助手下载',`<p>用随机包名证书签名时，状态栏、角标、钱包卡面等个性化工具需要一条沙盒令牌。通配证书或免费签通常不需要。令牌用紫序官方的「紫序令牌助手」生成，不要再用旧版助手包。</p><ol class="step-list"><li>下载紫序令牌助手 1.0.5 未签名 IPA（下方链接，Safari 下载后分享到全能签或轻松签导入）。</li><li>用带 Siri 权限的证书签名，签名时把包名改成证书绑定的包名，大小写完全一致；免费 Apple ID 不行。助手必须用与紫序不同的 ID 签名：用同一个 ID 先后签助手和紫序，iOS 会当成同一个 App，后装的覆盖先装的（桌面会出现两个紫序、助手被覆盖消失）。绑定包名证书（包名与证书绑定的包名一致）通常不需要令牌，可跳过本页直接用紫序。</li><li>安装打开助手，1.0.5 会自动生成令牌，失败时点「重新生成」。三条令牌逐条生成并验证；用户资料库那条若未通过，多为系统不开放，重试一次仍不行也不影响紫序核心功能。</li><li>点「复制令牌并回到紫序」，紫序会自动识别剪贴板并导入；没自动导入就到紫序令牌页手动粘贴。</li><li>设备重启后令牌可能失效，重新打开助手生成一次即可。令牌和运行日志不要发到网页、群聊或截图里。</li></ol><div class="doc-links"><a class="text-link" href="https://fafa888.uk/assets/token-helper/LilaShiftTokenHelper-1.0.5-unsigned.ipa">下载紫序令牌助手 1.0.5 IPA ↗</a></div>`)}
    </div>
  </section>`;

  const lessonImage=l=>l.diagram?siri():shot('native-'+l.shot,l.caption);
  const chapter=(l,n)=>`<section class="chapter" id="${l.id}">
    <div class="chapter-hd"><span>${String(n+2).padStart(2,'0')}</span><h2>${e(l.title)}</h2></div>
    <div class="learn-card">
      <div class="lesson-layout">
        <div><p class="lesson-intro">${e(l.intro)}</p>${steps(l.steps)}<p class="inline-tip">${e(l.tip)}</p></div>
        ${lessonImage(l)}
      </div>
      ${links(l.refs)}${topics(l.links)}
    </div>
  </section>`;
  const shortNames=['首次打开','备份与恢复','个性化','订阅与 VPN','壁纸创作','Siri 与智能','eSIM','文件与清理','更新与续签'];
  const side=[['install','下载与安装'],['service','购买与远程协助'],...lessons.flatMap((l,i)=>l.id==='network'?[[l.id,shortNames[i]],['environment','节点与环境']]:[[l.id,shortNames[i]]]),['troubleshoot','问题排查'],['list','全部功能'],['dev-preview','版本与旧入口']];
  const commonSearch=[['签名证书','certificate'],['配置备份','backup'],['网络环境','environment']];
  const quickLessons=[['service','购买与远程协助','免费远程 远程操作 两瓶红牛 证书购买 开发者 联系 协助签名'],['environment','节点和环境怎么选','环境不干净 网络异常 节点购买 购买节点 DNS IP 出口'],['prepare','安装工具清单','安装前 电脑 准备 材料'],['group-join','加入微信官方群','微信 官方群 社群 扫码 群组'],['install','下载与安装','ipa 安装 下载 最低系统 Full Free'],['iloader','iLoader 安装','电脑 apple id 免费签名'],['altstore','AltStore Classic 安装','电脑 免费签名 altserver'],['sidestore','SideStore 安装','免费签名'],['quan-neng','全能签安装','手机证书'],['qing-song','轻松签安装','手机证书'],['bundle-id','签名 ID 怎么填','包名 bundle id 随机 通配'],['trust','系统信任与开发者模式','安装 提示'],['certificate','没有证书怎么办','邮箱 联系开发者 购买证书 价格'],['token','美化访问权限','令牌 助手 沙盒令牌 紫序令牌助手'],...lessons.map(l=>[l.id,l.title,l.intro])];
  const directory=()=>`<section class="chapter" id="list"><div class="chapter-hd"><h2>全部功能</h2><span>${entries.length}</span></div>
    <p>按分类展开查看，或${a('/guide/','按状态筛选 →','text-link')}。每篇教程都列出使用条件、操作步骤、验证与恢复方法。</p>
    <div class="learn-card lesson-directory">${groups.map(([name,items])=>route('group-'+items[0].route,name,items.length+' 项',
      `<div class="catalog-links">${items.map(f=>`<a href="${featurePath(f)}" data-lesson-index="${e([f.title,f.alias,f.english,f.category,f.purpose,f.entry,...(f.sections||[]).map(s=>s.title)].join(' '))}"><span>${e(f.title)}</span><small>${e(supportStatus(f).label)}</small></a>`).join('')}</div>`)).join('')}</div>
  </section>`;
  const tutorial=()=>`<section class="learn-head mast"><div>
    <p class="eyebrow"><span class="edition-dot"></span>教程版本　v${version}</p>
    <h1>使用教程</h1>
    <p>按步骤完成安装和备份，或搜索功能名称查看图文教程。</p>
    <div class="learn-search" role="search" data-lesson-search hidden>
      <label>${icon('search')}<input id="q" type="search" aria-label="搜索教程" autocomplete="off" placeholder="搜索 ${entries.length} 项功能和安装教程"></label>
      <div class="lookup" hidden><div><p role="status" id="count"></p><button type="button" data-clear-query>清除</button></div>
        <div class="lookup-links" data-lesson-matches></div>
      </div>
      <template id="lesson-suggestions">${quickLessons.map(([id,label,extra])=>`<a href="#${id}" data-lesson-index="${e(label+' '+extra)}"><span>${e(label)}</span><small>教程</small></a>`).join('')}</template>
    </div>
    <div id="chips">${commonSearch.map(([label,id])=>link(id,label)).join('')}${link('list','全部 '+entries.length+' 项 →')}</div>
    </div>
    ${book.cover()}
  </section>
  ${book.start()}
  <div class="book-invite" id="group-join">${book.community()}<span>交流使用经验，接收版本通知。</span>${link('service','证书、节点与远程协助 →')}</div>
  <div class="learn-grid">
    <nav class="lesson-nav" aria-label="教程章节">
      <label hidden>章节<select data-chapter-select>${side.map(([id,name])=>`<option value="${id}">${e(name)}</option>`).join('')}</select></label>
      <div><b>本页目录</b>${side.map(([id,name])=>`<a href="#${id}">${e(name)}</a>`).join('')}</div>
    </nav>
    <div class="learn-content">
      ${install()}${book.service()}${lessons.map((l,i)=>chapter(l,i)+(l.id==='network'?book.network():'')).join('')}
      <section class="chapter" id="troubleshoot"><div class="chapter-hd"><h2>问题排查</h2></div>
        <div class="learn-card">${issues.map(([q,reply,target],i)=>route('issue-'+i,q,'',`<p>${e(reply)}</p>${a(target.startsWith('#')?'/tutorial/'+target:target,'查看对应步骤 →','text-link')}`)).join('')}</div>
        <p>仍未解决？${a('/help/#feedback','整理一份不含隐私的反馈 →','text-link')}</p>
      </section>
      ${directory()}
      <section class="chapter learn-card dev-preview" id="dev-preview">
        <h2>目录版本与历史入口</h2>
        <p>教程基于紫序 ${version}，共 ${entries.length} 篇。配图标有实际构建号，仅用于定位入口。请按当前版本和设备核对适用条件。</p>
        ${topics([127,125,130,113,126,128,129])}
        <h3>以下 7 个旧入口已移除</h3>
        <div class="related">${guide.archived.map(f=>a(featurePath(f),f.title)).join('')}</div>
        ${links([[hub+'/tree/'+guide.generatedFrom+'/GestaltX','核对项目源码 ↗'],['/changelog/','更新日志 →']])}
      </section>
    </div>
  </div>${present.lightbox()}`;

  // Bright callouts are separate from the original footage; the linked
  // images remain unmodified. Coordinates refer to the 448×960 source frame.
  const walk=f=>f.flow?`<div class="flow-diagram"><span>操作路线 · 示意</span>${f.flow.map((action,i)=>`<div><i>0${i+1}</i>${e(action)}</div>`).join('')}</div>`:`<div class="walk" data-walk>
    ${f.frames.map(({shot:key,label,rect},i)=>`<figure class="lesson-screen" data-frame="${i}">
      ${present.zoom(key,label,'instruction-shot',!i,'',rect)}
      <figcaption><b>${e(label)}</b><small>58000047 旧版入口参考 · 点按放大</small></figcaption>
    </figure>`).join('')}
    ${f.frames.length>1?`<div class="walk-pager" role="group" aria-label="切换步骤插图" hidden>${f.frames.map(({label},i)=>`<button type="button" data-frame-index="${i}" aria-label="图 ${i+1}：${e(label)}" aria-pressed="${i===0}">图 ${i+1}</button>`).join('')}</div>`:''}
  </div>`;
  const featurePage=f=>{
    const index=entries.indexOf(f);
    const prev=entries[index-1],next=index<0?null:entries[index+1];
    const companion=lessons.find(l=>l.links.includes(f.route));
    const related=entries.filter(x=>x.category===f.category&&x!==f).sort((x,y)=>Math.abs(entries.indexOf(x)-index)-Math.abs(entries.indexOf(y)-index)).slice(0,4);
    const data=supportStatus(f);
    const source=hub+'/blob/'+(f.status==='legacy'?guide.archiveSource:guide.generatedFrom)+'/GestaltX/'+f.source;
    const side=walk(f);
    return `<article class="unit">
      <nav class="breadcrumbs" aria-label="当前位置">${a('/tutorial/','使用教程')}${icon('arrowRight')}${a('/guide/#feature-'+f.route,f.category)}</nav>
      <header class="unit-hd">
        <div class="unit-meta"><span class="status-tag" data-state="${e(data.id)}">${e(data.label)}</span><span>${e(f.kind)} · ${f.status==='legacy'?'历史说明':'v'+version}</span></div>
        <h1>${e(f.title)}</h1><p>${e(f.purpose)}</p>
        <nav class="unit-jumps" aria-label="本篇导航">${[['entry','准备'],['walk','步骤'],['verify','验证'],['help','排错与恢复'],['support','联系开发者']].map(([id,t])=>a('#'+id,t)).join('')}</nav>
      </header>
      <div class="unit-body${side?' with-screen':''}">
       <div class="unit-main">
        <section class="learn-card">
          <h2 id="entry">功能入口</h2><p class="route-label">${e(f.entry)}</p>
          <h3>准备工作</h3><p>${e(f.prepare)}</p>
          ${f.kind==='预设'&&f.status!=='legacy'?`<p class="inline-tip">点按预设标题查看说明，星标仅用于收藏。操作前请区分本机数据与导入副本。暂存后需核对差异，预览不代表更改已生效。</p>`:''}
          <h3>适用条件</h3>${f.status!=='legacy'&&f.conditions.includes('紫序 5.8')?`<p>当前版紫序${e(installInfo.fullSupport)}。${a('/compatibility/','查询当前版兼容性 →','text-link')}</p>`:''}<p>${e(f.conditions)}</p>
          <h3>所需权限</h3><p>${e(f.permissions)}</p>
        </section>
        <section class="learn-card">
          <h2 id="walk">${f.status==='legacy'?'旧入口变更说明':'操作步骤'}</h2>
          <div class="practice" data-practice="${f.route}">
           <div class="reader-meter" hidden><span role="status"></span><progress max="${f.steps.split('\n').length}" value="0"></progress><button type="button" data-reset>重置进度</button></div>
           ${steps(f.steps.split('\n'))}
          </div>
          ${(f.sections??[]).map(({title,items})=>`<div class="read-deeper"><h3>${e(title)}</h3><ul>${items.map(text=>`<li>${e(text)}</li>`).join('')}</ul></div>`).join('')}
          <h3 id="verify">如何确认结果</h3><p>${e(f.expected)}</p><p>${e(f.confirm)}</p>
          <p class="inline-tip">${e(f.risk)}</p>
        </section>
        <section class="learn-card">
          <h2 id="help">故障排查</h2><p>${e(f.failures)}</p>
          <h3 id="restore">恢复方法</h3><p>${e(f.restore)}</p>
          ${links([['/tutorial/#backup','备份与恢复 →'],['/help/#feedback','反馈问题 →']])}
        </section>
        <section class="learn-card" id="support">${book.help(f)}</section>
        <section class="learn-card">
          <h2>验证依据</h2><p>${e(f.verification)}</p>
          ${links([[source,'对应版本源码 ↗'],['/compatibility/','查看适配条件 →'],...(companion?.refs||[]),...readingFor(f.route)])}
          <div class="actions">${copy(site+featurePath(f),'复制本页链接')}${a('/guide/#feature-'+f.route,'在功能中心查看 →','text-link')}</div>
        </section>
       </div>
       <aside class="unit-aside">${side}${companion?link(companion.id,'专题：'+companion.title+' →'):link('list','查看全部教程 →')}</aside>
      </div>
      ${related.length?`<section class="unit-footer"><h2>同类功能</h2>${topics(related.map(r=>r.route))}</section>`:''}
      <nav class="unit-next" aria-label="相邻教程">${prev?a(featurePath(prev),'← '+prev.title):link('list','← 返回目录')}${next?a(featurePath(next),next.title+' →'):link('list','返回目录 →')}</nav>
    </article>${present.lightbox()}`;
  };
  return {tutorial,featurePage};
}
