# 紫序 LilaShift 官网

由 GitHub Pages 从 `main` 部署至 [fafa888.uk](https://fafa888.uk/)。用 Node.js 22 或更新版本，先改源文件，再在仓库根目录运行：

```bash
node scripts/build-v3.mjs
node scripts/validate-site.mjs
node scripts/health-check.mjs
node scripts/serve-local.mjs 8080
```

最后一个命令在 [本机 8080](http://127.0.0.1:8080/) 预览。健康检查还会检查上次公开版本同步是否超过 24 小时。提交时连同生成的 HTML、站点地图和清单一并提交，以免下次同步覆盖手工修改。

## 教程与素材维护

- `features.json` 驱动 [/guide/](https://fafa888.uk/guide/)、[/tutorial/](https://fafa888.uk/tutorial/) 的目录和 `/features/{route}/` 详情。5.8.0（58000047）为 12 类、123 个条目，含 7 个保留入口；目录数量不代表实机已通过的数量。`route` 是永久编号，不按数组下标重排。旧版 102 → 75、103 → 97 由 `scripts/learn.mjs` 和旧锚点兼容层处理。
- `source` 指向 `generatedFrom` 对应的公开源文件和行号。新版更新时核对入口名称、适用条件、验证方法、恢复方式和状态，再更新该快照。下载数据可以先于教程版本更新，两者不得混写。`scripts/lessons.mjs` 管理专题、`scripts/learn.mjs` 管理安装路径及页面模板，`scripts/references.mjs` 管理外部图文链接。
- `data/captures.json` 首项记录真机素材来源。`frames` 的 `rect` 为 448 × 960 截帧中的 [左、上、宽、高]，标注和放大层共用坐标。图上看得到入口不等于功能已在设备生效。复用入口时按画面实际位置标注；系统页面示意图与紫序实拍分开。只保留已筛选的公开画面，不提交原始录屏、含称呼或位置的截图、证书、订阅和配对信息。更新视频时一起更新字幕、章节和图注。
- `assets/native.css` 与 `assets/native.js` 负责主题、移动导航与教程搜索等增强；`scripts/presentation-v3.mjs` 与 `assets/aurora-4.1.js` 负责真机图、标注和视频。首屏不自动拉取 MP4，外站资料只作链接。
- `scripts/sync-release-data.mjs` 只接受同版同构建的 Free 配套包，单独核验两份 SHA-256。校验工具只在浏览器本机读取文件。已重签文件与官方原包摘要不一致属于预期；网页不托管 IPA，也不发布新的 OTA。
- 浏览器验收：按 `.github/workflows/site-check.yml` 安装 `playwright-core` 和 Chromium 后运行 `node scripts/test-aurora.mjs`，可用环境变量 `BROWSER_EXE` 指向本机 Chrome。触屏模拟检查网页行为，不代替 iPhone 真机功能验证。

## 官方社群二维码维护

二维码与入群申请链接只有一处配置：`data/community.json`（图片地址、申请链接、更新时间、有效截止时间）。
用户主动点开的邀请弹窗与 `/community/` 社群页共用这份配置。换新二维码时：

1. 把新二维码图片放进 `assets/`（建议只保留二维码白卡并留白边，方便长按识别）。
2. 更新 `data/community.json` 的 `qrImage`、`qrWidth`、`qrHeight`、`qrUpdatedAt`、`qrExpiresAt`、`qrExpiresLabel`，并同步更新 `joinUrl`（新二维码解码出的 `https://weixin.qq.com/g/...` 申请链接，与二维码同为 7 天有效，换码必须一起换）。
3. 重新构建并推送。

不要改动弹窗的 localStorage 键 `lilashift_community_popup_seen`，首页不主动打断用户，换码也保留已有访问记录。
二维码过期后弹窗自动停用、社群页申请按钮禁用并显示过期提示；构建与浏览器控制台会在临近过期时给出维护提醒。
