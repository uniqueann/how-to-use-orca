'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  Check,
  Command,
  Copy,
  FileDiff,
  GitBranch,
  Keyboard,
  Laptop,
  Monitor,
  MousePointer,
  Search,
  Shield,
  Terminal,
  X,
} from 'lucide-react';

export interface CheatSheetExplorerProps {
  lang?: 'zh' | 'en';
}

type Platform = 'mac' | 'win';
type CategoryId = 'all' | 'navigation' | 'worktrees' | 'review' | 'design' | 'cli';

interface ShortcutChord {
  mac: string[];
  win: string[];
  macZh?: string[];
  winZh?: string[];
}

interface ExplorerItem {
  id: string;
  category: Exclude<CategoryId, 'all'>;
  title: { zh: string; en: string };
  description: { zh: string; en: string };
  shortcut?: ShortcutChord;
  commands?: string[];
  badge?: { zh: string; en: string };
  keywords?: string[];
}

const CATEGORIES: {
  id: CategoryId;
  label: { zh: string; en: string };
}[] = [
  { id: 'all', label: { zh: '全部', en: 'All' } },
  { id: 'navigation', label: { zh: '导航与检索', en: 'Navigation' } },
  { id: 'worktrees', label: { zh: 'Worktree 与分屏', en: 'Worktrees & Splits' } },
  { id: 'review', label: { zh: '代码审查与 Diff', en: 'Review & Diff' } },
  { id: 'design', label: { zh: 'Design Mode', en: 'Design Mode' } },
  { id: 'cli', label: { zh: 'Orca CLI 与隐私', en: 'Orca CLI & Privacy' } },
];

