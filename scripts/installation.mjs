import { icon } from './presentation-v3.mjs';

// Use the same release, verification gate and developer account as the download page.
export function installation({e,a,btn,opt,copy,dev,install,stable,primaryDownload,freeDownload,freePack,verifiedDownload}) {
  const handle='@'+new URL(dev).pathname.slice(1);
  const help=id=>'/help/#'+id;
  const link=(id,label)=>a(help(id),label,'text-link');
  const buy=label=>a(dev,label+' ↗','text-link');
  const pack=verifiedDownload(stable) && stable.asset;
  const verified=pack && Number.isSafeInteger(pack.bytes) && pack.bytes>0 && /^[a-f0-9]{64}$/i.test(pack.sha256);
  const method=(id,symbol,title,hint,body)=>`<details class="install-method" id="${id}">
    <summary><span class="method-symbol">${icon(symbol)}</span><span>${e(title)}<small>${e(hint)}</small></span></summary>
    <div class="method-body">${body}</div></details>`;
  const steps=rows=>`<ol class="install-steps">${rows.map(([name,body])=>`<li><strong>${e(name)}</strong>${body}</li>`).join('')}</ol>`;
  const docs=(url,title)=>a(url,title+' ↗','text-link');
  const finish=`<div class="actions">${link('first-use','已装好，看看怎么用 →')}${link('troubleshoot','安装遇到问题')}</div>`;
  const getIPA=`用 Safari 打开${a('/downloads/','下载中心')}，选择正式版：免费 Apple 账户自签仅适用已校验的 Free 包；Full 需具备 packet-tunnel 权限的证书。在「文件 → 浏览 → 下载项」或 Safari 指定的下载位置找到 .ipa 文件。${a(help('install-check'),'签名前先核对文件')}。`;

  const computer=method('install-computer','computer','电脑安装','Windows 或 Mac · 使用自己的 Apple 账户',`
    <p>使用电脑和自己的 Apple ID（Apple 账户）签名时，请先确认下载中心有已校验的 Free 包。可以先试 AltStore Classic 或${a('/tutorial/#iloader','iLoader')}，无需另购证书。免费签名有有效期，扩展和共享权限也可能受限。</p>
    ${steps([
      ['在电脑上安装 AltServer',`打开${a('https://altstore.io/','AltStore 官网')}，选择 AltStore Classic，按系统下载 AltServer。
        <div class="platforms">
          <p><b>Windows</b>　从 Microsoft Store 安装 iTunes。解压 AltInstaller.zip，运行 Setup.exe，安装后以管理员身份启动 AltServer，在任务栏右下角找它的图标。</p>
          <p><b>Mac</b>　解压后将 AltServer 拖进「应用程序」并打开，屏幕顶部菜单栏会出现它的图标。</p>
        </div>`],
      ['连接并信任这台电脑','用数据线连接 iPhone，解锁后确认是自己的电脑，再点「信任」。Windows 在 iTunes 登录并选中设备，开启 Wi-Fi 同步。Mac 在「访达」选中 iPhone，勾选「连接到 Wi-Fi 时显示此 iPhone」。点「应用」。'],
      ['把 AltStore 装到 iPhone','点电脑上的 AltServer 图标 → Install AltStore → 选择你的 iPhone。在本机工具中使用自己的 Apple 账户完成登录。等主屏幕出现 AltStore 图标。'],
      ['首次打开 AltStore','如提示未受信任，进入「设置 → 通用 → VPN 与设备管理」，只确认自己的开发者账户。到「设置 → 隐私与安全性 → 开发者模式」阅读提示，按系统要求开启、重启并再次确认。'],
      ['在 iPhone 下载紫序',getIPA],
      ['用 AltStore 安装紫序','保持 AltServer 运行，电脑与手机连接同一局域网，或保持数据线连接。打开 AltStore → My Apps（我的应用）→ 左上角「＋」，选中紫序 Free IPA。按提示登录同一账户，询问是否保留扩展时选保留。等安装进度结束，在主屏幕打开紫序。'],
      ['到期前刷新',`免费个人签名通常 7 天到期。保持 AltServer 可连接，在 My Apps 点 Refresh All，确认剩余天数已经更新。${a('https://developer.apple.com/cn/help/account/basics/about-your-developer-account','查看 Apple 账户限制 ↗')}`]
    ])}
    <div class="actions">${docs('https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows','Windows 图解')}${docs('https://faq.altstore.io/altstore-classic/how-to-install-altstore-macos','Mac 图解')}</div>${finish}`);

  const phone=method('install-phone','phone','手机安装','iPhone · 已有证书和可用的签名工具',`
    <p>以下以已装好的 Feather 为例。${a('https://github.com/claration/feather/wiki/','Feather 项目指南 ↗')}。也可以查看${a('/tutorial/#quan-neng','全能签')}、${a('/tutorial/#qing-song','轻松签')}和${a('/tutorial/#bundle-id','签名 ID 填写说明')}。还没有签名工具，先向开发者确认签名工具的首次安装方式，或用${a(help('install-computer'),'电脑安装')}。在 Safari 点开 IPA 只能下载文件。</p>
    <div class="method-contact">没有证书？${buy('联系开发者购买证书')}</div>
    ${steps([
      ['备齐签名文件','把你有权使用的 .p12 证书、配套的 .mobileprovision 描述文件保存到「文件」，备好证书密码。收到压缩包时，先在「文件」中解压。证书密码只用于导入文件，与 Apple 账户密码无关。'],
      ['把证书导入签名工具','打开 Feather → 设置（Settings）→ 证书（Certificates）→「＋」。分别导入证书和描述文件，在本机输入证书密码并保存。确认未过期、已包含本机并支持所需扩展。'],
      ['在 Safari 下载紫序',getIPA],
      ['导入并签名','在 Feather 的资料库（Library）导入刚下载的 IPA，点紫序 → 签名（Sign）。选中刚导入的证书，保留扩展并确认授权，开始签名。遇到权限不匹配，先核对描述文件。'],
      ['安装已签名的副本','在已签名（Signed）列表找到紫序，点安装（Install），再确认系统安装提示。回到主屏幕，等图标下载完成再打开。若系统要求开发者模式，按「设置 → 隐私与安全性 → 开发者模式」的提示操作。']
    ])}
    <p class="method-note">不同版本的菜单名称可能略有差别。下次更新前先做备份，尽量沿用同一签名团队和应用标识。</p>${finish}`);

  const other=method('install-other','backup','其他安装方式与续签','SideStore · 已装紫序的用户更新',`
    ${steps([
      ['想在手机上定期刷新',`SideStore 首次安装需要电脑。按${a('https://docs.sidestore.io/docs/installation/prerequisites','准备清单')}安装所需工具，再按${a('https://docs.sidestore.io/docs/installation/install','官方步骤')}完成安装与配对。在手机上按指引启用本地 VPN，进入 My Apps，点「＋」导入已校验的紫序 Free IPA。安装、更新和刷新时要保持该连接，配对文件只留在自己的设备上。`],
      ['已经装过紫序',`在「我的 → 软件更新」查看正式通道。更新前${a(help('recovery'),'导出备份')}，核对版本、签名团队和应用标识。若下载到的是未签名 IPA，仍要按原方式重签。App 内 OTA 不能替代首次安装或证书续签。`],
      ['快到期或已经打不开','先用原工具和原账户刷新。自备证书到期时需更新证书和描述文件，再重新签名安装。先保留旧 App，换团队或卸载可能丢失本地数据。']
    ])}
    <div class="actions">${a('/ota/','查看 OTA 通道 →','text-link')}${link('recovery','备份与恢复 →')}</div>`);

  const verify=method('install-check','shield','校验下载的 IPA','签名前核对文件大小和 SHA-256',`
    ${verified?`<p>此处只核对当前正式版的原始 IPA，按文件大小和摘要识别包型。重签后文件会变化，旧版请去${a('/downloads/','下载中心')}核对对应版本。</p>
      <div class="hash"><b>${e(pack.filename)}</b><span>${e(pack.bytes)} 字节 · SHA-256</span><code>${e(pack.sha256)}</code></div>
      ${freePack?`<div class="hash"><b>${e(freePack.filename)}</b><span>${e(freePack.bytes)} 字节 · SHA-256</span><code>${e(freePack.sha256)}</code></div>`:''}
      <div data-ipa-check data-bytes="${e(pack.bytes)}" data-sha256="${e(pack.sha256)}"${freePack?` data-free-bytes="${e(freePack.bytes)}" data-free-sha256="${e(freePack.sha256)}"`:''} hidden>
        <label for="ipa-file">选择原始 IPA 在本机校验</label>
        <input type="file" id="ipa-file" accept=".ipa" aria-describedby="ipa-local">
        <small id="ipa-local">文件仅在当前浏览器中读取，不会上传。请勿选取证书或私钥。</small>
        <p role="status" aria-live="polite" aria-atomic="true"></p>
      </div>`:'<p>暂时没有可供自动核对的正式版，请先去下载中心确认发布状态。</p>'}
    <p>也可以把原始 IPA 单独放在一个文件夹，在该目录运行下面的命令。请逐位核对完整摘要，不一致就停止安装，重新下载。</p>
    ${[['Windows PowerShell','Get-FileHash -Algorithm SHA256 -Path ./*.ipa'],['macOS 终端','shasum -a 256 ./*.ipa']].map(([title,command])=>`<div class="hash"><b>${title}</b><code>${command}</code>${copy(command,'复制命令')}</div>`).join('')}
    ${link('install','返回安装教程 ↑')}`);

  return `<section class="section install-guide" id="install" aria-labelledby="install-title">
    <div class="install-heading"><div>${opt('01 / INSTALL')}<h2 id="install-title">选择安装方式</h2><p>${e(install.short)}。下载后先校验文件。更新前请先${a(help('recovery'),'备份')}。</p></div>
      <div class="actions">${primaryDownload()}${freeDownload()}${a('/downloads/','版本与校验 →','text-link')}</div>
    </div>
    <div class="install-layout">
      <aside id="certificate" aria-labelledby="certificate-title">
        ${icon('certificate')}<h3 id="certificate-title">证书与签名咨询</h3>
        <p>免费 Apple 账户可以签 Free。若需专用证书，请说明机型、系统版本、包型和 VPN / Siri / 健康权限需求。价格与使用条件以开发者回复为准。</p>
        ${btn(dev,'联系开发者购买证书 ↗',true)}
        <div class="contact-tools">${copy(handle,'复制 '+handle)}${a('mailto:fa@fafa888.uk','邮件咨询','text-link')}</div>
        <p class="method-note">请认准 Telegram 账号 ${e(handle)}。不要向任何人发送 Apple ID 密码、验证码、私钥或证书密码。</p>
      </aside>
      <div class="install-methods">${computer}${phone}${other}${verify}</div>
    </div>
    <p class="install-limits">上述工具提供不同的签名方式，紫序未逐一验证所有组合。主应用与扩展需获得匹配的授权。若缺少共同的 App Group（共享数据权限），可能出现能打开紫序、却无法从其他 App 分享文件的情况。</p>
  </section>
  <section class="section" id="first-use" aria-labelledby="first-use-title">
    <div class="section-head">${opt('QUICK START')}<h2 id="first-use-title">首次使用紫序</h2><p>先核对版本与设备，再查看诊断信息。以下为紫序 5.8.0 真机截帧。</p></div>
    <div class="grid three first-look">
      ${[
        ['profile','核对版本','打开「我的」，对照下载页的版本和构建号。升级前，在这里找到「配置备份」，把副本保存到 App 以外。','我的'],
        ['home','查看本机信息','在「首页」查看机型和系统版本，和「设置 → 通用 → 关于本机」对照。安装成功后，各项功能仍要分别确认适用条件。','首页'],
        ['tools','试用设备诊断','点「工具」，搜索「设备诊断」，查看屏幕、电池或存储信息。需要哪项功能，再决定是否授予对应权限。','工具']
      ].map(([tab,title,desc,label])=>`<article class="card"><a class="screen-sample" href="/experience/#tab-${tab}"><img src="/assets/shots/native-${tab}.webp" width="448" height="960" loading="lazy" alt="打开紫序 5.8.0「${label}」完整真机截图"></a><h3>${title}</h3><p>${desc}</p>${a('/experience/#tab-'+tab,'查看「'+label+'」全图 →','text-link')}</article>`).join('')}
    </div>
    <div class="actions">${btn('/guide/','查找功能用法')}${a('/compatibility/','查看兼容性 →','text-link')}${link('install','返回安装教程 ↑')}</div>
  </section>`;
}
