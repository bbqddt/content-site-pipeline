# 内容站工作区

按“免费内容站 + 广告”打法搭建：Next.js 15 App Router 静态导出，数据放仓库、不用数据库，快照、健康检查和 IndexNow 提交流水线在 `ops/`。

## 线上地址
- 主站：https://bbqddt.github.io/content-site-pipeline/
- 根入口：https://bbqddt.github.io/
- Sitemap：https://bbqddt.github.io/content-site-pipeline/sitemap.xml

## 目录
- `sites/site-01/`：高校目录站，Next.js 15 App Router，SSG 静态页。
- `sites/site-01/ingest/`：开放数据抓取、归一化、省份/域名字段回填。
- `ops/`：快照、健康检查、IndexNow 提交、部署脚本和 runbook。
- `docs/niche-shortlist.md`：方向选型与打分记录。

## 当前种子数据
- 数据源：高校开放数据（hipolabs，无鉴权），覆盖美国、加拿大、英国、澳大利亚。
- 共 2752 条高校记录，生成 2829 个静态页面，含国家页、62 个州/省份分组页、详情页和指南页。
- 详情页保留官方网站和域名来源链接； admissions、programs、tuition 等信息以官方网站为准。

## 本地常用命令（在 `sites/site-01` 下）
- `npm run dev`：开发预览。
- `npm run build:export`：纯静态导出到 `out/`。
- `npm run ingest`：重新抓取开放数据。
- `node ingest/migrate-province.mjs`：回填省份、域名结构化字段。

## 部署
- 项目站：`SSH_KEY=/home/user/.ssh/id_ed25519_contentsite bash ops/deploy-pages.sh`
- 根入口：`SSH_KEY=/home/user/.ssh/id_ed25519 bash ops/deploy-root-pages.sh`
- 健康检查：`node ops/health-check.mjs`
- IndexNow：`node ops/submit-indexnow.mjs`

## 运营状态
- GA4 已接入，衡量 ID：`G-ZX3J20W9GF`。
- AdSense 站点代码已上线并提交审核；广告单元 ID 待审核通过后回填 `ad-config.json`。
- GSC 已验证项目前缀资源并提交 sitemap；IndexNow 已提交全量 URL。
- VM 重启后用 `ops/DEPLOY.md` 中的 tmux 命令恢复监控循环。
