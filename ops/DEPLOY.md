# 部署与上线 Runbook

## 当前状态（2026-12-27）
- 已部署到 **GitHub Pages 固定托管**：https://bbqddt.github.io/content-site-pipeline/
- 仓库：`bbqddt/content-site-pipeline`（公开）；`main` 存源码，`gh-pages` 存静态导出包（根目录，带 `.nojekyll`）。
- 首页/类目/地区/省份/条目/指南/核验指南/搜索/sitemap 索引与 6 个分块/robots 公网 200；条目页 CollegeOrUniversity/BreadcrumbList/FAQPage，地区与省份页 BreadcrumbList/CollectionPage/FAQPage JSON-LD 均已上线，CSS/JS 资源可达。
- 2026-12-27 最新部署：项目站 gh-pages `3aef585`；源码 main `61f9b58`，根仓 main `77902ab`。健康检查 21/21，IndexNow 已提交 2827 个 URL；本地静态包 2828 个 HTML，内容链接断链 0。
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
- **AdSense（2026-12-25 验证代码已上线）**：publisher ID `pub-1032269269769807`（`ca-pub-1032269269769807`）；旧绑定站 `bbqddt.eu.org` 仍需恢复 DNS。为走 GitHub Pages 可审入口，`ad-config.json` 已临时设为 `adNetwork=adsense`、`adClient=ca-pub-...`、`adSlot=null`，全站输出 Auto ads loader；广告单元 ID 待审核通过后回填。根用户页 `ops/root-pages/` 已发布到 `https://bbqddt.github.io/`，提供根 `/ads.txt`、`/robots.txt` 和内容站入口。2026-12-25 17:03 左右 AdSense 已添加 `bbqddt.github.io`、代码所有权验证通过并点击「申请审核」，按钮状态变为「已请求审核」；列表 ads.txt 状态可能延迟显示「未找到」，以公网 `/ads.txt` 200 为准。
- **GA4（2026-12-25 已打通并上线）**：建号「内容站矩阵」/ 媒体资源「内容站主站」（USD、求职与教育、目标=流量+互动），网站数据流 `content-site-pipeline` 绑定 `bbqddt.github.io`，衡量 ID **`G-ZX3J20W9GF`**；开通向导另生成 GTM 容器 `GTM-THGGW4MN`（暂不接入，直接用 gtag）。`ad-config.json.analyticsId` 已填，提交 `3d027ed`，`deploy-pages.sh` 发布到 `gh-pages`（部署提交 `7bd44ad`）；线上首页与 `/data/ad-config.json` 均返回该 ID，页面输出 `googletagmanager.com/gtag/js?id=G-ZX3J20W9GF`；2026-12-25 后续已加 AdSense 验证 loader、ads.txt 与 GSC HTML 验证文件，gh-pages 部署提交依次为 `81146bc`、`7113535`。
- **本机代理备注**：为绕过 v2rayN `geosite:category-ads-all -> block` 对 analytics 的拦截，曾临时切到 V3-全局 Global（DB id `5688233319167186019`）；GA 完成后已于 2026-12-25 16:22 切回 **V3-绕过大陆 Whitelist（DB id `4637122663025844842`）**，实测 google.com 200、analytics.google.com 重新被规则拦截（GA 已建完，不影响线上 gtag 上报）。原 DB 备份在本机 `F:\详长\v2rayN-With-Core\v2rayN-With-Core\guiConfigs\guiNDB.db.bak-20261225`。
- Adsterra 兜底：`adNetwork` 设 `adsterra`，按其 placement 代码接 `AdSlot`（占位结构已预留）。
- 指标回流：GA 上线后，采集脚本写入 `ops/input/metrics.json`；广告报表写入 `ops/input/revenue.json`；cron 每天跑 `ops/daily-snapshot.sh`。
- **Google Search Console（2026-12-26 已重新提交索引 sitemap）**：URL 前缀资源 `https://bbqddt.github.io/content-site-pipeline/` 用 HTML 文件 `google9f93936dfc837bbf.html` 验证通过；旧记录移除后重新提交 `sitemap.xml`，弹窗显示已成功提交。GSC 曾短暂沿用旧的「无法抓取」记录，公网复测索引与 6 个分块均 200，等待 Google 重新抓取后更新发现网页数。验证文件必须保留在 `sites/site-01/public/`。
- **站点基础页与 canonical（2026-12-26 已上线）**：品牌改为 `Global University Directory`，新增 `/about`、`/privacy`、`/contact`；首页、分类、地区和详情页均补 canonical，sitemap 包含三个基础页。源码 main 提交 `1853f3b`，项目站 gh-pages 部署提交 `e4bfb23`，根仓 main 提交 `4155603`。
- **站内链接与结构化数据（2026-12-26 已上线）**：首页补 `WebSite` JSON-LD，详情页补同地区相关大学链接，地区页补用途说明。源码 main 提交 `ace99d4`，项目站 gh-pages 部署提交 `1f4148f`。
- **Bing IndexNow（2026-12-26 已重新提交）**：key `b5b7c9d79f02cbc56d4dc12d03dea062` 已放根域和项目站 public；`ops/submit-indexnow.mjs` 已支持 sitemap 索引分块，批量提交 2827 个 URL（根域首页 + sitemap 内 2826 个页面 URL），IndexNow 返回 HTTP 200。
- **省份/州分组、详情页补强与站内搜索（2026-12-26）**：确定性回填 `province`、`domain` 字段，新增地区下省份/州聚合页；详情页补面包屑、FAQPage/BreadcrumbList 结构化数据、同省优先相关大学和官方来源核验说明；新增 `/guides` 指南页和 `/search` 站内检索。`npm run build:export` 生成 2830 个静态页面，sitemap 含 62 个省份/州分组 URL、指南页和搜索页。
- **sitemap 分块（2026-12-26）**：`scripts/split-sitemap.mjs` 在静态导出后把 2826 个 URL 拆成 `sitemap.xml` 索引 + `sitemap-1.xml` 至 `sitemap-6.xml`，避免单个大 sitemap 遇到上游超时；健康检查会自动读取索引中的分块 URL 并逐个复测。GSC 除索引外，已把 6 个分块也逐个提交；后台抓取状态仍待 Google 刷新。
- **核验指南页（2026-12-26）**：新增 `/guides/verify-website`，包含高校官网名称/地点/域名/联系方式核验清单和 FAQPage 结构化数据；首页、指南页、详情页、全站页脚和根域入口页均已补站内链接，快照与 sitemap 均已纳入。
- **目录覆盖与详情补强（2026-12-26）**：条目页新增来源记录日期、官方域名、目录分组和相关条目数；地区页新增覆盖范围、最大省份/州和未分组条目说明；省份/州页补同地区其他省份链接；About 页补充数据整理方式与编辑口径。重新静态导出 2826 个 URL、6 个 sitemap 分块，线上新小节已复测生效。
- **地区/省份/分类结构化数据（2026-12-27）**：分类页、地区页和省份/州页补面包屑导航、CollectionPage 集合页和 FAQ JSON-LD；分类页标题与描述改为目录式写法。静态构建 2831 个路由，sitemap 仍为 2826 个 URL、6 个分块，本地静态包复测结构化标记和内容链接正常。

