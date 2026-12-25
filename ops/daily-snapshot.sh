#!/usr/bin/env bash
# 每日快照入口：站点名作为第一个参数，默认 site-01
set -euo pipefail
OPS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
node "$OPS_DIR/snapshot.mjs" --site "${1:-site-01}"
