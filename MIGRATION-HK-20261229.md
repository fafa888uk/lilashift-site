# 官网 fafa888.uk 迁移记录：GitHub Pages → 香港 Akile（2026-12-29）

## 目标
把官网从 GitHub Pages 搬到香港 Akile 服务器（141.11.149.2），国内直连更快更稳；GitHub Pages 原样保留作回滚位。

## 切前状态（回滚位，2026-12-29 01:5x CST 实查）
- 源码仓库：fafa888uk/lilashift-site（PUBLIC），main 头 `7b9db0394c593382b8f16aaf4f6bf47deb928bf4`（2026-12-28T16:58:38Z）。
- GitHub Pages：legacy 构建，源 = main 分支根目录 `/`，CNAME fafa888.uk，https_enforced。
- 线上与仓库 HEAD 一致性：data/releases.json 与 index.html 的 md5 与仓库 main 原文件逐字节一致；latest.stable = v6.2.1-60000035。
- Cloudflare DNS（zone 0004cbfa5330cb785532d11f6749796e）切前相关记录：
  - 根域：CNAME `fafa888.uk` -> `fafa888uk.github.io`，proxied=false（灰云），ttl=auto，记录 id `9b28aef5bf144fb893e0d399b7b0fb0d`
  - www：CNAME `www.fafa888.uk` -> `fafa888uk.github.io`，proxied=false（灰云），ttl=auto，记录 id `01d90c8cee3a019274e12d90df65ae61`
  - 根域无 A/AAAA 记录（CNAME 由 Cloudflare 扁平化解析到 GitHub Pages）。

## 回滚方法
把根域与 www 改回上面的 CNAME 记录（删掉新 A 记录后用 cf.py add-cname 重建，proxied=false），GitHub Pages 未做任何改动，切回即恢复。

## 执行过程（2026-12-29 01:52–02:03 CST，全部实测）
1. **内容同步**：服务器直接从 GitHub codeload 拉 main 分支 tarball（14,096,312 字节），解压后 rsync 到 `/var/www/fafa888.uk`（19MB，排除 .github）。校验：data/releases.json md5 = `17036e6fde470b5789a78a223fe19c42`，与切前线上/仓库一致；index、assets、tutorial、community、downloads 等路径齐全。
   - 注：本机曾 git clone 一份到 /tmp，但该产物被执行风险检查标记，未使用、未复制其中任何文件；线上内容全部由服务器从 GitHub 官方地址全新拉取。
2. **证书**：certbot manual + DNS-01，复用 prpanel 的挂钩脚本（/opt/prpanel/acme-auth.sh / acme-clean.sh 的 go-file 流程，挑战值经 cf.py add-txt 写入）。签发成功：`/etc/letsencrypt/live/fafa888.uk/`，SAN = fafa888.uk + www.fafa888.uk，有效期 2026-12-28 → 2027-03-28，公网校验 Verify return code 0。签发用的一次性 TXT 记录（_acme-challenge、_acme-challenge.www）已删。
   - 续期：renewal 配置与 pr 同款（manual + 同一对挂钩），到期前 30 天起按同一 go-file 流程人工/代理协助续期，不是全自动。
3. **站点服务**：照 prpanel 的独立实例模式新建：
   - 配置 `/opt/lilashift-site/nginx.conf`（listen 127.0.0.1:13201 ssl，root /var/www/fafa888.uk，expires 10m 对齐 Pages 的 max-age=600，自定义 404）
   - systemd 单元 `lilashift-site-nginx.service`（已 enable，active）
   - 系统 nginx 的 stream SNI 映射新增两行：fafa888.uk、www.fafa888.uk -> 127.0.0.1:13201。改前备份 `/etc/nginx/nginx.conf.bak-site-20261229`，diff 确认只多这两行，nginx -t 通过后仅 reload。
   - 切换前已用 --resolve 在服务器本机与公网 443 两层验过根域/www 均 200、证书有效。
