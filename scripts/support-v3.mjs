const uses=new Map([
 ['壁纸工坊',['在应用内打开壁纸工坊，导入自己有权使用的素材。','先预览，再使用应用提供的导出入口。','在相册中检查导出文件；想设置壁纸时按系统设置操作。']],
 ['已导入壁纸管理',['在壁纸管理里找到自己导入的素材。','保留一份源文件，确认列表里的预览与文件对应。']],
 ['系统健康评分',['打开诊断与监控，阅读当前设备的只读概览。','核对指标的采样时间和含义；不要把评分用于硬件寿命或安全认证。']],
 ['智能故障诊断',['先记录发生时间和现象，再打开诊断工具查看提示。','分享结果前检查账户、地址及其它识别信息是否已经移除。']],
 ['网络探针',['遇到连接问题时，先确认发生问题的应用和网络。','查看紫序提供的网络诊断摘要；探针失败不等于没有网络，也不等于设备出现故障。']],
 ['设备诊断',['打开设备诊断，阅读状态与权限提示。','只记录能解释问题的字段；缺少读数时不要猜测或通过修改系统强行验证。']],
 ['IPA 安全审计',['在本地选取自己有权检查的 IPA。','阅读静态报告并核对来源与摘要。静态分析不安装或执行文件，也不能保证软件无风险。']],
 ['备份管理',['使用 App 内的备份管理，选取要保留的项目。','通过 App 提供的导出入口留一份备份，把副本保存在不会随卸载消失的位置。','在执行更新前确认文件存在、能读取，并记录源版本。']],
 ['视频海报帧导出',['导入自己有权使用的视频，预览要保留的一帧。','使用导出入口保存，并在相册中确认图像是否完整。']]
]);
const aliases=new Map([
 ['App 启动图／壁纸管理','启动画面 启动图 app launch'],
 ['eSIM 与地区','电子SIM 蜂窝 虚拟SIM esim地区'],
 ['Apple 智能','apple intelligence 苹果智能 ai 设备资格'],
 ['网络探针','延迟 tls quic dns 连接诊断 网络检测'],
 ['备份管理','backup export 配置导出 配置备份'],
 ['Restore Intelligence','restore 恢复 还原 配置恢复'],
 ['壁纸工坊','wallpaper 锁屏 背景 个性化'],
 ['IPA 安全审计','ipa audit 静态检查 安装包检查']
]);
export const aliasFor=feature=>aliases.get(feature.title)??'';
export const howToFor=feature=>uses.get(feature.title)??null;
export function supportStatus(feature){
 // Aurora Web 2.0 five-state vocabulary, mapped only from recorded
 // verification evidence: real-device confirmed -> 正式可用; partial
 // verification record -> 部分设备支持; no separate device record ->
 // 测试中 (ships in the app, not separately device-verified). States
 // without evidence （实验性/暂未开放） are never assigned here.
 const v=String(feature.verification??'');
 if(v.includes('；其中'))return {id:'conditional',label:'部分设备支持'};
 if(v.startsWith('用户真机确认'))return {id:'verified',label:'正式可用'};
 return {id:'pending',label:'测试中'};
}

