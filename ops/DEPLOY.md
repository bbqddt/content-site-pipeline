# 部署与上线 Runbook

## 当前状态
- 生产构建通过，Next standalone 包在本机（云主机）端到端验证：首页 200、条目页 JSON-LD 正常、CSS/静态资源 200；纯静态导出 `out/` 2760 个 HTML 页验证通过。
- 稳定托管未落地：云主机内网地址（169.254.x），没有为新站预配域名；当前只有 pinggy 临时隧道预览（见下），网址约 60 分钟过期、重启即变。

## 上线前必须改的配置
1. `sites/site-01/public/data/taxonomy.json` 里 `site.baseUrl` 换成真实域名（现在是 `https://example.com`）；sitemap、robots、JSON-LD 都读这个值。
2. 站点名 `site.name`、`tagline` 改成正式品牌。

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

## 路径 C：纯静态导出（GitHub Pages / Netlify / Cloudflare Pages / 任意静态空间）
1. `npm run build:export`：产出 `out/` 纯静态包（HTML/JS/data/robots.txt/sitemap.xml，无需 Node 运行时）。
2. 把 `out/` 目录整体拖到静态托管即可；仓库根推到 Git 后在 Pages 设输出目录为 `out`。
3. 导出前先改 `baseUrl`（见上线前配置），否则 sitemap/robots 里仍是 example.com。
4. 其余同路径 A 的 GSC / sitemap 步骤。

## 广告与指标（需要账号凭证）
- 广告：先申请 AdSense；难过审时先用 Adsterra 兜底，流量起来再换回 AdSense。通过后把 client/slot 填进 `sites/site-01/public/data/ad-config.json`，并在 `<head>` 接入对应广告脚本；未配置时页面不渲染广告位。
- 指标：接 GA 或 Vercel Analytics，采集脚本写入 `ops/input/metrics.json`；广告报表写入 `ops/input/revenue.json`；再挂 cron 每天跑 `ops/daily-snapshot.sh`。

## 仍被账号/凭证卡住的环节（云端无法自主完成）
- 域名注册 / DNS。
- Vercel 或其他托管账号授权。
- AdSense / Adsterra 账号与站点审核。
- GA 属性创建与埋点。

## 常用命令（sites/site-01 下）
- `npm run ingest`：重新抓取开放数据。
- `npm run enrich`：确定性正文扩充。
- `npm run build`：生产构建（standalone，含 postbuild 静态拷贝）。
- `npm run build:export`：纯静态导出到 `out/`（供路径 C）。
- `./serve.sh`：本机跑 standalone 生产包。
