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
        ? '安装、权限与首条并行 PR'
        : 'Install, Agents & First Parallel PR',
      description: isZh
        ? '搞懂 ADE 与 IDE 的定位差异，配置 CLI 权限（Yolo / Manual）、国内终端代理与 GLM-5.2 等国产模型，15 分钟跑通 3 路并发交付。'
        : 'Grasp why an ADE beats single-thread chats, configure CLI permissions, proxies, and BYO models, and ship a parallel worktree PR in 15 min.',
      topics: isZh
        ? ['ADE 架构与 BYO 订阅', '代理环境变量与国产模型', '3 路并发与 80% 额度预警']
        : ['ADE model & BYO subscriptions', 'Proxy & domestic model setup', '3-way run & 80% quota alerts'],
      href: `/${lang}/docs`,
      cta: isZh ? '从第 1 篇开始' : 'Start Beginner Path',
      tone: 'emerald',
    },
    {
      id: 'daily',
      badge: isZh ? '第 4–6 篇 · 日常高频' : 'Docs 4–6 · Daily Workflow',
      title: isZh
        ? 'Worktree 隔离、分屏与 Diff 审阅'
        : 'Worktrees, Splits & Diff Review',
      description: isZh
        ? '用 scripts.setup 与端口偏移彻底解决 .env 丢失、依赖重装、端口冲突和共享 DB 污染；借助 Cmd-P / Cmd-J 驾驭 10+ 并发分支。'
        : 'Eliminate missing .env files, duplicate installs, :3000 port clashes, and shared DB corruption; navigate 10+ worktrees at keyboard speed.',
      topics: isZh
        ? ['Worktree 4 大真实深坑', 'Cmd-P / Cmd-J 与 Omnibox', 'AI Diff 逐行批注审阅']
        : ['4 real worktree pitfalls & fixes', 'Cmd-P / Cmd-J & Omnibox', 'Inline AI Diff annotations'],
      href: `/${lang}/docs/core/worktrees-and-pitfalls`,
      cta: isZh ? '进入日常核心篇' : 'Open Daily Workflow',
      tone: 'sky',
    },
    {
      id: 'advanced',
      badge: isZh ? '第 7–10 篇 · 高级与实战' : 'Docs 7–10 · Advanced & Playbooks',
      title: isZh
        ? 'Design Mode、Orca CLI 与一写一审'
        : 'Design Mode, CLI & Dual-Agent Loops',
      description: isZh
        ? '内置浏览器点选元素直接把 DOM + CSS 喂给 Agent，用 orca CLI 驱动自动化机器人，配合「一写一审」剧本与快捷键速查表落地生产。'
        : 'Grab DOM + CSS visually in Design Mode, automate workflows with orca CLI & bots, and apply the writer/reviewer playbook daily.',
      topics: isZh
        ? ['Annotate / Grab / Draw', 'orca CLI JSON 与自动化', '一写一审流 & 命令速查']
        : ['Annotate / Grab / Draw', 'orca CLI JSON & automations', 'Writer/reviewer & cheat sheet'],
      href: `/${lang}/docs/advanced/design-cli-and-bots`,
      cta: isZh ? '探索高阶与实战' : 'Explore Advanced & Playbooks',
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
      dimension: isZh ? '并行隔离度' : 'Parallel Isolation',
      orca: isZh
        ? '每个任务独立 Git Worktree + 专属终端/浏览器/Diff'
        : 'Native Git worktree + scoped terminal, browser & diff',
      cursor: isZh
        ? '默认共享工作目录，多路并行易互相覆盖文件'
        : 'Shared checkout by default; parallel edits collide',
      conductor: isZh
        ? '支持 worktree，但缺乏内置浏览器与统一脚本迁移正转向 Orca'
        : 'Worktree-based; users migrating cleanly to Orca',
      tmux: isZh
        ? '需手动维护 worktree、端口、.env 与分支清理'
        : 'Manual worktree creation, ports, .env & cleanup',
    },
    {
      dimension: isZh ? '计费与模型' : 'Models & Pricing',
      orca: isZh
        ? 'MIT 开源免费 · 自带订阅（Claude / Codex / Gemini / GLM）'
        : 'MIT Free · BYO Subscription (Claude / Codex / Gemini / GLM)',
      cursor: isZh
        ? '订阅制 + 平台打包额度，模型路由受客户端约束'
        : 'Paid subscription + bundled credits',
      conductor: isZh
        ? 'Cloud 2026-11-20 关停，桌面端仅维护至 2027 年初'
        : 'Cloud ends Nov 20, 2026 · Desktop EOL early 2027',
      tmux: isZh
        ? '免费 · 自带各家 CLI 订阅'
        : 'Free · BYO CLI subscriptions',
    },
    {
      dimension: isZh ? '审阅与 UI 闭环' : 'Visual & Diff Loop',
      orca: isZh
        ? '内置 Design Mode（A/G/D）+ 内联 AI Diff 批注'
        : 'Built-in Design Mode (A/G/D) + AI Diff Annotate',
      cursor: isZh
        ? '编辑器内联 Composer Diff，无内置浏览器取样'
        : 'In-editor diff composer; no built-in browser grabber',
      conductor: isZh
        ? '基础 Diff 视图，无 Design Mode DOM/CSS 抓取'
        : 'Basic diff view without Design Mode DOM capture',
      tmux: isZh
        ? 'git diff 文本输出 + 人工复制报错粘贴给 Agent'
        : 'Raw git diff + manual copy-paste to terminal',
    },
    {
      dimension: isZh ? '迁移与扩展性' : 'Migration & CLI',
      orca: isZh
        ? '直接就地打开 ~/conductor/workspaces 与 conductor.json'
        : 'Opens ~/conductor/workspaces & conductor.json in place',
      cursor: isZh
        ? 'VS Code 分支插件生态，依赖 GUI 操作'
        : 'VS Code fork ecosystem; GUI-bound',
      conductor: isZh
        ? 'setup/archive 脚本可无缝映射至 Orca 配置'
        : 'Direct setup/archive migration path into Orca',
      tmux: isZh
        ? '零锁定，但脚本与状态恢复需自己拼装'
        : 'Zero lock-in, high scripting maintenance',
    },
  ];
}

