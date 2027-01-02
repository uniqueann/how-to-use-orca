# How to Use Orca · Orca 中文与英文实战教程（V2.1 · v1.4.329）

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

**V2.1 全面同步至 `Orca v1.4.329`（2027-01-02），包含 16 篇双语实战指南（32 个 MDX 文件）与 7 大交互式工程工具**：

1. **零落盘密钥、`orca.yaml` 审批与多仓联动（`v1.4.292` / `296` / `299`）**：系统讲透 `orca.yaml` 官方合法字段（`256 KiB` 上限、重复键整份拒收、`Project Settings` 总览与脚本 `Approve / Revoke`）、`Project Settings → Secrets & environment`（OS Keychain / 1Password `op://` / AWS Secrets Manager 3.5 秒零明文注入）与 **Multi-Repo Task Folders**（对齐分支、软链根文件、统一 Source Control（含 WSL）、`2/3 PRs` 汇总徽标）。
2. **账号表盘、`Use reset` 与 Switch-vs-Wait 自动切号（`v1.4.295` / `297` / `299`；Claude 限额重置按钮已在 `v1.4.326` 移除）**：Settings 中的 Claude/Codex 账号卡实时呈现用量表盘与单行 Refresh，状态栏与账号卡统一 `Use reset` 续桶（历史行为；Claude 的限额重置按钮已在 `v1.4.326` 移除，Codex 重置额度与自动切号不受影响）；Auto Account Switching 支持 Switch vs Wait、切前校验登录态、跳过已登出账号并在重置后自动续跑。
3. **1000+ 插件生态、浏览器一键搬家、WSL 迁移与独立 ACP（`v1.4.295`–`329`）**：新增第 16 篇专题 [`plugins-and-browser`](/zh/docs/advanced/plugins-and-browser) 与交互式 **`PluginFinder`**（23 款精选官方/社区插件），详解 `v1.4.297` Chrome 扩展/1,000 条历史/Cookie 搬家（含 `Clear Google cookies…`）、`v1.4.299` Windows `\\wsl.localhost` 一键 `Move to <distro> host…`、Antigravity 独立 ACP 隔离与 Pi 重启续跑；`v1.4.304` 起还支持对话内直接切换 Agent、终端触限自动切号与 Bot 级 model/effort；`v1.4.306` 起支持视频帧批注、远端预测回显、项目留 C: 盘跑在 WSL、手机 GitLab MR 与 Antigravity/远端用量扩展；`v1.4.308` 起支持 Chat 内联 MCP apps、Linux 托盘常驻与未读计数、登录过程中导入浏览器登录信息，以及清理前复核并 pin 工作区；`v1.4.309` 起支持编辑器代码导航（定义 / 引用 / 文件大纲 / hover 与文件及 Diff 的 Vim 键位）、手机端 Chat 打磨（长按消息操作与图片全尺寸查看）、飞书 / Lark 原生 Bots Connectors、浏览器链接分屏 / 新标签选择与更广的代理作用范围、Antigravity 用量警告与远端用量来源选择；`v1.4.310` 起支持多窗口（Bots / 项目 / 工作区独立窗口与标签拖出拖回）、Telegram Bots Connectors、Antigravity `agy login` 与 `Settings → AI Provider Accounts` 聚合搜索、手机端 MP4 / MOV 流式预览与 HTML 附件、状态栏 Agent CLI 更新与 Bot Home Chat `/clear`；`v1.4.311` 起支持把标签 / 工作区 / 项目 / Bot 拖出窗口边界成独立窗口并拖回停靠、Codex 触限自动切换已保存账号、Bot 更换底层 Agent 保留 Home Chat 历史且忙碌时可立即接收后续消息、Telegram / 飞书 / Lark 私信独立对话与提示审批、无头 Linux 服务器从桌面或手机更新、远端宿主经企业代理访问、手机端独立 Permissions / Context 页面与笔记修复、多仓操作影响预览，以及按 merge base 审阅 PR diff、查看大文本文件与更安全的 Sync；`v1.4.312` 起支持 App rail 与 Activity Center 引导导览、跨机器文件夹项目、插件市场浏览与排序、Claude / Antigravity chat 的 `/usage` 与剩余配额、`+` 菜单 Antigravity 登录、Linear 到期日与逾期任务、chat 图片路径悬浮预览与 Android 模拟器复制文本，并修复终端跨更新与后端重启保持连接、server 浏览器标签断网恢复、无云端连接的 Telegram / 飞书 / iMessage 连接器回复与审批提示，以及手机端更清晰的聊天步骤与已完成工作折叠；`v1.4.313` 起支持 Bots 向 Telegram / 飞书 / Lark / iMessage 投递工作区图片、文件与定时 Bot 更新（新建 Telegram 连接获得私聊 topics，飞书 / Lark 群成员可 @ 提及召唤 Bot）、按终端独立切号、更多安装方式的 CLI 更新与 Settings 四组重组（Agents / Connections / Workspace / App）、SSH 服务器管理（远端更新对话框、硬件 SSH 密钥与在服务器上创建 folder 项目）与 Chat 可组合性（回复生成中发送全部排队消息、文件粘贴在光标位置），并修复已退出终端窗格重启、配对服务器项目刷新后保留、WSL 宿主在发行版重启后自动重连、Git LFS 图片预览、GitLab MR diff 全宿主加载与最小化 / 隐藏时 Agent 提醒（Windows ARM64 本版仍停留在 `v1.4.308`）；`v1.4.314` 起支持 Background compaction 后台压缩、手机端 Home 改版与触限切号、登录链接复制到另一浏览器 Profile 与 Antigravity Orca 内验证、屏幕常亮与 Feishu / Lark 最终答案通知；`v1.4.315` 起支持 Bots / 群聊侧栏文件夹、编辑器标签视频帧批注、一次发送全部排队消息、飞书 / Lark 转发与引用回复及只唤醒被 @ 的 Bot；`v1.4.316` 起支持实验性 Threads 视图、终端链接悬浮预览、Bots 拖入文件夹与手动排序、Tasks 标签颜色、更清晰 merge / rebase 冲突与改版 Launcher；`v1.4.318` 起支持手机端 Chat 变更文件卡片与 Worked for 展开 diff、直接回复 Bot 的 Needs you 项、Cmd/Ctrl+F 搜索 Items、配额重置后继续派发排队消息、Checks 支持 Bitbucket / Azure DevOps / Gitea、聊天历史搜索与 Find in Files 正则增强（Windows ARM64 remains on version 1.4.317）；`v1.4.319` 起支持 Agent CLI 自动更新默认开启（Claude Code 在 macOS / Linux 原生安装空闲时自动安装，其他 Agent 与安装方式给出提醒，可在小卡片切回仅提醒）、实验性 Threads 从左侧栏发起无需项目或 Bot 的快速对话并汇总全部工作区对话、Bot 图片预览（Use / Discard / Try again）、Items 搜索方向键导航与 Telegram 群组媒体占位符及 `orca telegram read --download` 下载；`v1.4.320` 起支持在 Settings → Appearance 选择显示哪些侧栏分区（Projects / Bots / Threads）、同一工作区内把终端窗格拖到其他标签之间并保留会话与草稿、自动切号后符合条件的 chats 与 terminals 原地继续、浏览器标签与 HTML 预览双指缩放，以及手机端 Chat / Tasks 与 Feed / Bots / Sessions 更新；`v1.4.321` 起支持命令行关闭 Bot 侧边对话（`orca bot chats close <chat-id>...` 一次最多 100 个，`orca bot chats open <chat-id>` 重新打开，聊天列表打开的在前、关闭的在后）、worker 行显示 Agent logo 与折叠助手行状态修复（Windows ARM64 仍停留在 `v1.4.317`）；`v1.4.322` 起支持在兼容 Orca 窗口间拖放 Bots / 工作区 / 项目 / 标签及把文件拖出到其他应用、`Cmd+Shift+T` / `Ctrl+Shift+T` 重开已关闭对话并保留 pin 状态与标签颜色、chat / Bot 选用 Muse Code 与 Settings prompt 建议 / 发送快捷键、GitHub PR 直接 Approve / Review 及手机 chat 回答 Bot 提问；`v1.4.323` 起支持置顶 Bot 并拖动排序、Bots 橙色 Needs You 徽标 / 点文件夹数字不展开审阅 / 直接在文件夹新建 Bot、Unreads 最新在前且正在读的保持可见、Claude Chat 子代理下钻与 ultramode 进度、长回答展开原问题与 Find 自动展开折叠消息、大型 PR 行数与任意文件评论、粘贴 GitHub 仓库 URL 直接 clone、删除 Git 工作区前检查 git status 漏报的已跟踪文件改动、手机终端默认 Enter / Home 长按置顶 / 模拟器文件拖放与 iOS Simulator Keyboard 开关；`v1.4.324` 起支持在 Tasks 页任意 GitHub issue / PR / project 行经 Start 旁菜单 `Send to bot…` 选 Bot、加备注开新对话、Agent 控制的浏览器标签紫色内发光与大光标、Android 10+ 把工作区视频保存到相册（需更新手机 App，Android APK 可下、Google Play 审核中）、把电子表格单元格粘贴成可编辑 Markdown 表格、在 Orca 对话查看 Bot 发到 Slack / Telegram / 飞书 / Lark / iMessage 的文件、重启后重新打开上次查看的 Bot 工单（可 Back to Home）、Activity 默认从 Unreads 开始并记住偏好、Claude 子代理 spinner / 更干净名字 / 裁剪路径与 Read-only 标注、更多本地 CLI 自动更新（Apple silicon Codex npm、macOS / Linux OpenCode 2 原生安装、macOS Claude Code app bundle 空闲时）、配对服务器启动卡片粘贴文件、Settings 独立 Orca Account 页与 Agents 下 Stats & Usage 条目、Windows 首次设置 Add WSL distro、隐藏窗口延后刷新 / 空闲文件监视休眠 / 长 Markdown 更顺 / Activity 立即显示，以及手机逐步返回导航与 Codex 草稿 / Claude 切号 / SSH Connect / WSL Retry / Open here 等修复；`v1.4.326` 修复 `v1.4.325` 引入的终端 workbench 崩溃，新增实验性统一侧栏（无需先选项目即可开聊）、更多 Bot 控制（全局或按 Bot / 手机端关闭 Use worker agents 与 Track tasks and questions）、把 GitLab / Linear / Jira 任务发给 Bot、Shift+↑/↓ 调推理强度、原生 Muse Code（MSP JSON-RPC）与 ZCode、Telegram / 飞书 / Lark 回答 Bot、均衡分屏、Android 模拟器一步连接、WSL skills / 离线工作区 / 清理移出发行版、签名 Linux APT / RPM 源、动态读取 Claude 模型与手机 OTA 更新，并移除已废弃的 Claude 限额重置按钮；`v1.4.327` 起新增一键对任意 agent / bot 开聊的新 thread launcher 与 Threads V2（snooze、Mark as done、Threads / Workspaces 视图切换、thread tabs 内联、无项目 thread 可删，Unified sidebar 新用户默认开启）、新 agent 状态 moving dots loader（可切回黄色环）、跨工作区 / 跨窗口拖 tab 与 pane 及更顺滑的面板缩放、Bot 控制（两项默认开启，关闭后 Bot 自己处理代码并在 chat 直接回复，附一次性介绍卡）、内置 Claude / Codex 在新模型需要时自动升级、从 chat 行直接打开运行中的后台命令、按偏好语言推荐本地语音听写模型，并恢复 Windows on ARM 原生 ARM64 安装包（此前停留在 `v1.4.323`），手机端 Quick thread chats 即将到来（官方插件目录更新为 51 个）；`v1.4.328` 起新增 **Settings → Agents** 自定义 ACP / CLI Agent（可从 **Official ACP Registry** 安装或添加，用于 chat、终端、Bots 与历史，自定义 ACP Agent 显示 subagents）、手机端 **Workspaces 标签**（底部栏 **Feed / Bots / Threads / Workspaces / More**，**Activity** 与 **Usage** 收进 **More**，标签显示 **Needs you** 计数，**Threads** 与 working dots 与桌面端一致，**New workspace** 输入框跟随 Chat UI、支持无项目 threads、内联显示 Bot 照片、待处理工作区合并为 pill，**Back** 返回更干净；新电脑下发的 Home 与标签页随桌面更新 **OTA** 到达兼容手机 App，旧版手机 App 的内置 Home 需更新手机 App、不走 OTA，Android APK 可立即下载、App Store / Google Play 审核中可能需 1–2 天）、更聪明的 New Chat 与模型选择器（默认打开在上次聊天的 Bot，起始页模型选择器新增 side jump rail、sticky headings 与带标题的 effort card）、Slack 提问卡对所有人开启并显示所选答案（按 Bot：**Settings → Notifications → Needs permission**）且自动化结果可从同一列表路由到 Slack / Discord / Telegram / 飞书 / Lark、Chat 连按两次 Esc 结束本轮（**Settings → Chat & voice → Behavior → Stop with Esc**）与按 ↑ 编辑排队消息、Markdown 表格可点击复选框、全机 Resource Manager（配置配对服务器后打开即见每台机器实时 CPU 与内存总览）、桌面更新静默下载（**Settings → General → Updates → Update behavior**）与 Linux 软件包注册签名仓库，并修复 Switch accounts automatically 触限自动续聊、Antigravity 1M 上下文工作预算、Codex 跨模型保留 effort、`:shortcode:` emoji、工作区清理 / 终端历史与休眠、Windows **Restart to Update** 安装更新、snoozed / done threads 重启保留、起始页即时保留草稿与桌面 host 手机同步 threads；`v1.4.329`（GitHub Releases + 官网 changelog 双端同步发布，含原生 Windows ARM64 安装包）起新增 Chat 文件编辑审批卡片行内红绿 Diff（点 **Details** 看全文）、运行中 Claude 命令实时输出（完成后显示耗时与失败退出码）、新对话首句输入 `@` 选 Bot 自动投递结果、自定义 ACP 在对话与 Bots 中选 model / effort、模型需新版 Claude Code / Codex 时桌面与手机端提示一键 **Update**、账号浮层展示所有已保存账号限额与重置时间、`Settings → AI Provider Accounts` 按单个供应商关闭自动切号及触限切新模型立即尝试、Telegram Bot 主动发文件与按首条消息命名私聊 topic、飞书 / Lark Bot 置顶消息与通知全群、聊天 App 私聊 `!new` / `!compact` 指令（Claude 支持 `` `!compact <方向>` ``）、定时自动化从遗留 Git `index.lock` 自动恢复、受监管的无头 Linux x64 Server 空闲自更新（失败自动回滚、重启期间终端不断线，可在 `Settings → General → Updates` 或手机 **Edit computer** 关闭）及远端 server 最低兼容 `v1.4.200+`、全新类 iOS 27 手机端外观与浮动底栏及 Threads 单一列表左滑双向同步（新外观/浮动底栏及 `android-v0.0.89` / `0.0.90` 需更新手机 App，Threads 左滑/离线排队消息等随电脑端 `v1.4.329` 走 OTA），以及浏览器 Agent 跨站嵌入表单与慢图修复、Go / Rust / Java 参数与局部变量 **Go to Definition**、Notebook `!pip install` 独立环境隔离、Markdown 预览宽表横向滚动、纯文本框听写 **Undo**、终端更新后台服务迁移不等对话结束与切换对话内存增长修复。
4. **5 套可直接复用的实战剧本（Playbooks）**：三路竞速（含 **Fork/Rewind** 试错）、一写一审、Design Mode + 图片批注前端秒修、远程/WSL 2.0 + 手机端审批/后台上传/行内 Diff 批注，以及 **多仓全栈功能联动**。
5. **7 个交互式工程组件 + 16 篇通关进度持久化**：
   - **`SetupWizard`**：30 秒按系统/网络模型栈/项目形态生成起手配置（含 `Move to <distro> host…` 与浏览器迁移指引）；
   - **`OrcaYamlGenerator`**：严格校验官方 Schema 的 `orca.yaml` / `.worktreeinclude` / Secrets 生成器（支持一键复制与下载）；
   - **`QuotaMixCalculator`**：多路并发额度压力、80% 预警、自动切号（Claude 的 `Use reset` 按钮已在 `v1.4.326` 移除）与 Switch-vs-Wait 估算器；
   - **`WorkspaceSimulator`**：单仓与 **`Multi-Repo (v1.4.292)`** Task Folder / `2/3 PRs` / Native Secrets 交互模拟器；
   - **`DesignModeDemo` + `ChatAnnotateRewindDemo`**：浏览器元素抓取与 Chat 图片插针框注 + Fork/Rewind 演示；
   - **`PluginFinder`**：按分类（中文桥接 / 额度监控 / 查看器 / Git 与运维 / 主题图标）与官方/社区筛选 23 款精选插件（覆盖 1000+ 插件生态）；
   - **`CheatSheetExplorer` + `InteractiveChecklist` / `LearningProgressBanner`**：全平台快捷键/CLI 检索（含 `Cmd+F` 文件搜索、触控板滑动、`linear view`、`mcp list`）与 `localStorage` 持久化 **16 篇通关进度追踪**。

