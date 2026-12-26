#!/usr/bin/env bash
# 用户态常驻监控循环：系统 cron 无 pid 目录权限时，用 tmux 挂这个循环。
# 08:30 跑每日快照；08:40 / 14:40 / 20:40 跑公网健康检查。
set -euo pipefail
OPS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

while true; do
  now="$(date +%H:%M)"
  case "$now" in
    08:30)
      bash "$OPS_DIR/daily-snapshot.sh" site-01 >> "$OPS_DIR/snapshots/monitor.log" 2>&1 || true
      ;;
    08:40|14:40|20:40)
      "$OPS_DIR/health-check.mjs" >> "$OPS_DIR/snapshots/monitor.log" 2>&1 || true
      ;;
  esac
  sleep 60
done
