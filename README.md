# 紫序官网与手册

[官网](https://fafa888.uk/) · [下载](https://fafa888.uk/downloads/) · [安装](https://fafa888.uk/help/) · [手册](https://fafa888.uk/guide/) · [应用源码](https://github.com/fafa888uk/LilaShift-3.0)

[![紫序官网与 iPhone 真机画面，点击查看分段录屏](assets/lila-share.jpg)](https://fafa888.uk/experience/)

这里维护紫序 LilaShift 的教程、真机录屏和版本信息。安装包由 [LilaShift-3.0 Releases](https://github.com/fafa888uk/LilaShift-3.0/releases) 提供；当前正式版 Full 包另在官网服务器同域镜像一份加速下载（`/dl/` 路径，同一文件、同一 SHA-256，配置见 `data/download-mirror.json`，文件放在服务器同步目录之外，不进仓库）。

- **第一次安装**　先查 [设备兼容性](https://fafa888.uk/compatibility/)，再选包。核对时看构建号和文件名，Free 与 Full 不一定同时更新。
- **找一个功能**　在 [手册](https://fafa888.uk/guide/) 输入名称，或看 [真机演示](https://fafa888.uk/experience/) 找入口。录屏和教程分别标明对应的构建。
- **更新与反馈**　[邮件](https://fafa888.uk/help/#feedback) · [社群](https://fafa888.uk/community/) · [版本记录](https://fafa888.uk/changelog/)

## 本地预览

网站从 `main` 分支发布到 GitHub Pages。在仓库根目录使用 Node.js 22 或更高版本运行：

```sh
node scripts/build-v3.mjs
node scripts/validate-site.mjs
node scripts/health-check.mjs
node scripts/serve-local.mjs 8080
```

打开 [本机 8080 端口](http://127.0.0.1:8080/)。距离上次成功同步超过 24 小时，健康检查会提示。修改后重新生成页面，连同 HTML、站点地图和清单一起提交，以免手改内容被下次同步覆盖。

## 维护网站

| 内容 | 源文件 |
| :-- | :-- |
| 教程 | [功能目录](features.json) · [专题](scripts/lessons.mjs) · [安装路径与页面模板](scripts/learn.mjs) · [外部资料](scripts/references.mjs) |
| 素材 | [素材清单](data/captures.json) · [页面渲染](scripts/presentation-v3.mjs) · [标注与播放](assets/aurora-4.1.js) |
| 下载 | [版本同步](scripts/sync-release-data.mjs) · [同步结果](data/sync.json) |
| 社群 | [社群配置](data/community.json) · [手册内容](scripts/handbook.mjs) |

<details>
<summary><strong>更新教程：保留旧链接，核对素材版本</strong></summary>

`features.json` 驱动 [功能目录](https://fafa888.uk/guide/)、[教程目录](https://fafa888.uk/tutorial/) 和 `/features/{route}/` 详情。`route` 是固定编号，不跟着数组下标变化。旧编号 102 → 75、103 → 97 由 `scripts/learn.mjs` 和旧锚点兼容层处理。

以 5.8.0（58000054，源提交 `6a56bd6`）为例，共有 12 类、122 篇教程（44 项预设、72 个页面、6 个常用入口），另有 7 条历史说明保存在 `archived` 中，保留旧网址和 `archiveSource`。这是目录统计，不代表实机测试通过数。

1. 先对照 `Configuration/AuroraCandidate.json` 核实构建号。发行标签、主分支和打包源码可能不同。`source` 指向 `generatedFrom` 对应的公开文件和行号。
2. 核对页面入口、使用条件、操作、验证、失败处理和恢复路径，再更新快照。下载数据与教程可以分别更新。
3. `prepare` 记录准备工作，`steps` 每行一步，`sections` 可列子功能，`confirm`、`failures`、`restore` 分别记录验证、排错与撤回。
4. 缺少对应版本的实拍图时，用 `flow` 绘制文字路线。不要借用别的功能截图。旧画面标明实际构建号，例如 58000047。

手册的准备清单、联系方式、远程协助条件与社群入口 `/community/#wechat-join` 由 `scripts/handbook.mjs` 维护。`assets/handbook.css` 和 `assets/handbook.js` 只在手册页加载。勾选进度存在浏览器本地，更新教程版本时一并更新存储键。

</details>

<details>
<summary><strong>录屏、截图和浏览器检查</strong></summary>

`data/captures.json` 首项标明真机素材来源。`frames` 中的 `rect` 按 448 × 960 截帧使用「左、上、宽、高」坐标，标注和放大层共用。标注以图中实际位置为准，区分系统示意图与真机画面。出现功能入口不代表已经在设备上生效。

只提交筛选和脱敏后的公开画面。原始录屏、称呼、位置、证书、订阅和配对资料留在本地。更新视频时同步更新字幕、章节和图注。

`assets/native.css` 与 `assets/native.js` 负责主题、移动导航和教程搜索。首屏不自动加载 MP4，站外资料使用链接。

按照 [网站检查工作流](.github/workflows/site-check.yml) 安装 `playwright-core` 和 Chromium，再运行 `node scripts/test-aurora.mjs`。可用环境变量 `BROWSER_EXE` 指定本机 Chrome。触屏模拟只检查网页交互，iPhone 应用另做真机测试。

</details>

<details>
<summary><strong>下载版本、置顶和文件校验</strong></summary>

可选配置 `data/download-pin.json` 用于指定官网置顶的构建号与配套包型。只影响下载区与首页按钮，不影响 GitHub Release、OTA 或教程。半小时一次的同步不会覆盖置顶；要跟随最新正式版，移除该配置并重新构建。

同步脚本只接受同版本同构建的 Free 配套包，分别核验两份 SHA-256。校验工具只在当前浏览器读取文件。重签会改变文件摘要，请在签名前核对原包。网站不发布新的 OTA。

</details>

<details>
<summary><strong>更换社群二维码与邀请链接</strong></summary>

邀请弹窗和 [官方社群页](https://fafa888.uk/community/) 共用 `data/community.json`。换码时一起更换图片、链接和有效期：

1. 将二维码图片放进 `assets/`。保留白边，方便手机长按识别。
2. 更新 `qrImage`、`qrWidth`、`qrHeight`、`qrUpdatedAt`、`qrExpiresAt`、`qrExpiresLabel`，并将 `joinUrl` 换成新二维码对应的微信申请链接。链接和二维码的有效期一样，通常为 7 天。
3. 重新构建，核对二维码、按钮和过期提示后提交。

保留 `localStorage` 键 `lilashift_community_popup_seen`，避免换码后打扰已经访问过的用户。邀请过期时，弹窗停用，社群页禁用申请按钮并显示提示。临近过期时，构建日志和浏览器控制台都会提醒维护者。

</details>
