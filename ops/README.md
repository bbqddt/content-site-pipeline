# 内容站流水线（ops）

对应文章里的"让 AI 自己跑、自己迭代"闭环。

## 闭环
1. 每天把页面变更、核心指标、广告收入、当天决策结果落成快照。
2. 快照是唯一事实来源（source of truth），AI 依据这些记录判断，不凭感觉。
3. 决策写进 `decisions.jsonl`，过一段时间回看结果，再由 AI 调整选题、内容和结构。

## 文件
- `sites.json`：站点清单，站点目录和域名。
- `snapshot.mjs`：每日快照脚本，无第三方依赖。
- `daily-snapshot.sh`：cron 入口，`./daily-snapshot.sh [site]`。
- `health-check.mjs`：公网可达性检查，重试 3 次后写入 `input/site-health.json`。
- `snapshots/<date>.json`：当天完整快照；`snapshots/latest.json`：最近一次；`snapshots/history.csv`：历史趋势。
- `input/metrics.json`：访客、停留时长、跳出率（接 GA / Vercel Analytics 后由采集脚本写入；示例见 `.example`）。
- `input/revenue.json`：广告收入（接 AdSense / Adsterra 报表后写入；示例见 `.example`）。
- `decisions.jsonl`：每行一条决策记录，字段：`date, action, expected, result`。

## 决策记录格式（decisions.jsonl）
```json
{"date":"2026-12-25","action":"把 reference 类目下 8 个老页面重写为结构化对照表","expected":"停留时长上升、跳出率下降","result":null}
```
`result` 过几天后回填：增长 / 拉低 / 无变化，以及对应数据。

## 待接线路
- 指标：GA 或 Vercel Analytics 导出 → 写入 `input/metrics.json`。
- 收入：AdSense / Adsterra 报表 → 写入 `input/revenue.json`。
- 定时：cron 每天固定时间跑 `daily-snapshot.sh`，每天多次跑 `health-check.mjs`；当前 VM 的 cron 守护进程无 pid 目录权限，已用 tmux 会话 `contentsite-monitor` 跑 `monitor-loop.sh`。VM 重启后可重新执行：`tmux new-session -d -s contentsite-monitor -c /home/user/contentsites/ops '/home/user/contentsites/ops/monitor-loop.sh'`。指标和收入采集脚本就绪后回填快照。

## 快照口径
页面清单与 `sitemap.xml` 同源：首页 + 基础页 + 指南页 + 类目页 + 地区页 + 州/省份分组页 + 条目页。新增 / 移除以上一次快照为基准做 diff。