4. **DNS 切换**：删根域 CNAME（旧 id 9b28aef5…）→ 加 A 记录（新 id `19435c78b9fed20920868ce639a6c6e7`）；删 www CNAME（旧 id 01d90c8c…）→ 加 A 记录（新 id `ede7e61e35a96492344d6669c90ef3c7`）。两条均为 proxied=false（灰云直连）、ttl auto。
5. **切后验证（外部实测）**：DNS A 已生效指向 141.11.149.2；https://fafa888.uk/ 200 且首页 md5 与切前一致（f96f2c3a0f869e8ae00093e8ab1c8df2）；www、/tutorial/、/community/、/downloads/、/data/releases.json 全部 200，latest.stable 仍 v6.2.1-60000035；证书链公网验证通过（Let's Encrypt YR1）。
6. **回滚位完好**：GitHub Pages 未做任何改动；用 --resolve 直连 Pages 源站 IP 实测仍 200、releases.json md5 一致。

## 切后状态
- 根域 A：fafa888.uk -> 141.11.149.2（灰云，id 19435c78b9fed20920868ce639a6c6e7）
- www A：www.fafa888.uk -> 141.11.149.2（灰云，id ede7e61e35a96492344d6669c90ef3c7）
- Web 根：/var/www/fafa888.uk；实例配置：/opt/lilashift-site/nginx.conf；日志：/var/log/lilashift-site-nginx-*.log

## 后续更新通道（已实测跑通）
仓库公开，服务器已设自动同步：`/opt/lilashift-site/sync.sh` + `lilashift-site-sync.timer`（每 10 分钟）。脚本先查 GitHub API 的 main 头 SHA，与 /opt/lilashift-site/last-sha 比对，没变就退出；变了才拉 tarball → rsync 到 Web 根 → 校验 releases.json 可解析 → 更新 last-sha。首跑输出 `synced: 7b9db0394c593382b8f16aaf4f6bf47deb928bf4`，二跑输出 `up to date: ...`。今后发版时 GitHub 工作流照旧更新仓库，香港站会在 10 分钟内自动跟上，不需要改发版流程。

## 已知缺口：80 端口跳转（✅ 已完成，2026-12-29 02:07 CST）

**完成记录**：已按下方代码把 server 块加进 `/opt/lilashift-supersign/nginx/nginx.conf` 的 http 块（紧跟 `http {` 之后），改前整份备份在 `/root/backups/supersign-nginx.conf.bak-20261229`。`nginx -t -c /opt/lilashift-supersign/nginx/nginx.conf` 通过后 `systemctl reload lilashift-supersign-tls`（未 restart）；改后 lilashift-supersign-tls、lilashift-supersign.service、lilashift-site-nginx 三个服务均 active。实测（服务器本机 Host 头 + 本机外网直查各一遍）：http://fafa888.uk/ → 301 Location https://fafa888.uk/；http://www.fafa888.uk/<路径> → 301 到 https 同路径（$request_uri 保留）；https://fafa888.uk/ 200。超级签不受影响：http://install.fafa888.uk/ 仍 301 到 https://install.fafa888.uk/（原有行为），https://install.fafa888.uk/ 200。官网独立 nginx 实例（127.0.0.1:13201）未动。回滚：用上面的备份覆盖 nginx.conf 后 reload lilashift-supersign-tls 即可。

以下为原待办说明（存档）：
本机 80 端口归超级签的 nginx 实例独占，它对非 install 的 Host 直接断开（444），所以现在 http://fafa888.uk 打不开（不是跳 https，是连接被断）。本次按约束没碰超级签的服务与配置。要补齐只需往 `/opt/lilashift-supersign/nginx/nginx.conf` 的 http 块里加下面这段并 reload 超级签 nginx（lilashift-supersign-tls）：

```
  server {
    listen 80;
    server_name fafa888.uk www.fafa888.uk;
    return 301 https://$host$request_uri;
  }
```

加上后 http 会 301 跳 https，与 GitHub Pages 时代的行为一致。