const ITEMS: ExplorerItem[] = [
  // Navigation
  {
    id: 'nav-quick-open',
    category: 'navigation',
    title: {
      zh: 'Quick Open 快速打开文件',
      en: 'Quick Open (Scoped to Worktree)',
    },
    description: {
      zh: '仅在当前 Worktree 内按路径片段模糊搜索文件，第二轮自动包含 gitignored 文件（如 .env.local）。',
      en: 'Fuzzy path-segment search scoped to the current worktree; surfaces gitignored files in a second pass.',
    },
    shortcut: {
      mac: ['⌘', 'P'],
      win: ['Ctrl', 'P'],
    },
  },
  {
    id: 'nav-jump-palette',
    category: 'navigation',
    title: {
      zh: 'Jump Palette 全局跳转面板',
      en: 'Jump Palette',
    },
    description: {
      zh: '跨所有 Worktree、已打开标签页和最近访问文件快速切换上下文。',
      en: 'Jump instantaneously across worktrees, open tabs, and recent files.',
    },
    shortcut: {
      mac: ['⌘', 'J'],
      win: ['Ctrl', 'J'],
    },
  },
  {
    id: 'nav-omnibox',
    category: 'navigation',
    title: {
      zh: '新建标签页 Omnibox 全能框',
      en: 'New-Tab Omnibox',
    },
    description: {
      zh: '在一个输入框内同时检索已开标签、文件、URL 与 Agent，不会重复打开已有标签页。',
      en: 'Search open tabs, files, URLs, and agents in one bar without duplicating already-open tabs.',
    },
    shortcut: {
      mac: ['+', 'Omnibox'],
      win: ['+', 'Omnibox'],
    },
  },
  {
    id: 'nav-agents-feed-filter',
    category: 'navigation',
    title: {
      zh: '过滤 Agents 侧栏动态与多选批处理',
      en: 'Filter Agents Sidebar Feed & Batch Multi-Select',
    },
    description: {
      zh: '按关键词过滤 Agents 侧栏动态流；配合 Cmd/Ctrl + Click 多选多个会话并批量停止、置顶或归档（v1.4.290+）。',
      en: 'Filter the Agents sidebar feed by keyword; pair with Cmd/Ctrl + Click to multi-select sessions and batch act (v1.4.290+).',
    },
    shortcut: {
      mac: ['⌘', 'F'],
      win: ['Ctrl', 'F'],
    },
    badge: { zh: 'Cmd/Ctrl + Click 多选', en: 'Cmd/Ctrl + Click' },
    keywords: ['agents', 'sidebar', 'filter', 'multi-select', 'batch', 'cmd+f', 'ctrl+f'],
  },
  {
    id: 'nav-chat-mcp',
    category: 'navigation',
    title: {
      zh: '/mcp 新建对话前检查活跃 MCP 服务',
      en: '/mcp Inspect Active MCP Servers in New Chat',
    },
    description: {
      zh: '在新建 Chat 发送第一条消息前输入 /mcp，立即检查当前工作区已激活的 MCP Server 与可用工具数（v1.4.292）。',
      en: 'Inspect active MCP servers in a new chat before sending your first message (v1.4.292).',
    },
    commands: ['/mcp'],
    badge: { zh: 'v1.4.292 Chat', en: 'v1.4.292 Chat' },
    keywords: ['mcp', 'slash', 'chat', 'servers'],
  },
  {
    id: 'nav-file-explorer-search',
    category: 'navigation',
    title: {
      zh: '文件树搜索（Files 标签页）',
      en: 'File Explorer Search (Files Tab)',
    },
    description: {
      zh: '在右侧面板的 Files 标签页任意位置按 Cmd+F / Ctrl+F（或点击搜索图标 / 直接打字）即可按文件名实时过滤工作区文件（v1.4.298–299）。',
      en: 'Focus anywhere inside the right panel Files tab and press Cmd+F / Ctrl+F (or click the search icon / start typing) to filter workspace files (v1.4.298–299).',
    },
    shortcut: {
      mac: ['⌘', 'F'],
      win: ['Ctrl', 'F'],
    },
    badge: { zh: 'v1.4.298–299', en: 'v1.4.298–299' },
    keywords: ['files', 'file explorer', 'search', 'tree', 'cmd+f', 'ctrl+f', 'right panel', '文件树', '文件搜索'],
  },
  {
    id: 'nav-trackpad-swipe',
    category: 'navigation',
    title: {
      zh: 'macOS 触控板前进/后退',
      en: 'Trackpad Swipe Navigation',
    },
    description: {
      zh: '在 macOS 上用双指或三指左右轻扫触控板，即可在 Orca 视图与内置浏览器历史间前进和后退（v1.4.296）。',
      en: 'Two- or three-finger trackpad swipes navigate back and forward across Orca views and the built-in browser on macOS (v1.4.296).',
    },
    shortcut: {
      mac: ['2/3-Finger Swipe'],
      macZh: ['2/3 指左/右滑'],
      win: ['macOS Only'],
      winZh: ['仅 macOS'],
    },
    badge: { zh: 'v1.4.296', en: 'v1.4.296' },
    keywords: ['trackpad', 'swipe', 'back', 'forward', 'browser', 'gesture', '触控板', '手势'],
  },
  {
    id: 'nav-chat-at-bot',
    category: 'navigation',
    title: {
      zh: '新对话首句 @bot 自动投递结果',
      en: '@bot Delivery in a New Chat Prompt',
    },
    description: {
      zh: '在新对话第一条 prompt 中输入 @ 选择一个 Bot，让 Agent 在任务完成后直接把结果发送给该 Bot（v1.4.329）。',
      en: 'Type @ in the first prompt of a new chat, pick a bot, and ask the agent to send it the result when the task is done (v1.4.329).',
    },
    commands: ['@<bot-name>'],
    badge: { zh: 'v1.4.329 Chat', en: 'v1.4.329 Chat' },
    keywords: ['@', '@bot', 'bot', 'chat', 'deliver', '投递'],
  },

  // Worktrees & Splits
  {
    id: 'wt-create',
    category: 'worktrees',
    title: {
      zh: '新建隔离 Git Worktree',
      en: 'Create Parallel Worktree',
    },
    description: {
      zh: '点击仓库旁 + 号新建分支；留空名称将自动以海洋生物命名（如 narwhal-auth），并触发 scripts.setup。',
      en: 'Click + beside a repo to branch from base/start-from ref; leave blank for marine creature auto-naming.',
    },
    shortcut: {
      mac: ['Repo', '+'],
      win: ['Repo', '+'],
    },
  },
  {
    id: 'wt-splits',
    category: 'worktrees',
    title: {
      zh: '分屏终端与 Worktree 独立标签',
      en: 'Splits & Scoped Tabs',
    },
    description: {
      zh: '基于 Ghostty 的多面板分屏终端；编辑器和内置浏览器标签按 Worktree 严格隔离互不串台。',
      en: 'Ghostty-styled terminal splits; editor and Chromium tabs stay isolated per worktree.',
    },
    badge: { zh: '工作区操作', en: 'Pane Action' },
  },
  {
    id: 'wt-pin-restore',
    category: 'worktrees',
    title: {
      zh: '置顶常用 Worktree 与会话恢复',
      en: 'Pin Worktree & Session Restore',
    },
    description: {
      zh: '把主力分支置顶在左侧栏顶部，重启 Orca 后通过 Session Restore 自动还原面板与标签状态。',
      en: 'Pin priority worktrees at the top of the sidebar; Session Restore brings back panes and tabs on relaunch.',
    },
    badge: { zh: '侧栏操作', en: 'Sidebar Action' },
  },
  {
    id: 'wt-force-delete',
    category: 'worktrees',
    title: {
      zh: '强制清理 Worktree（保留未合并提交）',
      en: 'Force Delete & Preserved Branches',
    },
    description: {
      zh: '删除含未跟踪或脏文件的目录时，从删除箭头菜单选 Always force delete；本地未合并提交会保留在原分支。',
      en: 'Use the delete arrow menu (Always force delete) for dirty worktrees; unmerged local commits stay preserved on branch.',
    },
    badge: { zh: '安全清理', en: 'Safe Cleanup' },
  },
  {
    id: 'wt-picker-keys',
    category: 'worktrees',
    title: {
      zh: '新建 Worktree 选择器快捷键',
      en: 'New Worktree Picker Keys',
    },
    description: {
      zh: '在新建 Agent 选择器中，Enter 会直接选中首个搜索匹配并收起列表；Cmd+Enter（Windows/Linux 为 Ctrl+Enter）立即创建 Worktree 且保持 Terminal/Chat 偏好不被切换（v1.4.299）。',
      en: 'In the new-agent picker, Enter selects the top search match and closes the list; Cmd+Enter / Ctrl+Enter creates the worktree immediately without flipping Terminal to Chat (v1.4.299).',
    },
    shortcut: {
      mac: ['Enter', 'or', '⌘', 'Enter'],
      win: ['Enter', 'or', 'Ctrl', 'Enter'],
    },
    badge: { zh: 'v1.4.299', en: 'v1.4.299' },
    keywords: ['picker', 'agent picker', 'enter', 'cmd+enter', 'ctrl+enter', 'worktree', 'terminal', 'chat', '选择器'],
  },

  // Review & Diff
  {
    id: 'rev-annotate-line',
    category: 'review',
    title: {
      zh: 'Annotate AI Diff 单行批注',
      en: 'Annotate AI Diff Line Comment',
    },
    description: {
      zh: '在 Diff 视图悬停行号点击 + 或直接按 c，写下 Markdown 审查意见；行号锚点会随 Agent 编辑自动追踪。',
      en: 'Click gutter + or press c in Diff Viewer to add markdown feedback anchored across subsequent agent edits.',
    },
    shortcut: {
      mac: ['c', 'or', '+'],
      win: ['c', 'or', '+'],
    },
  },
  {
    id: 'rev-multiline-range',
    category: 'review',
    title: {
      zh: '多行选区批注与批量发送',
      en: 'Multi-line Range & Batch Send',
    },
    description: {
      zh: '拖拽行号或按住 Shift 点击选中连续多行，统一点击 Send to agent 一次性把所有行级反馈回传给 Agent。',
      en: 'Drag or Shift+click gutter lines for a multi-line comment, then click Send to agent to batch all feedback.',
    },
    shortcut: {
      mac: ['⇧', 'Click / Drag'],
      win: ['Shift', 'Click / Drag'],
    },
  },

  // Design Mode
  {
    id: 'dm-annotate',
    category: 'design',
    title: {
      zh: 'Design Mode · 标注页面元素',
      en: 'Design Mode · Annotate Element',
    },
    description: {
      zh: '在内置 Chromium 中开启标注模式，点击元素自动采集 Outer HTML、Computed CSS、截图与源码定位。',
      en: 'Click any element in built-in Chromium to capture outer HTML, computed CSS, cropped screenshot, and source map.',
    },
    shortcut: {
      mac: ['A'],
      win: ['A'],
    },
  },
  {
    id: 'dm-grab',
    category: 'design',
    title: {
      zh: 'Design Mode · 抓取 DOM/样式上下文',
      en: 'Design Mode · Grab Element',
    },
    description: {
      zh: '快速抓取页面元素的 DOM 结构与样式上下文并填入对话栏，适合精准局部修改。',
      en: 'Grab an element DOM & CSS snapshot straight into your agent prompt context.',
    },
    shortcut: {
      mac: ['G'],
      win: ['G'],
    },
  },
  {
    id: 'dm-draw',
    category: 'design',
    title: {
      zh: 'Design Mode · 截图手绘框选',
      en: 'Design Mode · Draw on Screenshot',
    },
    description: {
      zh: '直接在预览网页截图上画框或标注布局问题，附带截图发送给前端 Agent 修复。',
      en: 'Draw visual callouts directly on the preview screenshot before sending to your agent.',
    },
    shortcut: {
      mac: ['D'],
      win: ['D'],
    },
  },
  {
    id: 'dm-esc',
    category: 'design',
    title: {
      zh: '退出 Design Mode',
      en: 'Exit Design Mode',
    },
    description: {
      zh: '退出可视化拾取与手绘模式，恢复浏览器正常的点击和表单交互。',
      en: 'Exit Design Mode and return built-in Chromium to normal interactive browsing.',
    },
    shortcut: {
      mac: ['Esc'],
      win: ['Esc'],
    },
  },

  // Orca CLI & Privacy
  {
    id: 'cli-status',
    category: 'cli',
    title: {
      zh: '查看 Orca 全局状态（JSON）',
      en: 'Inspect Global Orca Status (JSON)',
    },
    description: {
      zh: '需先在 Settings → General → Orca CLI 启用；输出当前桌面实例、仓库与连接状态。',
      en: 'Requires enabling Settings → General → Orca CLI; outputs desktop daemon, repos, and runtime status as JSON.',
    },
    commands: ['orca status --json'],
  },
  {
    id: 'cli-wt-ps',
    category: 'cli',
    title: {
      zh: '列出运行中的 Worktree 与 Agent 状态',
      en: 'List Active Worktrees & Agent States',
    },
    description: {
      zh: '查看全部并发 Worktree 的分支名、路径与 Agent 运行状态，适合脚本或主控 Agent 调度。',
      en: 'Inspect all active worktrees, branches, and agent states programmatically.',
    },
    commands: ['orca worktree ps --json'],
  },
  {
    id: 'cli-wt-create',
    category: 'cli',
    title: {
      zh: '命令行创建指定仓库的 Worktree',
      en: 'Create Worktree Programmatically',
    },
    description: {
      zh: '通过 CLI 为指定 repoId 创建名为 fix-auth 的新 Worktree 并输出 JSON 元信息。',
      en: 'Create a new isolated worktree named fix-auth for a target repository via CLI.',
    },
    commands: ['orca worktree create --repo id:<repoId> --name fix-auth --json'],
  },
  {
    id: 'cli-skills',
    category: 'cli',
    title: {
      zh: '安装官方 orca-cli Agent 技能',
      en: 'Install Official orca-cli Agent Skill',
    },
    description: {
      zh: '让你的 Claude Code / Codex 等 Agent 学会自动调用 Orca CLI 编排子工作区。',
      en: 'Equip your agents with the official orca-cli skill to orchestrate sibling worktrees.',
    },
    commands: ['orca skills install --skill orca-cli'],
  },
  {
    id: 'cli-serve',
    category: 'cli',
    title: {
      zh: '启动无头 Remote Orca Server',
      en: 'Start Remote Orca Server',
    },
    description: {
      zh: '在远程 Linux / Mac 服务器运行无头 Orca 服务端，供桌面端或移动端远程接入。',
      en: 'Run headless Orca server on a remote workstation for desktop and mobile companion access.',
    },
    commands: ['orca serve'],
  },
  {
    id: 'cli-automations',
    category: 'cli',
    title: {
      zh: '查看已配置的 Bots 定时自动化任务',
      en: 'List Scheduled Bot Automations',
    },
    description: {
      zh: '列出当前已注册的后台定时任务与触发规则（对应 Bots 看板的 Automations 列）。',
      en: 'List active background automation schedules tied to your Orca Bots board.',
    },
    commands: ['orca automations list'],
  },
  {
    id: 'cli-plugin-watch',
    category: 'cli',
    title: {
      zh: '本地插件热重载开发监听',
      en: 'Watch & Hot-Reload Local Plugin',
    },
    description: {
      zh: '开发社区插件时实时编译并监听变更，快速在 Orca 内验证自定义面板或连接器。',
      en: 'Build and watch custom Orca plugins with live reload during local development.',
    },
    commands: ['orca plugin dev watch'],
  },
  {
    id: 'cli-brew',
    category: 'cli',
    title: {
      zh: 'macOS Homebrew Cask 一键安装',
      en: 'Install Orca on macOS via Homebrew',
    },
    description: {
      zh: '通过官方 Homebrew tap 安装桌面端 Orca（同时自动配好应用更新）。',
      en: 'Install Orca desktop app cleanly on macOS using the official Homebrew cask.',
    },
    commands: ['brew install --cask stablyai/orca/orca'],
  },
  {
    id: 'cli-agy-install',
    category: 'cli',
    title: {
      zh: '安装 Antigravity CLI（agy）',
      en: 'Install Antigravity CLI (agy)',
    },
    description: {
      zh: 'Antigravity CLI（agy）独立于 gemini CLI；macOS / Linux 运行 curl 脚本，Windows PowerShell 运行第二条 irm 命令。',
      en: 'Install Antigravity CLI (agy, distinct from gemini CLI) on macOS/Linux via curl, or Windows PowerShell via irm.',
    },
    commands: [
      'curl -fsSL https://antigravity.google/cli/install.sh | bash',
      'irm https://antigravity.google/cli/install.ps1 | iex',
    ],
    badge: { zh: 'v1.4.292 agy', en: 'v1.4.292 agy' },
    keywords: ['antigravity', 'agy', 'powershell', 'windows', 'install'],
  },
  {
    id: 'cli-aws-sts',
    category: 'cli',
    title: {
      zh: '校验 AWS Secrets Manager CLI 凭证',
      en: 'Verify AWS Secrets Manager CLI Before Injection',
    },
    description: {
      zh: '在 Orca 启用 AWS Secrets Manager 密钥注入前，先验证当前终端的 AWS IAM / SSO 登录身份。',
      en: 'Verify AWS Secrets Manager CLI caller identity before Orca secret injection.',
    },
    commands: ['aws sts get-caller-identity'],
    badge: { zh: 'v1.4.292 Secrets', en: 'v1.4.292 Secrets' },
    keywords: ['aws', 'secrets', 'sts', 'iam'],
  },
  {
    id: 'cli-op-whoami',
    category: 'cli',
    title: {
      zh: '校验 1Password CLI（op:// 密钥注入前置）',
      en: 'Verify 1Password CLI Before op:// Secret Injection',
    },
    description: {
      zh: '在 Project Settings → Secrets & environment 引用 op:// 密钥前，先确认本机 1Password CLI 已登录解锁。',
      en: 'Verify 1Password CLI session before Orca op:// secret injection.',
    },
    commands: ['op whoami'],
    badge: { zh: 'v1.4.292 Secrets', en: 'v1.4.292 Secrets' },
    keywords: ['1password', 'op://', 'secrets', 'whoami'],
  },
  {
    id: 'cli-telemetry-optout',
    category: 'cli',
    title: {
      zh: '环境变量彻底关闭可选遥测',
      en: 'Opt Out of Product Telemetry via Env',
    },
    description: {
      zh: '除 Settings → Privacy 开关外，也可设置任一环境变量禁用可选产品遥测（遥测本就不含文件内容或提示词）。',
      en: 'In addition to Settings → Privacy, export either env var to disable optional telemetry (already excludes files & prompts).',
    },
    commands: ['ORCA_TELEMETRY_DISABLED=1', 'DO_NOT_TRACK=1'],
  },
  {
    id: 'cli-linear-views',
    category: 'cli',
    title: {
      zh: 'Linear 自定义视图 CLI',
      en: 'Linear Custom Views CLI',
    },
    description: {
      zh: '在终端或 Agent 脚本里直接列出、查看 Linear 自定义视图及关联的 Issues 与 Projects（v1.4.295）。',
      en: 'List and inspect Linear custom views along with their matching issues and projects directly from scripts or agents (v1.4.295).',
    },
    commands: [
      'orca linear view list --model issue --json',
      'orca linear view show <id|url> --json',
      'orca linear view issues <view-id|url> --limit 50 --json',
      'orca linear view projects <view-id|url> --json',
    ],
    badge: { zh: 'v1.4.295 CLI', en: 'v1.4.295 CLI' },
    keywords: ['linear', 'view', 'linear view', 'issues', 'projects', 'cli'],
  },
  {
    id: 'cli-mcp-list',
    category: 'cli',
    title: {
      zh: '宿主 MCP 清单排查',
      en: 'Host MCP Inventory',
    },
    description: {
      zh: '按环境（本机 / WSL / 远程主机）导出 MCP Server 清单、传输协议、排除项与工作区级覆盖状态。',
      en: 'Inspect MCP servers, transport, exclusions, and workspace overrides per host environment.',
    },
    commands: ['orca mcp list --json --environment <name>'],
    badge: { zh: 'CLI 排查', en: 'CLI Diagnostics' },
    keywords: ['mcp', 'mcp list', 'environment', 'host', 'transport', 'overrides', '排查'],
  },
  {
    id: 'cli-bot-chat-commands',
    category: 'cli',
    title: {
      zh: '聊天 App 私聊 !new 与 !compact 指令',
      en: 'Bot Chat-App DM Commands: !new & !compact',
    },
    description: {
      zh: '在聊天 App 私聊（线程 / topic 之外）发送 !new 清空上下文但保留 Bot 记忆；发送 !compact 总结压缩长对话（Claude、Codex 及大多数 Agent 支持，Claude 还可用参数指定摘要重点，v1.4.329）。',
      en: 'In a direct message outside any thread or topic, send !new to start fresh while keeping bot memory, or !compact to summarize a long chat (supported by Claude, Codex, and most agents; Claude lets you steer the summary, v1.4.329).',
    },
    commands: ['!new', '!compact', '!compact keep the login part'],
    badge: { zh: 'v1.4.329 Bots', en: 'v1.4.329 Bots' },
    keywords: ['!new', '!compact', 'bot', 'dm', 'telegram', 'feishu', 'lark', 'slack', 'compact', 'memory', '记忆'],
  },
];

