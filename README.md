# How to Use Orca · Orca 中文与英文实战教程（V2 · v1.4.294）

> **⚠️ Unofficial Community Guide / 非官方社区实战教程**  
> 本项目是由开发者社区维护的 **非官方** Orca 使用指南，与 Stably AI / Orca 官方无隶属关系。  
> This is an **unofficial community-authored field guide** for Orca and is not affiliated with Stably AI / Orca.  
>
> - **在线阅读 Live Guide**: [https://uniqueann.github.io/how-to-use-orca/](https://uniqueann.github.io/how-to-use-orca/)
> - **Orca 官网 Official Site**: [https://orca.dev](https://orca.dev)
> - **Orca 官方仓库 Official Repo**: [https://github.com/stablyai/orca](https://github.com/stablyai/orca)

---

## 为什么做这份 V2 教程？ / Why This V2 Guide?

[Orca](https://orca.dev) 是一个开源的 **Agent Development Environment (ADE)**：用真正的 Git Worktree 隔离每一个并发 AI Agent（已支持 **20+ Agent**，覆盖 Claude Code、Codex、Antigravity `agy`、DeepSeek Harness、MiniMax M4、Qoder CLI CN、GitHub Copilot CLI、Enterprise Gemini CLI、GLM-5.2、Kimi、Qwen Code 等），并把 **Multi-Repo 多仓联动**、**WSL 2.0 原生宿主**、内置 Chromium **Design Mode**、**Structured Native Chat**、**Activity Center**、**Annotate AI Diff**、**Orca CLI**、**Bots** 与 **Mobile 移动端** 串进同一个工作台。

**V2 全面同步至 `Orca v1.4.294`（2026-12-07），包含 15 篇双语实战指南（30 个 MDX 文件）与 6 大交互式工程工具**：

1. **零落盘密钥、`orca.yaml` 与多仓联动（`v1.4.292`）**：系统讲透 `orca.yaml` 官方合法字段（`256 KiB` 上限、重复键整份拒收、Settings 安全边界）、`Project Settings → Secrets & environment`（OS Keychain / 1Password `op://` / AWS Secrets Manager 3.5 秒零明文注入）与 **Multi-Repo Task Folders**（对齐分支、软链根文件、统一 Source Control 与 `2/3 PRs` 汇总徽标）。
2. **Worktree 隔离与并发成本控制**：彻底解决依赖/密钥/端口/DB 四大深坑，配合 **`v1.4.292` Auto Account Switching (Beta)**、状态栏 **80% 预警芯片**、**DeepSeek 预付余额**与 **Copilot AI 积分**控制并发燃耗。
3. **中国网络环境、WSL 2.0 GA 与国产模型实操**：涵盖代理环境变量、`git config` 代理、**Windows WSL 2.0 Hosts (`v1.4.292` GA)**、**Antigravity `agy` CLI**，以及 **DeepSeek Harness / MiniMax M4 / Qoder CLI CN / GLM-5.2 / Kimi / Qwen** 接入指引。
4. **5 套可直接复用的实战剧本（Playbooks）**：三路竞速（含 **Fork/Rewind** 试错）、一写一审、Design Mode + 图片批注前端秒修、远程/WSL 2.0 + 手机端审批/行内 Diff 批注，以及 **多仓全栈功能联动**。
5. **6 个交互式工程组件 + 15 篇通关进度持久化**：
   - **`SetupWizard`**：30 秒按系统/网络模型栈/项目形态生成起手配置；
   - **`OrcaYamlGenerator`**：严格校验官方 Schema 的 `orca.yaml` / `.worktreeinclude` / Secrets 生成器（支持一键复制与下载）；
   - **`QuotaMixCalculator`**：多路并发额度压力与 80% 预警估算器；
   - **`WorkspaceSimulator`**：单仓与 **`Multi-Repo (v1.4.292)`** Task Folder / `2/3 PRs` / Native Secrets 交互模拟器；
   - **`DesignModeDemo` + `ChatAnnotateRewindDemo`**：浏览器元素抓取与 `v1.4.292` Chat 图片插针框注 + Fork/Rewind 演示；
   - **`CheatSheetExplorer` + `InteractiveChecklist` / `LearningProgressBanner`**：全平台快捷键/CLI 检索与 `localStorage` 持久化 **15 篇通关进度追踪**。

---

## 内容目录 / Curriculum Overview (15 Bilingual Guides · 30 MDX)

| 模块 Section | 中文路径 (`zh`) | English Path (`en`) | 核心主题 Focus |
| :--- | :--- | :--- | :--- |
| **1. 导览 Overview** | `/zh/docs` | `/en/docs` | ADE 概念、BYO 订阅规则、15 篇导览与 Orca vs Cursor vs Conductor vs `tmux` |
| **2. 新手入门 Getting Started** | `/zh/docs/getting-started/install-and-agents` | `/en/docs/getting-started/install-and-agents` | `SetupWizard`、全平台/Arm 安装、WSL 2.0、代理与 `agy`/DeepSeek/MiniMax/Qoder/GLM-5.2 |
| **3. 首次并行 First Parallel Run** | `/zh/docs/getting-started/first-parallel-run` | `/en/docs/getting-started/first-parallel-run` | `QuotaMixCalculator`、5 分钟 3 路并发、Auto Account Switching (Beta) 与额度控本 |
| **4. Worktree 深坑 Worktrees** | `/zh/docs/core/worktrees-and-pitfalls` | `/en/docs/core/worktrees-and-pitfalls` | `WorkspaceSimulator`（单仓/多仓）、依赖/密钥/端口/DB 隔离、`v1.4.293` 秒级删树 |
| **5. 配置与多仓 Config & Multi-Repo** | `/zh/docs/core/orca-yaml-and-multirepo` | `/en/docs/core/orca-yaml-and-multirepo` | `OrcaYamlGenerator`、`orca.yaml` 校验规则、Secrets 零落盘注入与 Multi-Repo Task Folders |
| **6. 键盘导航与分屏 Navigation** | `/zh/docs/core/navigation-and-splits` | `/en/docs/core/navigation-and-splits` | 圆角药丸标签、Dock 式自动隐藏 App Rail、Agents Feed 与 `Cmd/Ctrl-P` / `Cmd/Ctrl-J` |
| **7. 编辑器与 Git Graph** | `/zh/docs/core/editing-and-git` | `/en/docs/core/editing-and-git` | Monaco + Autosave、HTML/Markdown/CSV/Jupyter 查看器、Git Graph 与 inline blame |
| **8. Diff 与批注审查 Review** | `/zh/docs/core/diff-and-review` | `/en/docs/core/diff-and-review` | 联合 Diff、Annotate AI Diff、HTML/MD 直开、多仓 PR Rollup (`2/3 PRs`) 与手机行内批注 |
| **9. Native Chat 与收件箱** | `/zh/docs/advanced/native-chat-and-inbox` | `/en/docs/advanced/native-chat-and-inbox` | `ChatAnnotateRewindDemo`、20+ Agent Chat/CLI、Activity Center、Agents Feed 与通知 |
| **10. Design Mode、CLI 与自动化** | `/zh/docs/advanced/design-cli-and-bots` | `/en/docs/advanced/design-cli-and-bots` | `DesignModeDemo`、`orca` CLI/Orchestration、模拟器、MCP/Skills 与插件脚手架 |
| **11. Orca Bots 专题** | `/zh/docs/advanced/bots` | `/en/docs/advanced/bots` | `SOUL.md`/`MEMORY.md`、Slack/GitHub/Linear/Google 连接器、任务转交、`v1.4.288` 自动清理与 `Who can ask` |
| **12. 远程与移动 Remote & Mobile** | `/zh/docs/advanced/remote-and-mobile` | `/en/docs/advanced/remote-and-mobile` | **WSL 2.0 Hosts GA**、SSH / `orca serve` / Cloud VM 与 Mobile (`dev.orca.app`) 搜改传/Diff 批注 |
| **13. 实战剧本 Playbooks** | `/zh/docs/recipes/real-world-playbooks` | `/en/docs/recipes/real-world-playbooks` | 5 套端到端 SOP（含多仓联动与 Fork/Rewind 试错） |
| **14. 更新雷达 What's New** | `/zh/docs/reference/whats-new` | `/en/docs/reference/whats-new` | `v1.4.286–294` 人话版波次速览（新能力 → 解什么痛点 → 1 分钟开启） |
| **15. 速查与排错 Reference** | `/zh/docs/reference/cheatsheet-and-faq` | `/en/docs/reference/cheatsheet-and-faq` | `CheatSheetExplorer`、`orca.yaml`/Secrets/WSL 2.0/`agy` 排错与遥测关闭 |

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

# 4. 模拟 GitHub Pages 子路径构建（与 .github/workflows/ci.yml & deploy.yml 一致）
NEXT_PUBLIC_BASE_PATH="/how-to-use-orca" npm run build
```

---

## 项目结构 / Project Structure

```text
how-to-use-orca/
├── .github/workflows/
│   ├── ci.yml                     # PR 自动类型检查（tsc --noEmit）与静态导出构建验证
│   └── deploy.yml                 # GitHub Pages 自动静态构建与部署
├── content/docs/                  # 15 对双语 MDX 文档（30 个 *.zh.mdx / *.en.mdx）与 meta.*.json
│   ├── getting-started/           # 安装配置、代理与国产模型、首次并行与额度控本
│   ├── core/                      # Worktree 深坑、orca.yaml 与多仓联动、分屏导航、内置编辑器/Git Graph、Diff 审查
│   ├── advanced/                  # Native Chat & Activity Inbox、Design Mode/CLI、Orca Bots、WSL 2.0/远程与移动端
│   ├── recipes/                   # 5 套端到端实战剧本
│   └── reference/                 # 更新雷达 (v1.4.286–294)、交互式速查器、排错 FAQ 与隐私控制
├── src/
│   ├── app/                       # Next.js App Router ([lang] 静态双语路由与静态搜索 JSON)
│   ├── components/                # SetupWizard、OrcaYamlGenerator、QuotaMixCalculator、
│   │                              # WorkspaceSimulator、DesignModeDemo、ChatAnnotateRewindDemo、
│   │                              # CheatSheetExplorer、InteractiveChecklist、LearningProgressBanner
│   └── lib/                       # i18n、站点配置、localStorage 通关进度 (progress.ts) 与 source 加载器
├── next.config.mjs                # output: 'export' 与 basePath 支持
├── source.config.ts               # Fumadocs MDX frontmatter schema 校验
└── LICENSE                        # MIT License
```

---

## 参与贡献 / Contributing

非常欢迎通过 **Issue** 或 **Pull Request** 修正过时命令、补充真实踩坑案例或完善英文/中文翻译：

1. Fork 本仓库并创建新分支（建议直接在 Orca 中新开一个 Worktree）；
2. 编辑 `content/docs/` 下对应的 `.zh.mdx` 与 `.en.mdx` 文件（注意保持中英文结构与事实同步，占位符请用反引号包裹如 `` `<repo>` ``，避免正文出现裸 `<` 字符与 `<Callout title="...">` 内的字面反引号）；
3. 提交 PR 前务必本地执行验证（与 `.github/workflows/ci.yml` 检查项一致）：
   ```bash
   npx fumadocs-mdx && npx tsc --noEmit && NEXT_PUBLIC_BASE_PATH="/how-to-use-orca" npm run build
   ```

---

## 开源协议 / License

本项目采用 [MIT License](./LICENSE) 开源。
