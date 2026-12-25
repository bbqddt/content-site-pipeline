#!/usr/bin/env bash
# 本地/自托管运行 standalone 生产包（端口可用 PORT 覆盖）。
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-3111}"
cd "$DIR/.next/standalone"
export PORT
exec node server.js
