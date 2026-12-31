export type LandingLocale = 'zh' | 'en';

export interface LearningPathItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  topics: string[];
  href: string;
  cta: string;
  tone: 'emerald' | 'sky' | 'amber';
}

export interface ComparisonRow {
  dimension: string;
  orca: string;
  cursor: string;
  conductor: string;
  tmux: string;
}

export interface PitfallCardItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  fixSummary: string;
  tone: 'rose' | 'amber' | 'sky' | 'emerald';
  links: Array<{ label: string; href: string }>;
}

export function getLearningPaths(lang: LandingLocale): LearningPathItem[] {
  const isZh = lang === 'zh';
  return [
    {
      id: 'beginner',
      badge: isZh ? '第 1–3 篇 · 新手入门' : 'Docs 1–3 · Beginner',
      title: isZh
        ? '安装、模型接入与首个并行 PR'
        : 'Install, Agents & First Parallel PR',
      description: isZh
        ? '搞懂 ADE 与 IDE 定位差异，通过安装向导配好 Windows WSL 2.0、终端代理与 Antigravity / DeepSeek / GLM-5.2，借助 Effort 滑块与自动切号 15 分钟跑通 3 路并发交付。'
        : 'Grasp why an ADE beats single-thread chats, set up WSL 2.0, proxies, and Antigravity / DeepSeek / GLM-5.2 CLIs, and ship 3 parallel worktrees in 15 min.',
      topics: isZh
        ? [
            'ADE 架构、选型与 BYO 订阅',
            'WSL 2.0、终端代理与 8+ Agent CLI',
            '3 路并发、Effort 滑块与自动切号',
          ]
        : [
            'ADE model & BYO subscriptions',
            'WSL 2.0, proxies & 8+ Agent CLIs',
            '3-way run, Effort slider & Auto Switch',
          ],
      href: `/${lang}/docs`,
      cta: isZh ? '从第 1 篇开始' : 'Start Beginner Path',
      tone: 'emerald',
    },
    {
      id: 'daily',
      badge: isZh ? '第 4–8 篇 · 日常高频' : 'Docs 4–8 · Daily Workflow',
      title: isZh
        ? 'Worktree、orca.yaml 多仓、Git Graph 与 Diff'
        : 'Worktrees, orca.yaml Multi-Repo & Git Graph',
      description: isZh
        ? '用 orca.yaml、.worktreeinclude 与 Secrets 零落盘注入根治 4 大深坑，开启 Multi-Repo 多仓任务联动与统一 PR 汇总（2/3 PRs），并用内置编辑器、Git Graph、胶囊标签页与行级 AI Diff 批注审阅。'
        : 'Solve the 4 worktree pitfalls via orca.yaml, .worktreeinclude & zero-disk Secrets, run Multi-Repo Task Folders (2/3 PRs), and review via Git Graph, Pill Tabs & AI Diff.',
      topics: isZh
        ? [
            'Worktree 4 大深坑与极速清理',
            'orca.yaml、零落盘密钥与 Multi-Repo',
            '内置编辑器、Git Graph 与 AI Diff 批注',
          ]
        : [
            '4 worktree pitfalls & fast removal',
            'orca.yaml, Secrets & Multi-Repo Folders',
            'Built-in Editor, Git Graph & AI Diff',
          ],
      href: `/${lang}/docs/core/worktrees-and-pitfalls`,
      cta: isZh ? '进入日常核心篇' : 'Open Daily Workflow',
      tone: 'sky',
    },
    {
      id: 'advanced',
      badge: isZh
        ? '第 9–16 篇 · 高阶、插件生态、剧本与更新雷达'
        : 'Docs 9–16 · Advanced, Plugins, Playbooks & Radar',
      title: isZh
        ? 'Native Chat、Bots、1000+ 插件与更新雷达'
        : 'Native Chat, Bots, 1000+ Plugins & Radar',
      description: isZh
        ? '用 Antigravity 独立 ACP、Pi 重启续跑、Design Mode 与 Orca Bots（Slack 富卡片 + 绑定项目），配合 1000+ 插件生态与浏览器搬家（PluginFinder）、5 大实战剧本、v1.4.286–328 更新雷达与速查落地。'
        : 'Scale with Antigravity isolated ACP, Pi restart recovery, Design Mode & Bots (project linking + Slack rich cards), 1000+ Plugins & Browser Import (PluginFinder), 5 Playbooks, v1.4.286–328 Radar & Cheat Sheet.',
      topics: isZh
        ? [
            'Native Chat 独立 ACP · Pi 续跑 · / HTTP MCP',
            '1000+ 插件生态 (PluginFinder) & 浏览器搬家',
            'Bots 绑定项目 · 5 大剧本 · v1.4.286–328 雷达',
          ]
        : [
            'Isolated ACP · Pi Recovery · / HTTP MCP Skills',
            '1000+ Plugins (PluginFinder) & Browser Import',
            'Bot Project Links · 5 Playbooks · v1.4.286–328 Radar',
          ],
      href: `/${lang}/docs/advanced/native-chat-and-inbox`,
      cta: isZh ? '探索高阶、插件与更新雷达' : 'Explore Advanced, Plugins & Radar',
      tone: 'amber',
    },
  ];
}

