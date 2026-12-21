import {icon} from './presentation-v3.mjs';

export const joinPath='/community/#wechat-join';
const message='你好，我在使用紫序 v5.8.0（58000054）。\n设备型号 / iOS 版本：\n当前包型：未安装 / Free / Full\n需要：证书 / 签名 / 节点 / 网络环境 / 远程协助\n希望使用的功能：\n操作到哪一步、出现什么提示：\n是否已向开发者购买证书或节点：';
const paths=[
 ['computer','电脑自签','免费账户 · 安装 Free','iloader'],
 ['shield','手机签名','已有证书 · 核对权限','bundle-id'],
 ['network','网络接入','节点、订阅与环境','environment'],
 ['profile','远程协助','购买与协助说明','service']
];
export function handbook({e,a,btn,copy,dev}){
 const contact=()=>`<div class="actions field-actions">${btn(dev,'联系开发者 ↗',true)}${a('mailto:fa@fafa888.uk','fa@fafa888.uk','text-link')}</div>`;
 const community=()=>`<a class="we-join" href="${joinPath}"><span class="group-icon" aria-hidden="true">${icon('profile')}</span><span><b>加入微信官方群</b><small>申请入群 · 查看二维码</small></span>${icon('arrow')}</a>`;
 const start=()=>`<div class="book-shortcuts">${paths.map(([i,title,desc,at])=>`<a href="#${at}"><span>${icon(i)}</span><b>${title}</b><small>${desc}</small>${icon('arrowRight')}</a>`).join('')}</div>`;
 const cover=()=>`<div class="guide-visual"><div class="orbit"></div><div class="cover-device" aria-hidden="true"><img src="/assets/shots/native-common.webp" width="448" height="960" alt="" fetchpriority="high"></div><a href="/experience/#video" class="mini-film">${icon('play')}<span>真机导览<small>44 秒 · 中文字幕</small></span></a></div>`;
 const kit=()=>`<div class="learn-card book-kit" id="prepare">
  <h3>安装前，先准备这四样</h3>
  <div class="kit-list">
   <div><b>设备和系统</b><p>在「设置 → 通用 → 关于本机」记下机型和系统版本。最低 iOS 26.0；核心预设主要适用于 27.0–27.2.1。27.3 beta 2 起（含正式版）不支持核心新写入。先查你要用的那一项。</p></div>
   <div><b>签名工具</b><p>电脑自签：准备可传数据的线、本人 Apple 账户和一台电脑，选 iLoader、AltStore Classic 或 SideStore。手机签名：准备可信的签名工具、本人证书和匹配的描述文件。二选一即可。</p></div>
   <div><b>原包与空间</b><p>从官网取 Full 或 Free 原包。Safari 下载后点下载列表的放大镜，在「文件」里确认扩展名为 .ipa。为下载、解包、签名副本和安装同时留出空间，不要只看安装包大小。</p></div>
   <div><b>联网与备份</b><p>确保日期与时间正确、设备已完成网络登录、能收到账户验证提示。已安装的用户先在旧版导出备份，保存到紫序自身目录之外，再核对原签名团队和应用标识。</p></div>
  </div>
  <p class="inline-tip">第一次试用？只用壁纸创作、浏览手册等基础功能，先选 Free。内置 VPN 需要 Full 和相应权限；健康中心另看 HealthKit。购买节点不会给应用增加签名权限。</p>
  <div class="actions">${a('/compatibility/','核对兼容条件 →','text-link')}${a('#certificate','证书和签名怎么买 →','text-link')}${a('#service','请开发者协助 →','text-link')}</div>
 </div>`;
 const certificate=()=>`<p>用自己的免费 Apple 账户签 Free，不必先购买证书。需要内置 VPN、健康数据等特定能力，或希望开发者代为处理签名，可以直接联系开发者购买证书或签名服务。</p>
 <ol class="step-list">
 <li>先列出机型、系统版本、要安装的包型和目标功能。请开发者确认该设备可用的签名方式，再谈价格和期限。</li>
 <li>只买证书、请人签好应用和购买节点是不同服务。先问交付的是签名材料还是已签安装包，以及到期续签、换机与售后安排。</li>
 <li>自己签名时，.p12 是含私钥的证书材料，.mobileprovision 是描述文件，Bundle ID 是应用标识。核对签发团队、设备范围、有效期和允许的标识，导入工具时仅在本人设备输入证书密码。</li>
 <li>Full 需要支持 Packet Tunnel 的权限、保留隧道扩展且分别匹配主程序与扩展；分享导入需核对共享组。健康中心还要核对 HealthKit。已成功安装不代表每项权限都在。</li>
 <li>安装后打开「签名体检」逐项验证；再打开目标功能检查实际结果。若服务不匹配，先把不含隐私的错误文字发给开发者。</li>
 </ol>${contact()}<div class="doc-links">${a('/features/122/','签名体检图解 →','text-link')}${a('#service','免费远程条件 →','text-link')}</div>`;
 const network=()=>`<section class="chapter" id="environment">
 <div class="chapter-hd"><span>NET</span><h2>节点和网络环境怎么选</h2></div>
 <div class="learn-card">
 <h3>先分清：是连不上，还是出口不符合预期？</h3>
 <ol class="step-list">
 <li>选一个平时能打开的普通网页。记录时间、使用的是 Wi-Fi 还是蜂窝。先在未启用 VPN 时访问；如果这里也失败，先完成网络登录、检查流量和系统时间。</li>
 <li>需要使用内置 VPN，先确认 Full 与签名能力，再导入自己的订阅。只有 Free 时仍可管理节点，但不会因此出现内置隧道。</li>
 <li>在「网络 → 节点」测试线路，选择后连接。核对系统的连接状态，再实际刷新刚才的网页。建连用时、网页响应与持续下载速度是三种不同的指标。</li>
 <li>打开「网络环境检测」，记录出口地区、网络类型、DNS 与 IPv6 的检测状态。按实际分流范围判断，解析服务器所在城市不同不等于泄露；没有检测结果也不表示已通过。</li>
 <li>换用同一订阅下另一条线路，或单独切换 Wi-Fi / 蜂窝复查。每次只改一个条件，区分设备、基础网络、服务端和线路问题。</li>
 </ol>
 <div class="env-grid">
 <div><b>没有节点</b><p>可联系开发者购买。说明使用设备、所需地区和用途，先问流量、有效期、支持的客户端与售后；收到后先导入一条做小范围测试。</p></div>
 <div><b>提示环境异常或“不干净”</b><p>有代理标记、出口不稳定或网络条件不合适，可联系开发者评估、购买合适的节点或网络环境。先核对原因，不承诺换线后特定服务一定可用。</p></div>
 </div>
 <p class="inline-tip">没有适用于所有应用的“纯净分数”。系统、硬件、账号与地区资格需单独核对。请勿公开完整 IP、订阅、二维码或账号资料。</p>
 <div class="related">${[[91,'导入订阅'],[96,'连接 VPN'],[75,'看懂网络检测'],[82,'核对公网 IP'],[78,'检查连接']].map(([i,t])=>a('/features/'+i+'/',t)).join('')}</div>
 ${contact()}</div></section>`;
 const service=()=>`<section class="chapter" id="service">
 <div class="chapter-hd"><span>HELP</span><h2>购买与远程协助</h2></div>
 <div class="learn-card service-panel">
 <h3>不想自己折腾？请开发者远程协助</h3>
 <p>购买签名证书、签名服务、节点或网络环境，均可直接联系开发者。说明你想做什么、当前卡在哪一步；购买前先确认设备与服务是否匹配。</p>
 <div class="fee-grid"><div><span>单次远程操作</span><strong>两瓶红牛 <small>/ 次</small></strong></div><div><span>已向开发者购买证书或节点</span><strong>免费远程</strong></div></div>
 <p>证书或节点任意一项符合即可。只购买其他服务的情况请先向开发者确认。证书、签名与节点本身的价格及期限另询。</p>
 ${contact()}
 <h4>预约前可以这样说</h4><blockquote>${e(message)}</blockquote>${copy(message,'复制咨询模板')}
 <ol class="step-list"><li>预约前先备份数据、关掉通知预览，退出无关的聊天、相册和支付页面。只通过上方官网联系方式确认对方身份及本次操作范围。</li>
 <li>协助期间请全程在场。密码、解锁码、验证码由本人暂停共享后输入；不要向他人发送证书私钥、配对文件、订阅或恢复密钥。</li>
 <li>结束后主动断开协助、关闭共享，检查授权和临时文件。自己重新打开应用，核对构建号、签名到期日、所需功能及备份存放位置。</li></ol>
 ${community()}</div></section>`;
 const help=f=>`<div class="reader-help"><span>${[91,96,75,78,82,123].includes(f.route)?'需要购买节点或检查网络环境？':([95,122,129,85].includes(f.route)?'需要签名证书或协助安装？':'操作卡住了？')}</span>${a('/tutorial/#service','联系开发者 · 远程协助 →','text-link')}${community()}</div>`;
 return {start,community,cover,kit,certificate,network,service,help};
}
