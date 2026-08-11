# 律助Claw · Linux 源码环境搭建（Phase 1）

面向：本机 Linux 先打通开发与联调。  
产品方案：仓库根目录 `小规模律所内部法律智能体_产品方案_v1.0.docx`。

## 0. 前置条件

- Node.js 20+（当前推荐 LTS / 你本机已有亦可）
- pnpm 10+（`npm install -g pnpm`）
- DeepSeek API Key（你已有）
- 北大法宝 MCP Token（若尚未申请：https://mcp.pkulaw.com/console ）
- 图形界面（Electron 桌面）或至少可跑 Gateway 的环境

## 1. 初始化依赖

```bash
cd /path/to/LawClaw
pnpm install

# 若 electron 安装失败（TLS/网络），使用国内镜像后重装：
export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
cd node_modules/electron && node install.js && cd ../..

# 下载 bundled uv
pnpm exec zx scripts/download-bundled-uv.mjs
# 或：pnpm run uv:download  （若 PATH 能找到 zx）
```

一键等价：`pnpm run init`（网络不稳时建议分步 + 镜像）。

## 2. 启动开发模式

```bash
pnpm dev
```

首次启动会进入设置向导：

1. 语言：中文  
2. 环境检查  
3. **AI 供应商：选择 DeepSeek**  
   - API Key：填入你的 DeepSeek Key  
   - Model ID：`deepseek-v4-flash`（可用 `deepseek-v4-pro` / `deepseek-chat`）  
   - Base URL 默认：`https://api.deepseek.com/v1`  
4. 完成向导进入主界面，验证普通聊天可用  

> 本 fork 已将 **DeepSeek** 加为一等供应商（`src/lib/providers.ts` + `electron/utils/provider-registry.ts`）。

## 3. 应用律助Claw 人格（强制引用）

二开提示词与 Skills 在 `lvzhu/` 目录（不覆盖上游默认，便于同步）：

| 路径 | 用途 |
|------|------|
| `lvzhu/prompts/SOUL.md` | 强制引用 + 合规声明 |
| `lvzhu/skills/*` | 法规/类案/分析/引用校验 Skill 草案 |
| `lvzhu/config/mcp.example.json` | 法宝 MCP 配置样例 |

将 SOUL 覆盖到 OpenClaw 工作区（路径以本机实际为准，常见为）：

```bash
# 启动一次 LawClaw 生成 workspace 后执行：
cp lvzhu/prompts/SOUL.md ~/.openclaw/workspace-lawclaw-main/SOUL.md
# 若目录名不同，在 ~/.openclaw/ 下查找 workspace* 后替换
```

Skills 安装方式（Phase 2 细化）：将 `lvzhu/skills/*` 复制到 LawClaw/OpenClaw 的 skills 加载目录，或通过技能市场本地导入。以你本机 `~/.openclaw` 与产品内「技能」页实际路径为准。

## 4. 配置北大法宝 MCP

1. 打开 https://mcp.pkulaw.com/console 创建应用，复制 Token  
2. 打开 https://mcp.pkulaw.com/apis 记录各服务 `SERVICE_ID`  
3. 复制配置：

```bash
cp lvzhu/config/mcp.example.json lvzhu/config/mcp.local.json
# 编辑 mcp.local.json，填入 Token 与 SERVICE_ID（勿 git add）
```

4. 将 MCP 服务器配置写入 OpenClaw / LawClaw 的 MCP 设置（UI 或 `~/.openclaw/openclaw.json`，以实际版本为准）。  
5. 冒烟：

```bash
# 可选：官方 CLI
npm install -g @pkulaw/mcp-cli
pkulaw-mcp init --authorization "Bearer YOUR_TOKEN"
pkulaw-mcp law-semantic search_article "劳动合同解除"
```

在应用内确认 `tools/list` 能看到法宝工具，并各成功调用一次法规检索与类案检索。

## 5. 环境变量（可选）

```bash
cp lvzhu/config/env.example .env
# 编辑 .env，填入 DEEPSEEK_API_KEY 等（已被 .gitignore 忽略）
```

## 6. 验证清单（Phase 1 完成标准）

- [ ] `pnpm dev` 可启动 Electron 窗口  
- [ ] DeepSeek 普通问答通  
- [ ] （若已有 Token）法宝 MCP 工具可见且可调用  
- [ ] 工作区 SOUL.md 已替换为律助版本  
- [ ] 无真实 Token 进入 git  

## 7. Git 远程建议

当前 clone 自上游：

```bash
git remote -v
# origin -> https://github.com/jurismind-dev/LawClaw.git

# 建议：
git remote rename origin upstream
# 在 GitHub 上 Fork 后：
# git remote add origin https://github.com/<你的账号>/LawClaw.git
```

日常：`git fetch upstream && git merge upstream/main`（或 rebase），冲突时优先保护 `lvzhu/` 与 DeepSeek provider 补丁。

## 8. 常见问题

| 现象 | 处理 |
|------|------|
| electron postinstall TLS 失败 | `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/` 后重装 |
| `zx: not found` | 用 `pnpm exec zx ...` |
| 无图形界面 | 需有 DISPLAY；远程机可 X11 转发或后续只测 Gateway |
| 模型名 404 | 在 DeepSeek 控制台确认当前可用 model id，改设置中的 Model ID |

## 9. 下一步（Phase 2）

- 将 Skills 真正挂入运行时  
- 打通法宝 MCP 与强制引用端到端  
- 写 `lvzhu/tests/e2e-cases.md` 验收用例  