## 仍被账号/凭证卡住的环节
- AdSense：收款资料显示「我们已获得您的信息」，当前未强制弹手机验证。`bbqddt.github.io` 已完成代码验证并提交审核，后续只需等审核结果、观察 ads.txt 抓取状态；审核通过并创建广告单元后回填 `adSlot`。旧站 `bbqddt.eu.org` 仍为 NXDOMAIN（eu.org 无 A/NS 委派），如需保留该域名需先恢复 DNS/托管；若审核、身份验证或付款弹手机短信，需账号本人接管。
- 自定义域名注册 / DNS（Pages 默认 `*.github.io` 已可用）。

## 常用命令（sites/site-01 下）
- `npm run ingest`：重新抓取开放数据。
- `npm run enrich`：确定性正文扩充。
- `node ingest/migrate-province.mjs`：从既有 Location/Domain 小节回填省份、域名结构化字段。
- `npm run build`：生产构建（standalone，含 postbuild 静态拷贝）。
- `npm run build:export`：纯静态导出到 `out/`（供路径 C）。
- `./serve.sh`：本机跑 standalone 生产包。
- `GH_TOKEN=<令牌> bash ops/deploy-pages.sh`：用 HTTPS 令牌重新导出并发布项目 Pages。
- `SSH_KEY=/home/user/.ssh/id_ed25519_contentsite bash ops/deploy-pages.sh`：用项目仓 deploy key 发布。
- `SSH_KEY=/home/user/.ssh/id_ed25519 bash ops/deploy-root-pages.sh`：发布 `bbqddt.github.io` 根页、ads.txt、robots。
- `node ops/health-check.mjs`：检查公网首页、基础页、指南页、核验指南页、搜索页、sitemap 索引与分块、ads.txt、robots 可达性；当前口径为 21/21。
- VM 重启后重启监控：`tmux new-session -d -s contentsite-monitor -c /home/user/contentsites/ops '/home/user/contentsites/ops/monitor-loop.sh'`。
