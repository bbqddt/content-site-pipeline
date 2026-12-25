#!/usr/bin/env bash
# 部署 GitHub 用户根站 https://bbqddt.github.io/，用于根域 ads.txt、robots 和内容站入口。
# 认证（二选一）：
#   GH_TOKEN=<github_token> bash ops/deploy-root-pages.sh
#   SSH_KEY=/home/user/.ssh/id_ed25519 bash ops/deploy-root-pages.sh
set -euo pipefail

OPS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC_DIR="$OPS_DIR/root-pages"
OWNER="bbqddt"
REPO_NAME="bbqddt.github.io"
REPO="$OWNER/$REPO_NAME"
API="https://api.github.com"
TOKEN="${GH_TOKEN:-}"
SSH_KEY="${SSH_KEY:-}"

if [[ -n "$TOKEN" ]]; then
  AUTH_HEADER="Authorization: Bearer ${TOKEN}"
  JSON_HEADER="Accept: application/vnd.github+json"

  echo "[root-pages] 确认仓库 $REPO 存在..."
  repo_status="$(curl -sS -o /tmp/root-pages-repo.json -w '%{http_code}' \
    -H "$AUTH_HEADER" -H "$JSON_HEADER" \
    "$API/repos/$REPO" || true)"
  if [[ "$repo_status" == "404" ]]; then
    curl -fsS -X POST -H "$AUTH_HEADER" -H "$JSON_HEADER" \
      "$API/user/repos" \
      -d '{"name":"bbqddt.github.io","description":"bbqddt.github.io root entry and ads.txt","private":false,"has_issues":false,"has_wiki":false,"has_projects":false}' \
      >/tmp/root-pages-create.json
    echo "[root-pages] 已创建公开仓库"
  elif [[ "$repo_status" != "200" ]]; then
    echo "[root-pages] 读取仓库失败 HTTP $repo_status" >&2
    cat /tmp/root-pages-repo.json >&2 || true
    exit 1
  fi
  PUSH_URL="https://${TOKEN}@github.com/${REPO}.git"
elif [[ -n "$SSH_KEY" ]]; then
  [[ -f "$SSH_KEY" ]] || { echo "SSH_KEY 不存在: $SSH_KEY" >&2; exit 1; }
  export GIT_SSH_COMMAND="ssh -i $SSH_KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
  PUSH_URL="git@github.com:${REPO}.git"
else
  echo "需要 GH_TOKEN 或 SSH_KEY" >&2
  exit 2
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP" /tmp/root-pages-repo.json /tmp/root-pages-create.json /tmp/root-pages-pages.json' EXIT
cp -r "$SRC_DIR/." "$TMP/"
touch "$TMP/.nojekyll"

cd "$TMP"
git init -b main -q
git config user.email "wen@local"
git config user.name "wen-shao"
git add -A
git commit -q -m "deploy: root entry, ads.txt and robots"
echo "[root-pages] 推送 main..."
git push --force "$PUSH_URL" main

if [[ -n "$TOKEN" ]]; then
  echo "[root-pages] 确认 GitHub Pages 使用 main 根目录..."
  pages_code="$(curl -sS -o /tmp/root-pages-pages.json -w '%{http_code}' \
    -X POST -H "$AUTH_HEADER" -H "$JSON_HEADER" \
    "$API/repos/$REPO/pages" \
    -d '{"source":{"branch":"main","path":"/"}}' || true)"
  if [[ "$pages_code" == "201" ]]; then
    echo "[root-pages] Pages 已启用"
  elif [[ "$pages_code" == "409" || "$pages_code" == "400" ]]; then
    curl -fsS -X PUT -H "$AUTH_HEADER" -H "$JSON_HEADER" \
      "$API/repos/$REPO/pages" \
      -d '{"source":{"branch":"main","path":"/"}}' \
      >/dev/null
    echo "[root-pages] Pages 配置已更新"
  else
    echo "[root-pages] Pages 启用返回 HTTP $pages_code（用户页通常会自动构建）"
    cat /tmp/root-pages-pages.json || true
  fi
fi

echo "[root-pages] 完成：https://bbqddt.github.io/ ；ads.txt: https://bbqddt.github.io/ads.txt"