export function getComparisonRows(lang: LandingLocale): ComparisonRow[] {
  const isZh = lang === 'zh';
  return [
    {
      dimension: isZh ? '核心定位' : 'Core Paradigm',
      orca: isZh
        ? 'ADE：多 CLI Agent + Worktree 并行调度中枢'
        : 'ADE: Multi-CLI & Worktree Orchestrator',
      cursor: isZh
        ? 'AI 原生代码编辑器（单主工作区体验为主）'
        : 'AI-first IDE / code editor (single-workspace centric)',
      conductor: isZh
        ? '多 Agent 桌面封装（Cloud 将于 2026-11 关闭）'
        : 'Multi-agent wrapper (Cloud shutting down Nov 2026)',
      tmux: isZh
        ? '纯终端多窗格复用（零内置 UI 与生命周期管理）'
        : 'DIY terminal multiplexer (manual lifecycle)',
    },
    {
      dimension: isZh ? '多仓与并行隔离' : 'Parallel & Multi-Repo',
      orca: isZh
        ? '单仓隔离 Worktree + Multi-Repo 多仓任务文件夹（统一 Source Control 与 PR 汇总）'
        : 'Isolated Git worktree + Multi-Repo Task Folders (unified Source Control & PR rollup)',
      cursor: isZh
        ? '默认共享工作目录，跨仓需切窗口且多路易冲突'
        : 'Shared checkout by default; multi-repo needs separate windows',
      conductor: isZh
        ? '支持单仓 worktree，缺乏内置浏览器与多仓 PR 聚合视图'
        : 'Single-repo worktree; lacks built-in browser & multi-repo PR rollup',
      tmux: isZh
        ? '跨仓并行需手动编写脚本管理 worktree、端口与清理'
        : 'Manual scripting for cross-repo worktrees, ports & cleanup',
    },
    {
      dimension: isZh ? '系统与 WSL 2.0' : 'Platform & WSL 2.0',
      orca: isZh
        ? 'macOS · Linux · Windows 原生 + WSL 2.0 默认宿主（v1.4.292 GA）& Win Arm'
        : 'macOS · Linux · Native Windows + WSL 2.0 Hosting (GA default) & Win Arm',
      cursor: isZh
        ? '桌面三端支持，WSL 需依赖 Remote 扩展桥接'
        : 'Cross-platform IDE; WSL relies on Remote extension bridge',
      conductor: isZh
        ? 'macOS 为主，Cloud 2026-11-20 关停、桌面端 2027 年初 EOL'
        : 'macOS-first; Cloud ends Nov 20, 2026 · Desktop EOL early 2027',
      tmux: isZh
        ? '运行于 Linux / macOS / WSL 终端内，无统一桌面图形宿主'
        : 'Runs inside Linux / macOS / WSL shells; no unified desktop GUI',
    },
    {
      dimension: isZh ? '计费、模型与切换' : 'Models & Auto-Switch',
      orca: isZh
        ? 'MIT 开源免费 · BYO 订阅 + Settings 额度表盘 / Switch-vs-Wait 自动切号（Claude 限额重置按钮已在 v1.4.326 移除）'
        : 'MIT Free · BYO Plans + Settings Usage Gauges / Switch-vs-Wait Auto-Switch (Claude limit reset button removed in v1.4.326)',
      cursor: isZh
        ? '订阅制 + 平台打包额度，模型路由受客户端约束'
        : 'Paid subscription + bundled credits',
      conductor: isZh
        ? '依赖平台桌面打包，逐步转向本地维护与退场期'
        : 'Desktop wrapper entering wind-down phase',
      tmux: isZh
        ? '免费 · 自带各家 CLI 订阅，无状态栏额度与余额追踪'
        : 'Free · BYO CLI plans without status-bar quota or balance tracking',
    },
    {
      dimension: isZh ? '可视化与对话回溯' : 'Design, Chat & Diff',
      orca: isZh
        ? 'Design Mode (A/G/D) + AI Diff 逐行批注 + Chat 分叉回滚 (Fork/Rewind)'
        : 'Design Mode (A/G/D) + AI Diff Annotate + Chat Fork & Rewind',
      cursor: isZh
        ? '编辑器内联 Composer Diff，无内置浏览器 DOM 取样'
        : 'In-editor diff composer; no built-in browser DOM grabber',
      conductor: isZh
        ? '基础 Diff 视图，无 Design Mode 抓取与对话批注回溯'
        : 'Basic diff view without Design Mode capture or chat fork/rewind',
      tmux: isZh
        ? 'git diff 文本输出 + 人工复制报错与分支回滚'
        : 'Raw git diff + manual copy-paste and branch resets',
    },
    {
      dimension: isZh ? '配置、密钥与迁移' : 'Config, Secrets & Migration',
      orca: isZh
        ? 'orca.yaml 审批 + 零落盘密钥 + 1000+ 插件 + 浏览器扩展/历史/Cookie 一键搬家'
        : 'orca.yaml Approve/Revoke + zero-disk Secrets + 1000+ plugins + browser import',
      cursor: isZh
        ? 'VS Code 分支插件生态，团队配置偏编辑器工作区'
        : 'VS Code fork ecosystem; workspace config bound to IDE',
      conductor: isZh
        ? 'conductor.json setup/archive 脚本可平滑映射至 Orca'
        : 'Direct conductor.json setup/archive migration path into Orca',
      tmux: isZh
        ? '零锁定，但 .env、密钥注入与环境恢复全靠手工拼装'
        : 'Zero lock-in, manual .env copying and session recovery',
    },
  ];
}

