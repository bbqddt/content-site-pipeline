#!/usr/bin/env bash
# 预览环境一键启动：站点 standalone + pinggy 临时隧道。
# 注意：免费 pinggy 隧道约 60 分钟过期，重启后网址会变；正式上线用固定域名 + 托管。
set -uo pipefail
OPS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(cd "$OPS_DIR/../sites/site-01/.next/standalone" && pwd)"
PORT=3111

# 1. 站点
if ! curl -s -o /dev/null "http://127.0.0.1:$PORT/"; then
  echo "[preview] 启动站点 :$PORT"
  setsid bash -c "cd '$SITE_DIR' && PORT=$PORT node server.js > '$OPS_DIR/site.log' 2>&1" < /dev/null & disown
fi

# 2. pinggy 隧道
if ! pgrep -f "a.pinggy.io" >/dev/null; then
  echo "[preview] 启动 pinggy 隧道"
  setsid bash -c "ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -p 443 -R0:127.0.0.1:$PORT a.pinggy.io > '$OPS_DIR/pinggy.log' 2>&1" < /dev/null & disown
fi

echo "[preview] 等待隧道分配网址..."
sleep 5
URL=$(grep -oE 'https://[a-z0-9.-]+\.(pinggy-free\.link|free\.pinggy\.net)' "$OPS_DIR/pinggy.log" | head -1)
echo "[preview] 公网网址: ${URL:-（日志尚未分配，查看 $OPS_DIR/pinggy.log）}"