export function getPitfallCards(lang: LandingLocale): PitfallCardItem[] {
  const isZh = lang === 'zh';
  return [
    {
      id: 'worktree-4-pitfalls',
      tag: isZh ? '必踩 4 坑' : '4 Real Pitfalls',
      title: isZh
        ? 'Worktree 4 大深坑：.env、依赖、端口冲突与共享数据库'
        : '4 Worktree Pitfalls: .env, Deps, Ports & Shared DB',
      description: isZh
        ? 'git worktree 只隔离被追踪代码：未提交的 .env.local 与 node_modules 不会自动复制，3 个开发服务器同时抢 :3000 端口会直接报错，并发跑迁移还会污染同一份本地数据库。'
        : 'git worktree isolates tracked files only: gitignored .env.local and node_modules vanish, 3 dev servers clash on :3000, and concurrent migrations corrupt a single local DB.',
      fixSummary: isZh
        ? '解法：scripts.setup 自动链接 .env 与 pnpm store + 独立 PORT 偏移 + 按分支隔离 SQLite/Schema。'
        : 'Fix: scripts.setup for .env & pnpm store + per-worktree PORT offsets + isolated SQLite/schemas.',
      tone: 'rose',
      links: [
        {
          label: isZh ? '查看 4 大深坑完整解法' : 'Read Worktree Isolation Guide',
          href: `/${lang}/docs/core/worktrees-and-pitfalls`,
        },
      ],
    },
    {
      id: 'quota-burn',
      tag: isZh ? '3× 额度消耗' : '3× Quota Burn',
      title: isZh
        ? '并行成本预警：3 路并发 = 3× 额度消耗与限流控本'
        : 'Parallel Cost Reality: 3 Agents = 3× Quota Burn',
      description: isZh
        ? '同时开启 3 个 Worktree 跑 Claude Code 或 Codex，意味着 5 小时窗口与周额度以 3 倍速消耗。盲目全开“自动执行”很容易在 PR 收尾前撞上限流。'
        : 'Running 3 worktrees simultaneously multiplies token and rate-limit burn across 5-hour and weekly windows — easily throttling mid-PR if unchecked.',
      fixSummary: isZh
        ? '解法：盯住状态栏 80% 预警芯片 + Codex 账号热切换 + 闲置 Agent 休眠（Hibernation）。'
        : 'Fix: Watch the 80% status-bar warning chip, hot-swap Codex accounts, and hibernate idle agents.',
      tone: 'amber',
      links: [
        {
          label: isZh ? '查看并发控本实战' : 'Read Quota & Parallel Run Guide',
          href: `/${lang}/docs/getting-started/first-parallel-run`,
        },
      ],
    },
    {
      id: 'china-proxy-models',
      tag: isZh ? '网络与国产模型' : 'Proxy & Models',
      title: isZh
        ? '国内代理与国产模型接入（GLM-5.2 / Kimi / MiniMax）'
        : 'Terminal Proxy & Domestic Models (GLM-5.2 / Kimi / MiniMax)',
      description: isZh
        ? 'CLI Agent 不读浏览器系统代理，常在终端握手卡死；同时不少团队希望将高性价比的 GLM-5.2、Kimi Code 或 MiniMax 接入现有 Claude Code / OpenCode 工作流。'
        : 'CLI agents ignore browser proxy settings and stall unless terminal env vars match; teams also route cost-effective GLM-5.2, Kimi, or MiniMax plans.',
      fixSummary: isZh
        ? '解法：对齐 HTTP_PROXY / NO_PROXY + 在 ~/.claude/settings.json 配置 GLM-5.2 并用 /status 验证。'
        : 'Fix: Export HTTP_PROXY/NO_PROXY + verified GLM-5.2 env config in ~/.claude/settings.json + /status check.',
      tone: 'sky',
      links: [
        {
          label: isZh ? '查看安装、代理与模型配置' : 'Read Install, Proxy & Models',
          href: `/${lang}/docs/getting-started/install-and-agents`,
        },
      ],
    },
    {
      id: 'writer-reviewer-privacy',
      tag: isZh ? '协作流与隐私' : 'Playbook & Privacy',
      title: isZh
        ? '一写一审实战流与遥测隐私关闭'
        : 'Writer/Reviewer Playbook & Telemetry Opt-Out',
      description: isZh
        ? '让同一个 Agent 既写代码又自审容易陷入盲区；同时部分企业或隐私敏感开发环境需要彻底关闭遥测上报。'
        : 'Having one agent review its own code misses subtle bugs; meanwhile privacy-sensitive teams need deterministic telemetry opt-out switches.',
      fixSummary: isZh
        ? '解法：Coder + Reviewer 双 Worktree 交叉批注（AI Diff Annotate）+ ORCA_TELEMETRY_DISABLED=1 / DO_NOT_TRACK=1。'
        : 'Fix: Cross-agent Writer + Reviewer loop via AI Diff Annotate + ORCA_TELEMETRY_DISABLED=1 / DO_NOT_TRACK=1.',
      tone: 'emerald',
      links: [
        {
          label: isZh ? '一写一审剧本' : 'Writer/Reviewer Playbook',
          href: `/${lang}/docs/recipes/real-world-playbooks`,
        },
        {
          label: isZh ? '隐私开关与速查' : 'Privacy & Cheat Sheet',
          href: `/${lang}/docs/reference/cheatsheet-and-faq`,
        },
      ],
    },
  ];
}