function CategoryIcon({ category }: { category: Exclude<CategoryId, 'all'> }) {
  if (category === 'navigation') return <Keyboard className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />;
  if (category === 'worktrees') return <GitBranch className="size-3.5 text-emerald-600 dark:text-[#34D399]" />;
  if (category === 'review') return <FileDiff className="size-3.5 text-amber-600 dark:text-[#FCD34D]" />;
  if (category === 'design') return <MousePointer className="size-3.5 text-sky-600 dark:text-[#7DD3FC]" />;
  return <Terminal className="size-3.5 text-fd-primary" />;
}

export function CheatSheetExplorer({ lang }: CheatSheetExplorerProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [platform, setPlatform] = useState<Platform>('mac');
  const [category, setCategory] = useState<CategoryId>('all');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const countsByCategory = useMemo(() => {
    const counts: Record<CategoryId, number> = {
      all: ITEMS.length,
      navigation: 0,
      worktrees: 0,
      review: 0,
      design: 0,
      cli: 0,
    };
    for (const item of ITEMS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title.zh,
        item.title.en,
        item.description.zh,
        item.description.en,
        ...(item.commands ?? []),
        ...(item.keywords ?? []),
        ...(item.shortcut
          ? [
              ...item.shortcut.mac,
              ...item.shortcut.win,
              ...(item.shortcut.macZh ?? []),
              ...(item.shortcut.winZh ?? []),
            ]
          : []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const handleCopyCommand = async (cmd: string, key: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cmd);
      } else if (typeof document !== 'undefined') {
        const el = document.createElement('textarea');
        el.value = cmd;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-lg shadow-slate-950/5 dark:shadow-black/40">
      {/* Top Search & Platform Bar */}
      <div className="space-y-3 border-b border-fd-border bg-fd-muted/45 p-3.5 dark:bg-[#0D0F14]">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input */}
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fd-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isZh
                  ? '搜索快捷键、工作流或 CLI 命令（如 Cmd+F、linear view、mcp list、agy）...'
                  : 'Search shortcuts, workflows, or CLI commands (e.g. Cmd+F, linear view, mcp list, agy)...'
              }
              className="w-full rounded-lg border border-fd-border bg-fd-card py-2 pr-8 pl-9 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isZh ? '清空搜索' : 'Clear search'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-fd-muted-foreground hover:text-fd-foreground"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          {/* Platform Toggle */}
          <div
            role="group"
            aria-label={isZh ? '快捷键平台切换' : 'Shortcut platform'}
            className="inline-flex shrink-0 items-center rounded-lg border border-fd-border bg-fd-card p-1"
          >
            <button
              type="button"
              onClick={() => setPlatform('mac')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                platform === 'mac'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <Command className="size-3.5" />
              macOS
            </button>
            <button
              type="button"
              onClick={() => setPlatform('win')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                platform === 'win'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <Monitor className="size-3.5" />
              Windows &amp; Linux
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-fd-primary bg-fd-primary/12 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]'
                    : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <span>{isZh ? cat.label.zh : cat.label.en}</span>
                <span className="rounded-full bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                  {countsByCategory[cat.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results List */}
      <div className="divide-y divide-fd-border">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
            <Laptop className="size-6 text-fd-muted-foreground" />
            <p className="text-sm font-medium text-fd-foreground">
              {isZh ? '没有匹配的快捷键或命令' : 'No matching shortcuts or commands'}
            </p>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '尝试清空搜索关键词或切换回“全部”分类'
                : 'Try clearing the search box or switching back to "All"'}
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const keys = item.shortcut
              ? platform === 'mac'
                ? isZh && item.shortcut.macZh
                  ? item.shortcut.macZh
                  : item.shortcut.mac
                : isZh && item.shortcut.winZh
                  ? item.shortcut.winZh
                  : item.shortcut.win
              : null;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-fd-muted/25 dark:hover:bg-[#16181F]/70"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <CategoryIcon category={item.category} />
                      <span className="text-sm font-semibold text-fd-foreground">
                        {isZh ? item.title.zh : item.title.en}
                      </span>
                      {item.id === 'cli-telemetry-optout' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:border-[#34D399]/30 dark:bg-[#34D399]/10 dark:text-[#34D399]">
                          <Shield className="size-2.5" />
                          {isZh ? '隐私控制' : 'Privacy'}
                        </span>
                      ) : null}
                      {keys && item.badge ? (
                        <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]">
                          {isZh ? item.badge.zh : item.badge.en}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs leading-relaxed text-fd-muted-foreground">
                      {isZh ? item.description.zh : item.description.en}
                    </p>
                  </div>

                  {/* Shortcut Keys or Action Badge */}
                  {keys ? (
                    <div className="flex shrink-0 flex-wrap items-center gap-1 sm:pt-0.5">
                      {keys.map((token, idx) =>
                        token === 'or' ? (
                          <span
                            key={`${item.id}-or-${idx}`}
                            className="px-1 text-[11px] text-fd-muted-foreground"
                          >
                            {isZh ? '或' : 'or'}
                          </span>
                        ) : (
                          <kbd
                            key={`${item.id}-${token}-${idx}`}
                            className="inline-flex min-w-6 items-center justify-center rounded-md border border-fd-border border-b-2 bg-fd-muted/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-fd-foreground shadow-2xs dark:bg-[#1A1D26]"
                          >
                            {token}
                          </kbd>
                        ),
                      )}
                    </div>
                  ) : item.badge ? (
                    <span className="inline-flex w-fit shrink-0 items-center rounded-md border border-fd-border bg-fd-muted/60 px-2 py-0.5 font-mono text-[11px] text-fd-muted-foreground">
                      {isZh ? item.badge.zh : item.badge.en}
                    </span>
                  ) : null}
                </div>

                {/* Copyable CLI / Env Commands */}
                {item.commands && item.commands.length > 0 ? (
                  <div className="flex flex-col gap-1.5">
                    {item.commands.map((cmd, idx) => {
                      const copyId = `${item.id}-${idx}`;
                      const isCopied = copiedKey === copyId;
                      return (
                        <div
                          key={copyId}
                          className="flex items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-muted/50 px-3 py-1.5 dark:bg-[#0B0C10]"
                        >
                          <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap text-fd-foreground">
                            <span className="mr-2 select-none text-fd-primary">
                              {cmd.startsWith('/') ? 'chat>' : '$'}
                            </span>
                            {cmd}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyCommand(cmd, copyId)}
                            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                              isCopied
                                ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-[#34D399]/40 dark:bg-[#34D399]/15 dark:text-[#34D399]'
                                : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:border-fd-primary/40 hover:text-fd-foreground'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="size-3" />
                                {isZh ? '已复制!' : 'Copied!'}
                              </>
                            ) : (
                              <>
                                <Copy className="size-3" />
                                {isZh ? '复制' : 'Copy'}
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
