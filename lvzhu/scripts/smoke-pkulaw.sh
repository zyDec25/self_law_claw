#!/usr/bin/env bash
# 北大法宝 MCP CLI 冒烟（不经 LLM，省额度）
# 用法：
#   export PKULAW_MCP_TOKEN=your_token
#   bash lvzhu/scripts/smoke-pkulaw.sh
set -euo pipefail

if [[ -z "${PKULAW_MCP_TOKEN:-}" ]]; then
  echo "请先设置环境变量 PKULAW_MCP_TOKEN"
  exit 1
fi

if ! command -v pkulaw-mcp >/dev/null 2>&1; then
  echo "未找到 pkulaw-mcp，尝试：npm install -g @pkulaw/mcp-cli"
  exit 1
fi

echo "==> init"
pkulaw-mcp init --authorization "Bearer ${PKULAW_MCP_TOKEN}"

echo "==> 法规语义检索示例"
pkulaw-mcp law-semantic search_article "劳动合同解除" || {
  echo "命令失败：请用 pkulaw-mcp --help 核对当前 CLI 子命令（以官方为准）"
  exit 1
}

echo "==> 完成。请再在 LawClaw 内验证 tools/list 与对话调用。"
