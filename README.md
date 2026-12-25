# 内容站工作区

按"免费内容站 + 广告"打法搭建：Next.js + Vercel 兼容骨架，数据放仓库、不用数据库，每日快照流水线在 `ops/`。

## 目录
- `sites/site-01/`：第一个站骨架（Next.js 15 App Router，SSG 静态页）。
- `ops/`：快照、指标、收入、决策日志流水线。
- `docs/niche-shortlist.md`：方向选型与打分。

## 本地常用命令（在 sites/site-01 下）
- `npm run dev`：开发预览。
- `npm run build`：生产构建（静态预渲染）。
- `npm start`：跑生产构建。

## 换主题
站点方向确定后，只改 `sites/site-01/public/data/` 下的 `taxonomy.json` 和 `items.json`；路由、sitemap、快照流水线不动。

## 当前状态
- 骨架已构建通过，含示例占位条目（sample-entry-*），正式数据接入前先不要提交上线。
- 域名、广告平台、指标采集均待接，见 `ops/README.md`。
