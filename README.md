# 紫序 LilaShift 官网

GitHub Pages 部署到 https://fafa888.uk/ 。页面由 `scripts/build-v3.mjs` 生成，改源文件后运行：

```bash
node scripts/build-v3.mjs
node scripts/validate-site.mjs
```

## 官方社群二维码维护

二维码只有一处配置：`data/community.json`（图片地址、更新时间、有效截止时间）。
首次访问弹窗与 `/community/` 社群页共用这份配置。换新二维码时：

1. 把新二维码图片放进 `assets/`（建议只保留二维码白卡并留白边，方便长按识别）。
2. 更新 `data/community.json` 的 `qrImage`、`qrWidth`、`qrHeight`、`qrUpdatedAt`、`qrExpiresAt`、`qrExpiresLabel`。
3. 重新构建并推送。

不要改动弹窗的 localStorage 键 `lilashift_community_popup_seen`，换二维码不会让老用户再次看到弹窗。
二维码过期后弹窗自动停用、社群页显示过期提示；构建与浏览器控制台会在临近过期时给出维护提醒。