export function getPitfallCards(lang: LandingLocale): PitfallCardItem[] {
  const isZh = lang === 'zh';
  return [
    {
      id: 'worktree-4-pitfalls',
      tag: isZh ? '必踩 4 坑 · V2 原生解法' : '4 Pitfalls · V2 Native Fix',
      title: isZh
        ? 'Worktree 4 大深坑：.env 丢失、依赖、端口与明文密钥风险'
        : '4 Worktree Pitfalls: .env, Deps, Ports & Plaintext Secrets',
      description: isZh
        ? 'git worktree 只隔离已追踪代码：未提交的 .env.local 与 node_modules 会消失，多路 dev server 抢占 :3000 端口，并发迁移还会污染共享 DB；四处拷贝明文 .env 更会放大密钥泄漏面。'
        : 'git worktree isolates tracked files only: ignored .env.local and node_modules vanish, dev servers collide on :3000, concurrent migrations corrupt one DB, and copying plaintext .env files multiplies secret sprawl.',
      fixSummary: isZh
        ? '解法：orca.yaml (scripts.setup / sharedDirectories) + .worktreeinclude + Secrets 零落盘注入（Keychain / 1Password / AWS Secrets Manager）+ 独立 PORT 与分支 DB。'
        : 'Fix: orca.yaml (scripts.setup / sharedDirectories) + .worktreeinclude + zero-disk Secrets (Keychain / 1Password / AWS Secrets Manager) + per-branch PORT & DB.',
      tone: 'rose',
      links: [
        {
          label: isZh ? '4 大深坑完整解法' : 'Worktree Isolation Guide',
          href: `/${lang}/docs/core/worktrees-and-pitfalls`,
        },
        {
          label: isZh ? 'orca.yaml 与密钥生成器' : 'orca.yaml & Secrets Builder',
          href: `/${lang}/docs/core/orca-yaml-and-multirepo`,
        },
      ],
    },
    {
      id: 'quota-burn',
      tag: isZh ? '3× 额度控本 · v1.4.299' : '3× Quota Control · v1.4.299',
      title: isZh
        ? '并发成本预警：Settings 额度表盘、自动切号与 Switch vs Wait'
        : 'Parallel Cost Control: Usage Gauges, Auto-Switch & Switch vs Wait',
      description: isZh
        ? '同时开启 3 个 Worktree 跑 Claude Code 或 Codex 会以 3 倍速消耗窗口；切号时若撞上已登出备用号或错过重置刷新，更容易在 PR 收尾前断流。'
        : 'Running 3 worktrees simultaneously burns Claude & Codex buckets 3× faster; stale signed-out backup accounts or missed resets can still stall a run mid-PR.',
      fixSummary: isZh
        ? '解法：Settings 实时用量表盘 + Auto Account Switching（Switch vs Wait、跳过已登出号、重置后自动续跑）+ Effort 滑块（Claude 限额重置按钮已在 v1.4.326 移除）。'
        : 'Fix: Settings live usage gauges + Switch-vs-Wait Auto Account Switching (skips signed-out accounts & auto-continues after reset) + Effort slider (Claude limit reset button removed in v1.4.326).',
      tone: 'amber',
      links: [
        {
          label: isZh ? '并发控本与自动切号实战' : 'Quota & Parallel Run Guide',
          href: `/${lang}/docs/getting-started/first-parallel-run`,
        },
      ],
    },
    {
      id: 'china-proxy-models',
      tag: isZh ? '网络 · WSL 迁移 · 独立 ACP' : 'Proxy · WSL Move · Isolated ACP',
      title: isZh
        ? '终端代理、WSL 一键迁移与 Antigravity 独立 ACP 隔离'
        : 'Proxies, WSL One-Click Move & Antigravity Isolated ACP',
      description: isZh
        ? 'CLI Agent 不读浏览器代理易卡握手；Windows 旧项目放在 \\\\wsl.localhost 曾阻碍迁移；Antigravity 多开若共享进程则上下文互相拖慢。'
        : 'CLI agents ignore browser proxy settings; legacy \\\\wsl.localhost projects previously blocked host moves; shared Antigravity processes bloated multi-chat context.',
      fixSummary: isZh
        ? '解法：对齐 HTTP_PROXY / NO_PROXY + 侧栏 Move to <distro> host… 自动修 worktree 链接（v1.4.299）+ Antigravity 独立 ACP 服务器与自动保存 Google 切号（v1.4.295）。'
        : 'Fix: Export HTTP_PROXY/NO_PROXY + sidebar Move to <distro> host… with worktree link repair (v1.4.299) + Antigravity isolated ACP servers & auto-saved Google switches.',
      tone: 'sky',
      links: [
        {
          label: isZh ? '安装、代理与 WSL / ACP 配置' : 'Install, Proxy, WSL & ACP',
          href: `/${lang}/docs/getting-started/install-and-agents`,
        },
      ],
    },
    {
      id: 'writer-reviewer-privacy',
      tag: isZh ? '插件 · 雷达 · 隐私' : 'Plugins · Radar · Privacy',
      title: isZh
        ? '1000+ 插件与自定义 Agent · v1.4.328 雷达 · 遥测关闭'
        : '1000+ Plugins & Custom Agents · v1.4.328 Radar · Privacy',
      description: isZh
        ? '每次重装环境都要重新配扩展、翻 1,000 条历史与登录态；同时高频周更需要人话雷达，企业开发机也必须有确定性的遥测关闭开关。'
        : 'Rebuilding Chrome extensions, history, and cookies slows onboarding; weekly Orca releases need a plain-language radar while teams need deterministic telemetry opt-out.',
      fixSummary: isZh
        ? '解法：v1.4.297 浏览器搬家 + PluginFinder（23 精选 / 1000+ 插件）+ v1.4.286–328 更新雷达 + ORCA_TELEMETRY_DISABLED=1 / DO_NOT_TRACK=1。'
        : 'Fix: v1.4.297 Browser Import + PluginFinder (23 curated / 1000+ total) + v1.4.286–328 Radar + ORCA_TELEMETRY_DISABLED=1 / DO_NOT_TRACK=1.',
      tone: 'emerald',
      links: [
        {
          label: isZh ? '1000+ 插件与浏览器搬家' : '1000+ Plugins & Browser Import',
          href: `/${lang}/docs/advanced/plugins-and-browser`,
        },
        {
          label: isZh ? '更新雷达 (v1.4.286–328)' : "What's New Radar (v1.4.286–328)",
          href: `/${lang}/docs/reference/whats-new`,
        },
        {
          label: isZh ? '隐私开关与速查' : 'Privacy & Cheat Sheet',
          href: `/${lang}/docs/reference/cheatsheet-and-faq`,
        },
      ],
    },
  ];
}
