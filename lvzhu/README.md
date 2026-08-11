# 律助Claw（lvzhu）二开层

本目录是对上游 **LawClaw（劳有钳）** 的 v1.0 产品化叠加层，对应产品方案：

`小规模律所内部法律智能体_产品方案_v1.0.docx`

## 定位

| 层级 | 内容 |
|------|------|
| 上游 | Electron + OpenClaw + 法律 Skills 生态 |
| 本层 | DeepSeek 一等接入补丁 + 强制引用 SOUL + 法宝 MCP 配置 + 检索/分析 Skills 草案 |

## 目录

```
lvzhu/
├── README.md                 # 本文件
├── docs/env-setup.md         # Linux 源码搭建与验收清单
├── config/
│   ├── env.example           # 环境变量样例
│   └── mcp.example.json      # 北大法宝 MCP 样例（无密钥）
├── prompts/SOUL.md           # 强制引用人格
├── skills/
│   ├── legal-statute-search/
│   ├── legal-case-search/
│   ├── legal-case-analyze/
│   └── citation-guard/
├── scripts/                  # 冒烟脚本
└── tests/                    # 验收用例
```

## 快速开始

见 [docs/env-setup.md](./docs/env-setup.md)。

```bash
pnpm install
# electron 失败时用 npmmirror，见 env-setup.md
pnpm dev
# 向导中选择 DeepSeek → deepseek-v4-flash
cp lvzhu/prompts/SOUL.md ~/.openclaw/workspace-lawclaw-main/SOUL.md
```

## 与上游同步

- 尽量只改：`lvzhu/**`、DeepSeek provider 相关 3 个文件  
- 远程建议：`upstream` = jurismind-dev/LawClaw，`origin` = 你的 fork  

## 不做（v1.0）

裁判文书网爬虫、对外客户端、强制本地全量 RAG。
