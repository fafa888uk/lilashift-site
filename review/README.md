# 紫序 LilaShift 官网验收记录

2026 年 12 月 13 日 · [打开官网](https://fafa888.uk/) · [网站功能演示](https://fafa888.uk/#video) · [下载与安装](https://fafa888.uk/downloads/)

首页改用紫序图标、真实软件界面和三个独立专题。用户可从首屏切换首页、工具和网络，放大原图，观看录屏，查询适配条件，再按签名说明下载。完整的五页界面和 95 项功能目录分别保留在产品体验与功能中心。

[查看 42 秒网站操作录屏](https://raw.githubusercontent.com/fafa888uk/lilashift-site/c6991ad864373c839730f3613db0211f8b1e57ec/review/interaction.mp4) · [视频分镜](./filmstrip.jpg) · [分享图](./share.jpg)

![正式域名桌面首屏](./desktop.jpg)

## 真实网页截图

首页与查询结果取自正式域名。内页与专题截图由同一套模板在发布前的本地 HTTP 服务渲染。录屏使用桌面 Chrome 真实页面，自动操作鼠标与键盘并显示点击位置，画面尺寸 1440 × 900，25 fps，时长 42.08 秒。录屏中的启动图样例只展示对比控件。随后发布的手机底栏修正不影响桌面录屏。

| 页面 | 1440 × 900 | 820 × 1180 | 390 × 844 |
| --- | --- | --- | --- |
| 首页 | [电脑](./desktop.jpg) | [平板视口](./tablet.jpg) | [手机视口](./mobile.jpg) |
| 产品体验 | [电脑](./desktop-experience.jpg) | [平板视口](./tablet-experience.jpg) | [手机视口](./mobile-experience.jpg) |
| 功能中心 | [电脑](./desktop-guide.jpg) | [平板视口](./tablet-guide.jpg) | [手机视口](./mobile-guide.jpg) |
| 功能详情 | [电脑](./desktop-features-1.jpg) | [平板视口](./tablet-features-1.jpg) | [手机视口](./mobile-features-1.jpg) |
| 兼容性 | [电脑](./desktop-compatibility.jpg) | [平板视口](./tablet-compatibility.jpg) | [手机视口](./mobile-compatibility.jpg) |
| 查询结果 | [电脑](./desktop-result.jpg) | [平板视口](./tablet-result.jpg) | [手机视口](./mobile-result.jpg) |
| 下载 | [电脑](./desktop-downloads.jpg) | [平板视口](./tablet-downloads.jpg) | [手机视口](./mobile-downloads.jpg) |
| 更新日志 | [电脑](./desktop-changelog.jpg) | [平板视口](./tablet-changelog.jpg) | [手机视口](./mobile-changelog.jpg) |
| 帮助中心 | [电脑](./desktop-help.jpg) | [平板视口](./tablet-help.jpg) | [手机视口](./mobile-help.jpg) |
| 关于 | [电脑](./desktop-about.jpg) | [平板视口](./tablet-about.jpg) | [手机视口](./mobile-about.jpg) |
| 隐私与许可 | [电脑](./desktop-legal.jpg) | [平板视口](./tablet-legal.jpg) | [手机视口](./mobile-legal.jpg) |
| OTA | [电脑](./desktop-ota.jpg) | [平板视口](./tablet-ota.jpg) | [手机视口](./mobile-ota.jpg) |
| 状态 | [电脑](./desktop-status.jpg) | [平板视口](./tablet-status.jpg) | [手机视口](./mobile-status.jpg) |
| 404 | [电脑](./desktop-404.html.jpg) | [平板视口](./tablet-404.html.jpg) | [手机视口](./mobile-404.html.jpg) |

[320 像素窄屏](./narrow.jpg) · [1024 像素窗口](./laptop.jpg) · [手机横屏视频](./landscape-video.jpg) · [Chrome 200% 缩放](./zoom.jpg)

[核心功能总览](./desktop-highlights.jpg) · [国行 AI](./desktop-intelligence.jpg) · [eSIM](./desktop-esim.jpg) · [App 启动图](./desktop-create.jpg) · [播放器](./desktop-video.jpg) · [下载区](./desktop-versions.jpg)

## 版本与素材

- 下载来自[正式发布数据](https://github.com/fafa888uk/lilashift-site/blob/161ed6e014a7d9e2b2f61e1e021a92244f10e547/data/releases.json)。版本 v5.5.2，构建 55020001，最低 iOS 26.0。安装包需重新签名。复核下载得到 23,059,385 字节，SHA-256 为 `12775fecfa7446ace63b2f34d88b402d862d8360dccd995a5eebd976952de085`。
- [素材清单](https://github.com/fafa888uk/lilashift-site/blob/161ed6e014a7d9e2b2f61e1e021a92244f10e547/data/captures.json)记录 5.5.0 的繁体中文界面。首页、工具、网络、个性、我的和 7.5 秒录屏来自 2026 年 12 月 8 日的 iPhone Air，iOS 27.0.1，构建 55000020。短片展示首页、工具与网络。AI 检查和 eSIM 入口来自同型号同系统的 55000019，原拍摄日期未记录，12 月 8 日入库。
- [兼容性记录](https://github.com/fafa888uk/lilashift-site/blob/161ed6e014a7d9e2b2f61e1e021a92244f10e547/data/compatibility.json)没有同时满足正式版构建、设备、销售地区、完整系统版本和功能的验证条目。无匹配时逐项显示“暂无验证记录”。功能目录的历史结论不会作为当前组合的验证结论。
- 暂缺 5.5.2 对应的中文实机截图、AI 输入到输出、eSIM 套餐添加至激活与蜂窝联网，以及同一 App 修改前后重开的实拍。对比配色示例已标注，访客可选择自己的两张截图在本机对照。

## 构建、发布与测试

官网分支 `site/software-showcase-20261213` 和 `fix/mobile-compatibility-visibility` 均已合入 `main`。发布前后 `data/releases.json` 的 Git 对象相同。没有调整 App、签名、IPA 或 OTA 状态。

| 项目 | 记录 |
| --- | --- |
| 源码 | [首页与共享模板 #16](https://github.com/fafa888uk/lilashift-site/pull/16) · [手机结果防遮挡 #17](https://github.com/fafa888uk/lilashift-site/pull/17) · [main 161ed6e0](https://github.com/fafa888uk/lilashift-site/commit/161ed6e014a7d9e2b2f61e1e021a92244f10e547) |
| 生成与校验 | [两次生成](https://github.com/fafa888uk/lilashift-site/actions/runs/49046132437) · [原有回归检查](https://github.com/fafa888uk/lilashift-site/actions/runs/49046214993) · 106 个内容页和 404、95 个功能详情、内部锚点、静态资源、版本和许可 |
| 浏览器 | [Windows 与 macOS](https://github.com/fafa888uk/lilashift-site/actions/runs/49046176071) · [媒体失败回退](https://github.com/fafa888uk/lilashift-site/actions/runs/49045492665) · [200% 缩放和录屏核验](https://github.com/fafa888uk/lilashift-site/actions/runs/49046008131) |
| 正式环境 | [Pages 部署](https://github.com/fafa888uk/lilashift-site/actions/runs/49046347479) · [域名回查](https://github.com/fafa888uk/lilashift-site/actions/runs/49046409326) · [原始测量](./production.json) |

Windows 测试环境为 GitHub 的 windows-2025-vs2026 镜像，Chrome 158、Edge 158、Playwright Firefox 151。macOS 26 ARM64 使用 Chrome 158、Playwright WebKit 26.5，另用 Safari 27.2 实测界面切换与播放。Chrome、Edge、Firefox、WebKit 检查 320、360、375、390、430、568、768、820、1024、1280、1440、1920、2560 像素宽度，覆盖首页及主要内页。Ubuntu 下另测 402、440、3840 像素。Chrome 有窗口模式以快捷键将 1440 像素窗口放大至 200%，实测内容宽度 720 CSS 像素，9 个页面未出现横向溢出。

核对菜单、键盘、弹层焦点、锚点、搜索、历史链接、录屏播放和拖动、拒绝播放、媒体请求失败重试、延迟加载、本地图片对比、兼容性未知状态、签名提示、二维码、社区与服务地址。关闭脚本和减少动态效果也做了回归。手机底栏在进入查询区域前收起，实测 320、360、375、390、430、640 像素宽度的最后一项结果可见。

Chrome 还模拟了竖屏、横屏和窄分屏的上边缘、左右边缘与底部安全区，确认导航和底栏留白。

移动结果来自浏览器视口与触摸仿真。App 素材使用真机。官网没有在实体 iPhone、iPad、Android 设备或微信、QQ 客户端上操作。微信提示使用浏览器标识仿真。软键盘、地址栏伸缩、系统手势与移动端原生全屏仍需实测。

## 正式域名性能

在 GitHub 托管的 Ubuntu 26.04 的无头 Chrome 158.0.8127.88 中，每个视口单独新建浏览器上下文，打开正式域名并在加载后等待 2.4 秒。未额外限制网络和 CPU。传输量包括首个文档和浏览器记录的已下载资源。单次实验仅代表当次环境。

| 视口 | 尺寸 | LCP | CLS | 初始传输 |
| --- | --- | --- | --- | --- |
| 电脑 | 1440 × 900 | 668 ms | 0.0005 | 225.9 KiB |
| 手机视口 | 390 × 844 | 164 ms | 0 | 103.8 KiB |
| 平板视口 | 820 × 1180 | 184 ms | 0 | 315.5 KiB |

检查了 15 个页面或清单地址，其中错误路径正确返回 404。比对 21 个资源的实际内容。视频类型为 `video/mp4`，分段请求返回 206。三种视口在操作前均未下载视频，播放后跳转到第 4 秒并继续播放。检查范围内没有出现脚本错误。外部服务只核对公开网址响应，没有登录、下单或安装应用。

本次回查于北京时间 2026 年 12 月 13 日 08:35 开始。[正式分支回归记录](https://github.com/fafa888uk/lilashift-site/actions/runs/49046348592) · [六种触屏尺寸](https://github.com/fafa888uk/lilashift-site/actions/runs/49046132437) · [200% 窗口实测数据](./zoom.json)
