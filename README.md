# How to Use Orca · Orca 中文与英文实战教程

> **⚠️ Unofficial Community Guide / 非官方社区实战教程**  
> 本项目是由开发者社区维护的 **非官方** Orca 使用指南，与 Stably AI / Orca 官方无隶属关系。  
> This is an **unofficial community-authored field guide** for Orca and is not affiliated with Stably AI / Orca.  
>
> - **在线阅读 Live Guide**: [https://uniqueann.github.io/how-to-use-orca/](https://uniqueann.github.io/how-to-use-orca/)
> - **Orca 官网 Official Site**: [https://orca.dev](https://orca.dev)
> - **Orca 官方仓库 Official Repo**: [https://github.com/stablyai/orca](https://github.com/stablyai/orca)

---

## 为什么做这份教程？ / Why This Guide?

[Orca](https://orca.dev) 是一个开源的 **Agent Development Environment (ADE)**：用真正的 Git Worktree 隔离每一个并发 AI Agent（Claude Code、Codex、Gemini CLI、Cursor CLI、GLM 等），并把内置 Chromium **Design Mode**、**Annotate AI Diff**、**Orca CLI**、**Bots** 与 **Mobile 移动端** 串进同一个工作台。

相比官方文档，本社区教程专注于解决真实工程现场最常踩的硬坑：

1. **Worktree 隔离并不免费**：系统讲透 Git Worktree 不会自动隔离的 **4 大深坑**（`node_modules`/`.venv` 依赖共享、`.env.local` 忽略文件复制、多端口 `:3000` 碰撞、本地 SQLite/Postgres/Docker 污染）及标准修复方案。
2. **并发额度与成本控制**：明确提示 **3 路并行 ≈ 3× Token 与限流消耗**，实战演练 80% 预警芯片、Codex 账号热切换与空闲 Agent 休眠（Hibernation）。
3. **中国网络环境与国产模型实操**：提供本地代理环境变量匹配、`git config` 代理与 **GLM-5.2 / Kimi / MiniMax** 接入思路，减少开局卡死。
4. **4 套可直接复用的实战剧本（Playbooks）**：三 Agent 竞速修 Bug、Claude 写 + Codex 审一写一审协作、Design Mode + AI Diff 前端秒修闭环，以及远程 `orca serve` + 手机端 `Needs you` 审批流。
5. **交互式学习组件与清晰隐私边界**：内嵌 **Workspace Simulator**、**Design Mode Demo** 与跨平台 **Cheat Sheet Explorer**，并详细列出 `DO_NOT_TRACK=1` / `ORCA_TELEMETRY_DISABLED=1` 遥测关闭方式。

---

## 内容目录 / Curriculum Overview

| 模块 Section | 中文路径 (`zh`) | English Path (`en`) | 核心主题 Focus |
| :--- | :--- | :--- | :--- |
| **导览 Overview** | `/zh/docs` | `/en/docs` | ADE 概念、BYO 订阅规则、Orca vs Cursor vs Conductor vs `tmux` 对比 |
| **新手入门 Getting Started** | `/zh/docs/getting-started/install-and-agents` | `/en/docs/getting-started/install-and-agents` | 全平台安装、Permissions 策略、代理网络与 GLM-5.2 等国产模型接入 |
| **首次并行 First Parallel Run** | `/zh/docs/getting-started/first-parallel-run` | `/en/docs/getting-started/first-parallel-run` | 5 分钟 3 路并发交付首张 PR、3× 额度预警与控本策略 |
| **Worktree 深坑 Worktrees** | `/zh/docs/core/worktrees-and-pitfalls` | `/en/docs/core/worktrees-and-pitfalls` | 交互式工作区模拟器 + 依赖/密钥/端口/DB 隔离全解 |
| **键盘导航与分屏 Navigation** | `/zh/docs/core/navigation-and-splits` | `/en/docs/core/navigation-and-splits` | `Cmd/Ctrl-P`、`Cmd/Ctrl-J`、Omnibox 与 Ghostty 风格分屏 |
| **Diff 与批注审查 Review** | `/zh/docs/core/diff-and-review` | `/en/docs/core/diff-and-review` | 联合 Diff、Annotate AI Diff 批量返修、归因标记与 GitHub/Linear/Jira |
| **内置编辑器与 Git Graph Editing & Git** | `/zh/docs/core/editing-and-git` | `/en/docs/core/editing-and-git` | Monaco 编辑器与 autosave、Markdown/HTML/PDF 查看器、Git Graph、line history blame、新版 Create PR |
| **高阶扩展 Advanced** | `/zh/docs/advanced/design-cli-and-bots` | `/en/docs/advanced/design-cli-and-bots` | Design Mode 演示、`orca` CLI/Orchestration、MCP/Skills 与插件开发 |
| **Orca Bots** | `/zh/docs/advanced/bots` | `/en/docs/advanced/bots` | Bot 人设与记忆、Items Board、Slack/GitHub/Linear/Google/Webhook 连接器、跨电脑协作、OpenClaw/Hermes 导入与安全边界 |
| **Native Chat 与 Activity** | `/zh/docs/advanced/native-chat-and-inbox` | `/en/docs/advanced/native-chat-and-inbox` | 按 Agent 选择 Chat/CLI、`/btw` 与 `/plan`、Activity Center、通知与 Agents Feed |
| **远程与移动 Remote & Mobile** | `/zh/docs/advanced/remote-and-mobile` | `/en/docs/advanced/remote-and-mobile` | Local/SSH/`orca serve`/Cloud VM 对比与 iOS/Android (`dev.orca.app`) |
| **实战剧本 Playbooks** | `/zh/docs/recipes/real-world-playbooks` | `/en/docs/recipes/real-world-playbooks` | 4 套端到端多 Agent 与远程审批标准作业 SOP |
| **速查与排错 Reference** | `/zh/docs/reference/cheatsheet-and-faq` | `/en/docs/reference/cheatsheet-and-faq` | 交互式快捷键/CLI 速查表、高频故障排查、隐私与遥测关闭 |

---

## 本地开发与构建 / Local Development

本网站基于 **Next.js 16 + Fumadocs + Tailwind CSS v4** 构建，并支持静态导出部署至 GitHub Pages。

```bash
# 1. 安装依赖（Node.js 24+，会自动触发 fumadocs-mdx 生成类型与集合）
npm install

# 2. 启动本地开发服务器
npm run dev
# 访问 http://localhost:3000/zh 或 http://localhost:3000/en

# 3. 本地静态导出构建测试
npm run build

# 4. 模拟 GitHub Pages 子路径构建（与 .github/workflows/deploy.yml 一致）
NEXT_PUBLIC_BASE_PATH="/how-to-use-orca" npm run build
```

---

## 项目结构 / Project Structure

```text
how-to-use-orca/
├── .github/workflows/deploy.yml   # GitHub Pages 自动静态构建与部署
├── content/docs/                  # 双语 MDX 文档（*.zh.mdx / *.en.mdx）与导航 meta.*.json
│   ├── getting-started/           # 安装配置、代理与国产模型、首次并行
│   ├── core/                      # Worktree 深坑、分屏导航、Diff 审查、内置编辑器与 Git Graph
│   ├── advanced/                  # Design Mode / CLI、Bots、Native Chat/Activity、远程算力与移动端
│   ├── recipes/                   # 4 套端到端实战剧本
│   └── reference/                 # 交互式速查器、排错 FAQ 与隐私控制
├── src/
│   ├── app/                       # Next.js App Router ([lang] 静态双语路由与静态搜索 JSON)
│   ├── components/                # OrcaLogo、WorkspaceSimulator、DesignModeDemo、CheatSheetExplorer 等
│   └── lib/                       # i18n、站点配置与 Fumadocs source 加载器
├── next.config.mjs                # output: 'export' 与 basePath 支持
├── source.config.ts               # Fumadocs MDX frontmatter schema 校验
└── LICENSE                        # MIT License
```

---

## 参与贡献 / Contributing

非常欢迎通过 **Issue** 或 **Pull Request** 修正过时命令、补充真实踩坑案例或完善英文/中文翻译：

1. Fork 本仓库并创建新分支（建议直接在 Orca 中新开一个 Worktree）；
2. 编辑 `content/docs/` 下对应的 `.zh.mdx` 与 `.en.mdx` 文件（注意保持中英文结构与事实同步，占位符请用反引号包裹如 `` `<repo>` ``）；
3. 提交 PR 前务必本地执行验证：
   ```bash
   npx fumadocs-mdx && npx tsc --noEmit && npm run build
   ```

---

## 开源协议 / License

本项目采用 [MIT License](./LICENSE) 开源。
