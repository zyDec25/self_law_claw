# 开发状态快照（2026-08-10）

## 已完成

| 项 | 状态 |
|----|------|
| 整仓 clone 上游 LawClaw `0.1.16` | ✅ |
| `pnpm install` + Electron（npmmirror） | ✅ |
| `pnpm dev` 启动 Vite + Electron + Gateway | ✅ |
| Gateway `ws://localhost:18789` running | ✅ |
| 工作区 `~/.openclaw/workspace-lawclaw-main` | ✅ |
| DeepSeek 一等供应商代码补丁 | ✅ |
| `lvzhu/` 二开层（SOUL / Skills / MCP 样例 / 文档） | ✅ |
| 工作区 SOUL 已替换为律助强制引用版 | ✅ |
| Managed Python 3.12 就绪 | ✅ |

## 你需要手动完成（有 UI / 密钥）

1. **在设置向导或「设置 → AI 供应商」中添加 DeepSeek**
   - API Key：你的 DeepSeek Key
   - Model：`deepseek-v4-flash`
   - Base URL：`https://api.deepseek.com/v1`
2. **验证普通聊天**（未配 Key 时默认 openai 会失败，属预期）。
3. **申请并配置北大法宝 MCP Token**（见 `lvzhu/config/mcp.example.json`）。
4. **GitHub Fork**：`git remote add origin <你的 fork URL>`（当前仅有 `upstream`）。

## 启动命令

```bash
cd /home/dec-25/Learning/LawClaw
export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/   # 仅首次装 electron 需要
pnpm dev
```

## 进程说明

开发时会占用：

- Vite：`http://localhost:5173`
- Gateway：`localhost:18789`
- Electron 桌面窗口

停止：在跑 `pnpm dev` 的终端按 `Ctrl+C`。

## 下一步（Phase 2）

- 接入法宝 MCP 到 openclaw 配置
- 将 `lvzhu/skills/*` 挂入 skills 加载路径
- 端到端：案情 → 检索 → 强制引用 → 类案分析
