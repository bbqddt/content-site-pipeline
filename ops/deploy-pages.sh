#!/usr/bin/env bash
# 把站点静态导出包部署到 GitHub Pages（gh-pages 分支根目录）。
# 用法：GH_TOKEN=<github_token> bash ops/deploy-pages.sh
# 前置：main 分支已推到 origin；token 需 repo 权限。
set -euo pipefail
OPS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SITE_DIR="$(cd "$OPS_DIR/../sites/site-01" && pwd)"
REPO="bbqddt/content-site-pipeline"
TOKEN="${GH_TOKEN:?need GH_TOKEN}"

cd "$SITE_DIR"
echo "[deploy] 构建纯静态导出..."
npm run build:export
touch out/.nojekyll

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -r out/. "$TMP/"

cd "$TMP"
git init -b gh-pages -q
git config user.email "wen@local"
git config user.name "wen-shao"
git add -A
git commit -q -m "deploy: static export"
echo "[deploy] 推送 gh-pages（纯部署分支，强制覆盖）..."
git push --force "https://bbqddt:${TOKEN}@github.com/${REPO}.git" gh-pages

echo "[deploy] 完成：https://bbqddt.github.io/content-site-pipeline/"