export function helpContent({e,a,btn,opt,stableOTA,aurora}){
 const minimum=x=>x?.minimumIOS?'iOS '+x.minimumIOS:'以该版本公开清单为准';
 const block=(id,tag,title,items)=>`<section id="${id}" class="section help-article">${opt(tag)}<h2>${e(title)}</h2><ol>${items.map(x=>`<li>${e(x)}</li>`).join('')}</ol></section>`;
 const faqCats=['版本与更新','安装与签名','功能与资格','备份与数据','下载'];
 const faq=[
  ['版本与更新','收到 OTA 更新就能直接安装吗？','不一定。OTA 清单签名验证发布内容，IPA 安装签名要另行核对；安装前请核对应用标识和签名。'],
  ['功能与资格','安装成功，功能为什么没出现？','安装系统门槛与实际功能能力是两回事。核对设备型号、系统构建、权限和服务资格；能力标记不能增加硬件能力。'],
  ['安装与签名','证书过期或 App 闪退，是否要先卸载？','不要先卸载。核对 App 来源、安装包摘要、系统版本、证书及描述文件。能打开旧版本时先导出备份，再按合法签名工具流程续签。'],
  ['备份与数据','诊断报告或备份能直接发给开发者吗？','先检查并移除设备标识、账号、授权信息、密钥与网络地址。不要发送完整私密备份、证书或 Apple ID 验证码。'],
  ['下载','为什么某个旧版本没有下载按钮？','旧记录可以查看；只有通过当前完整性与可用性校验的 IPA 才提供直接下载，撤回或未核验的文件不会推荐。'],
  ['版本与更新','测试版比正式版旧，还能装吗？','通常建议保留正式版。先对照构建号和签名，确认备份可以使用，再决定是否切换。'],
  ['安装与签名','IPA 下载后点开没反应，是坏了吗？','本站 IPA 为需重新签名的发布包，不是点击即装：先核对 SHA-256，再用有效签名安装。'],
  ['功能与资格','国行强开 AI 后，Apple 智能就能用吗？','紫序可以查看 Apple Intelligence 的相关条件。目录中 AI 预设标注 iOS 27 起，能否使用具体服务仍取决于硬件、账号地区、语言和模型下载。请先查询对应设备的记录。'],
  ['功能与资格','能修改系统开机标志吗？','本站介绍的是部分 App 的启动画面。该功能仍在测试，建议保留原图，应用后重新打开同一个 App 进行核对。'],
  ['功能与资格','eSIM 开关打开了，为什么还是不能用？','地区设置只涉及对应的软件入口。添加套餐需要 eUICC 与运营商支持，套餐激活后还要单独核对蜂窝联网。'],
  ['备份与数据','恢复备份能把所有数据恢复吗？','不能保证。恢复以 App 内的可信记录为准，不跨通道、跨设备或跨系统版本假定可恢复；未知项目或校验失败时应停止。']
 ];
 return `<nav class="help-jumps" aria-label="帮助主题">${[['#install','下载与签名'],['#recovery','备份与恢复'],['#troubleshoot','故障排查'],['#faq','常见问题']].map(([link,label])=>`<a class="button secondary" href="${link}">${label}</a>`).join('')}</nav>
 ${block('install','01 / INSTALL','下载、校验与合法签名',[
   '先到站内下载中心选择正式版或测试版。正式版最低系统：'+minimum(stableOTA)+'；Aurora 测试通道：'+minimum(aurora)+'。单项功能还需另外满足设备和权限条件。',
   '下载后核对文件大小与 SHA-256。Windows 可用 PowerShell 的 Get-FileHash -Algorithm SHA256，macOS 可用 shasum -a 256；不一致就不要安装。',
   '可用自备证书签名，或使用电脑和自己的 Apple ID 在可信工具中签名。遵循签名工具的官方安装流程，确认主应用和扩展的授权范围、证书有效期及设备限制。不要交出 Apple ID 密码、验证码或签名私钥。',
   '首次打开先核对版本与 Build，再体验功能。更新之前先导出备份，核对新旧版本的应用标识和签名。'
 ])}<div class="actions">${btn('/downloads/','打开下载中心',true)}${a('/compatibility/','查看设备兼容性 →','text-link')}</div>
 ${block('recovery','02 / RECOVERY','备份与恢复',[
   '升级、换设备或续签之前，先在仍然可用的 App 中导出配置备份，保留独立副本。',
   '记录备份创建版本与目标设备条件；不要假定可跨通道、跨设备或跨系统版本恢复。',
   '如需恢复且 App 提示兼容，使用其内置导入或恢复功能。遇到未知项目、校验失败或权限警告时停止，先保留原包并联系维护者。'
 ])}
 ${block('troubleshoot','03 / TROUBLESHOOT','安装失败与功能排查',[
   '无法安装或闪退：检查 SHA-256、iOS 版本、存储、签名与描述文件。不要反复卸载，因为卸载可能删除本地备份。',
   'App 可打开但没有读数：先检查官方兼容性与权限提示；不要把读取失败当作可以写入的默认状态。',
   '频繁异常：记录可复现步骤、应用版本、iOS 版本和设备系列。先删除序列号、UDID、账号、私密地址和授权凭据，再反馈。'
 ])}${a('/about/#community','找官方频道或开发者 →','text-link')}
 <section class="section" id="faq">${opt('04 / FAQ')}<h2>常见问题</h2>
 <div class="faq-tools" role="search" aria-label="搜索常见问题">
  <div class="guide-field"><label for="faq-query">搜索问题</label><input type="search" id="faq-query" placeholder="例如 OTA、签名、eSIM、恢复"></div>
  <div class="faq-chips" role="group" aria-label="按分类筛选常见问题"><button type="button" data-faq-cat="" aria-pressed="true">全部</button>${faqCats.map(c=>`<button type="button" data-faq-cat="${e(c)}" aria-pressed="false">${e(c)}</button>`).join('')}</div>
  <p id="faq-count" aria-live="polite">共 ${faq.length} 条</p>
 </div>
 <div class="timeline">${faq.map(([cat,q,answer])=>`<details class="card" data-faq-item="${e(cat)}"><summary>${e(q)} <small>· ${e(cat)}</small></summary><p>${e(answer)}</p></details>`).join('')}</div>
 <div class="card" id="faq-empty" hidden><h3>没有匹配的问题</h3><p>换一个关键词，或清除分类筛选后再试。</p></div>
 </section>`;
}
