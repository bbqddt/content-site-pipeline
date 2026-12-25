# 部署与上线 Runbook

## 当前状态（2026-12-25）
- 已部署到 **GitHub Pages 固定托管**：https://bbqddt.github.io/content-site-pipeline/
- 仓库：`bbqddt/content-site-pipeline`（公开）；`main` 存源码，`gh-pages` 存静态导出包（根目录，带 `.nojekyll`）。
- 首页/类目/地区/条目/sitemap/robots 公网 200，条目页 CollegeOrUniversity JSON-LD 正常，CSS/JS 资源可达。
- 另保留 pinggy 临时隧道做本机预览（见下），约 60 分钟过期、重启即变，非正式地址。

## 上线前配置（已完成）
1. `sites/site-01/public/data/taxonomy.json` 的 `site.baseUrl` 已设为 Pages 地址；sitemap、robots、JSON-LD 都读这个值。
2. 静态导出在 `next.config.mjs` 里按 `NEXT_EXPORT=1` 自动补 `basePath=/content-site-pipeline`，避免子路径资源 404。
3. 站点名 `site.name`、`tagline` 仍是占位，正式垂直上线前改品牌。

## 路径 A：Vercel 托管（推荐，与 Next 最匹配）
1. 把 `~/contentsites` 推到 Git 远程仓库（GitHub/GitLab）。
2. Vercel 导入仓库，框架自动识别 Next.js（`vercel.json` 已带 `framework: nextjs`）。
3. 构建命令 `npm run build`（会自动跑 `postbuild` 拷贝静态资源）；输出目录默认。
4. 部署后在 Vercel 绑定自定义域名，配好 DNS。
5. 提交 Google Search Console，验证域名，提交 `sitemap.xml`；配 Bing IndexNow。

## 公网预览隧道（2026-12-25 实测）
- **可用：pinggy**（SSH，免账号）：`ssh -p 443 -R0:127.0.0.1:3111 a.pinggy.io`，首页/类目/地区/条目/sitemap 全部 200。一键脚本 `ops/preview-start.sh`。
- 不可用：cloudflared 临时隧道 provisioning 503；serveo 隧道仅根路径 200，子路径 503（upstream reset）。
- 限制：免费 pinggy 隧道约 60 分钟过期，重启后网址随机变化，不能当正式地址；`preview-url.txt` 记录当前一次分配的网址。

## 路径 B：云主机自托管
1. `npm run build` 后用 `serve.sh`（standalone，端口 `PORT` 可覆盖）启动。
2. 在反向代理 / 隧道后暴露公网，配 SSL 证书。
3. 其余同路径 A 的 GSC / sitemap 步骤。

## 路径 C：GitHub Pages（已落地）
1. `npm run build:export` 产出 `out/` 纯静态包（HTML/JS/data/robots.txt/sitemap.xml，无需 Node 运行时）。
2. 一键部署：`GH_TOKEN=<repo 权限令牌> bash ops/deploy-pages.sh`（把 `out/` 推到 `gh-pages` 分支根目录，带 `.nojekyll` 禁用 Jekyll）。
3. Pages 源分支设为 `gh-pages`、目录 `/`（仓库 Settings → Pages，或 API `PUT /repos/{owner}/{repo}/pages`）。
4. 换域名时改 `baseUrl` 与 `next.config.mjs` 里的 `basePath`，重新跑部署脚本。
5. 其余同路径 A 的 GSC / sitemap 步骤。

## 广告与指标（代码侧已接好，缺审核通过后的 ID）
- 登录 Google 账号：`bbqddt2@gmail.com`（本机 Chrome 已登录）。
- 代码钩子：`components/HeadScripts.tsx` 读 `public/data/ad-config.json`，配置后才输出第三方脚本，空配置不加载任何统计/广告代码。
- **AdSense（2026-12-25 后台已进）**：账号已存在，公开 publisher ID `pub-1032269269769807`（`ca-pub-1032269269769807`）；既有绑定站 `bbqddt.eu.org`。账号此前因不活动被停用，已点「重新启用账号」，收款资料已在档；仍待手机验证 + 站点审核。通过后：`adNetwork=adsense`、`adClient=ca-pub-1032269269769807`、`adSlot`=广告位 ID，AdSense 脚本与 `AdSlot` 自动渲染。
- **GA4（2026-12-25 已打通并上线）**：建号「内容站矩阵」/ 媒体资源「内容站主站」（USD、求职与教育、目标=流量+互动），网站数据流 `content-site-pipeline` 绑定 `bbqddt.github.io`，衡量 ID **`G-ZX3J20W9GF`**；开通向导另生成 GTM 容器 `GTM-THGGW4MN`（暂不接入，直接用 gtag）。`ad-config.json.analyticsId` 已填，提交 `3d027ed`，`deploy-pages.sh` 发布到 `gh-pages`（部署提交 `7bd44ad`）；线上首页与 `/data/ad-config.json` 均已返回该 ID，页面输出 `googletagmanager.com/gtag/js?id=G-ZX3J20W9GF`，广告字段仍为 null、无 adsbygoogle。
- **本机代理备注**：为绕过 v2rayN `geosite:category-ads-all -> block` 对 analytics 的拦截，桌面 UI 已把活动路由从 V3-绕过大陆 Whitelist（DB id `4637122663025844842`）切到 **V3-全局 Global（DB id `5688233319167186019`）**；原 DB 备份在本机 `F:\详长\v2rayN-With-Core\v2rayN-With-Core\guiConfigs\guiNDB.db.bak-20261225`。GA 完成后如需恢复国内直连分流，在 v2rayN 底部路由下拉切回「V3-绕过大陆(Whitelist)」即可，无需改库。
- Adsterra 兜底：`adNetwork` 设 `adsterra`，按其 placement 代码接 `AdSlot`（占位结构已预留）。
- 指标回流：GA 上线后，采集脚本写入 `ops/input/metrics.json`；广告报表写入 `ops/input/revenue.json`；cron 每天跑 `ops/daily-snapshot.sh`。

## 仍被账号/凭证卡住的环节
- AdSense：账号重新启用申请已提交，剩手机验证 + 站点审核闸门（短信验证码只能账号本人完成）；通过后才有广告位 ID，再回填 `adNetwork/adClient/adSlot` 并跑 `deploy-pages.sh`。github.io 子路径是否被受理以审核为准，既有可审站点是 `bbqddt.eu.org`；若 Pages 子域被拒，再评估挂自定义域名或把审核落到 `bbqddt.eu.org`。
- 自定义域名注册 / DNS（Pages 默认 `*.github.io` 已可用）。

## 常用命令（sites/site-01 下）
- `npm run ingest`：重新抓取开放数据。
- `npm run enrich`：确定性正文扩充。
- `npm run build`：生产构建（standalone，含 postbuild 静态拷贝）。
- `npm run build:export`：纯静态导出到 `out/`（供路径 C）。
- `./serve.sh`：本机跑 standalone 生产包。
- `GH_TOKEN=<令牌> bash ops/deploy-pages.sh`：重新导出并发布到 GitHub Pages。
