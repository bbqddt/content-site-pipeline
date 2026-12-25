# 内容站工作区

按"免费内容站 + 广告"打法搭建：Next.js + Vercel 兼容骨架，数据放仓库、不用数据库，每日快照流水线在 `ops/`。

## 目录
- `sites/site-01/`：第一个站骨架（Next.js 15 App Router，SSG 静态页）。
- `sites/site-01/ingest/`：开放数据抓取 → 归一化 → 写回 `public/data/` 的入库管线。
- `ops/`：快照、指标、收入、决策日志流水线。
- `docs/niche-shortlist.md`：方向选型与打分。

## 当前种子数据（管线验证用）
- 数据源：高校开放数据（hipolabs，无鉴权），覆盖美国 / 加拿大 / 英国 / 澳大利亚，共 2752 条。
- 类目：university；地区：4 国；条目页含官方网站与域名来源链接。
- 入库命令：在 `sites/site-01/` 下 `npm run ingest`（国家列表和条数上限在 `ingest/config.json`）。

## 本地常用命令（在 sites/site-01 下）
- `npm run dev`：开发预览。
- `npm run build`：生产构建（含 postbuild 静态拷贝）。
- `npm start`：跑生产构建。
- `npm run ingest`：重新抓取并重建 `items.json` / `taxonomy.json`。
- `npm run enrich`：确定性正文扩充。
- `./serve.sh`：跑 standalone 生产包。

## 换主题
站点方向确定后，只改 `public/data/` 下的 `taxonomy.json` 和 `items.json`，或在 `ingest/` 加新的数据源适配器；路由、sitemap、快照流水线不动。

## 当前状态
- 骨架 + 入库管线 + 确定性扩充 + 快照流水线已跑通，生产构建通过，2752 条真实条目静态生成，standalone 包本机端到端验证正常。
- 站点尚未公网可达：云主机内网、无预配域名。部署步骤、广告/指标接入与被账号凭证卡住的环节，见 `ops/DEPLOY.md`。
- 种子垂直为管线验证用，公开上线前仍需核供需（需求量、前 10 名是否老旧/付费、AI Overview 覆盖）。