---

## 内容目录 / Curriculum Overview (16 Bilingual Guides · 32 MDX)

| 模块 Section | 中文路径 (`zh`) | English Path (`en`) | 核心主题 Focus |
| :--- | :--- | :--- | :--- |
| **1. 导览 Overview** | `/zh/docs` | `/en/docs` | ADE 概念、BYO 订阅规则、16 篇导览与 Orca vs Cursor vs Conductor vs `tmux` |
| **2. 新手入门 Getting Started** | `/zh/docs/getting-started/install-and-agents` | `/en/docs/getting-started/install-and-agents` | `SetupWizard`、全平台/Arm 安装、WSL `Move to host…`、Rust 终端宿主、`agy` 独立 ACP 与国产模型 |
| **3. 首次并行 First Parallel Run** | `/zh/docs/getting-started/first-parallel-run` | `/en/docs/getting-started/first-parallel-run` | `QuotaMixCalculator`、5 分钟 3 路并发、Settings 额度表盘、`Use reset`（Claude 按钮已于 `v1.4.326` 移除）与 Switch-vs-Wait 自动切号 |
| **4. Worktree 深坑 Worktrees** | `/zh/docs/core/worktrees-and-pitfalls` | `/en/docs/core/worktrees-and-pitfalls` | `WorkspaceSimulator`（单仓/多仓）、依赖/密钥/端口/DB 隔离、秒级删树与 Cleanup 护栏 |
| **5. 配置与多仓 Config & Multi-Repo** | `/zh/docs/core/orca-yaml-and-multirepo` | `/en/docs/core/orca-yaml-and-multirepo` | `OrcaYamlGenerator`、`Project Settings` 脚本审批、`orca.yaml` 校验、Secrets 与 Multi-Repo Task Folders |
| **6. 键盘导航与分屏 Navigation** | `/zh/docs/core/navigation-and-splits` | `/en/docs/core/navigation-and-splits` | 浮动分屏、触控板滑动、Files 面板 `Cmd/Ctrl+F` 搜索、圆角标签与自动隐藏 App Rail |
| **7. 编辑器与 Git Graph** | `/zh/docs/core/editing-and-git` | `/en/docs/core/editing-and-git` | Monaco + Autosave、HTML/Markdown/CSV/Jupyter 查看器、Git Graph 与 inline blame |
| **8. Diff 与批注审查 Review** | `/zh/docs/core/diff-and-review` | `/en/docs/core/diff-and-review` | 联合 Diff、Annotate AI Diff、HTML/MD 直开、多仓 PR Rollup (`2/3 PRs`) 与手机行内批注 |
| **9. Native Chat 与收件箱** | `/zh/docs/advanced/native-chat-and-inbox` | `/en/docs/advanced/native-chat-and-inbox` | `ChatAnnotateRewindDemo`、独立 ACP + 回复插话 + Tasks 卡片、Pi 重启续跑与 Claude `/` HTTP MCP Skills |
| **10. Design Mode、CLI 与自动化** | `/zh/docs/advanced/design-cli-and-bots` | `/en/docs/advanced/design-cli-and-bots` | `DesignModeDemo`、`orca linear view` / `orca mcp list`、模拟器、MCP/Skills 与插件脚手架 |
| **11. Orca Bots 专题** | `/zh/docs/advanced/bots` | `/en/docs/advanced/bots` | 绑定项目、Slack 富卡片、7 天/3 天 Wait、侧边对话 7 天自动关闭、Bot 级 model/effort 与 GitHub 企业 IP 白名单 |
| **12. 插件生态与浏览器迁移 Plugins & Browser** | `/zh/docs/advanced/plugins-and-browser` | `/en/docs/advanced/plugins-and-browser` | **`PluginFinder`**（23 精选 / 1000+ 插件）与 `v1.4.297` Chrome 扩展 / 1,000 条历史 / Cookie 一键搬家 |
| **13. 远程与移动 Remote & Mobile** | `/zh/docs/advanced/remote-and-mobile` | `/en/docs/advanced/remote-and-mobile` | **WSL 2.0 一键迁入**、远程完整 Agent 选择器、`orca serve` 与 Mobile 后台上传/建议右滑 |
| **14. 实战剧本 Playbooks** | `/zh/docs/recipes/real-world-playbooks` | `/en/docs/recipes/real-world-playbooks` | 5 套端到端 SOP（含多仓联动与 Fork/Rewind 试错） |
| **15. 更新雷达 What's New** | `/zh/docs/reference/whats-new` | `/en/docs/reference/whats-new` | `v1.4.286–329` 人话版波次速览 + Coming Soon 预览 |
| **16. 速查与排错 Reference** | `/zh/docs/reference/cheatsheet-and-faq` | `/en/docs/reference/cheatsheet-and-faq` | `CheatSheetExplorer`、`orca.yaml`/Secrets/WSL 2.0/`agy` 排错与遥测关闭 |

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
├── content/docs/                  # 16 对双语 MDX 文档（32 个 *.zh.mdx / *.en.mdx）与 meta.*.json
│   ├── getting-started/           # 安装配置、代理与国产模型、首次并行与额度控本
│   ├── core/                      # Worktree 深坑、orca.yaml 与多仓联动、分屏导航、内置编辑器/Git Graph、Diff 审查
│   ├── advanced/                  # Native Chat、Design Mode/CLI、Orca Bots、1000+ 插件与浏览器搬家、WSL 2.0/远程与移动端
│   ├── recipes/                   # 5 套端到端实战剧本
│   └── reference/                 # 更新雷达 (v1.4.286–329)、交互式速查器、排错 FAQ 与隐私控制
├── src/
│   ├── app/                       # Next.js App Router ([lang] 静态双语路由与静态搜索 JSON)
│   ├── components/                # SetupWizard、OrcaYamlGenerator、QuotaMixCalculator、
│   │                              # WorkspaceSimulator、DesignModeDemo、ChatAnnotateRewindDemo、
│   │                              # PluginFinder、CheatSheetExplorer、InteractiveChecklist、LearningProgressBanner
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
