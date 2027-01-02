'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  Cpu,
  FolderGit2,
  Globe,
  Laptop,
  Server,
  Sparkles,
  Terminal,
} from 'lucide-react';

export interface SetupWizardProps {
  lang?: 'zh' | 'en';
}

type OsOption = 'macos' | 'windows' | 'linux';
type StackOption = 'global' | 'proxy' | 'domestic';
type ProjectShape = 'single' | 'multirepo' | 'remote';

interface GuideCard {
  slug: string;
  zhTitle: string;
  enTitle: string;
  zhDesc: string;
  enDesc: string;
}

const GUIDE_LIBRARY: Record<string, GuideCard> = {
  install: {
    slug: '/docs/getting-started/install-and-agents',
    zhTitle: '安装、代理与模型接入详解',
    enTitle: 'Install, Proxy & Agent Setup',
    zhDesc: '完整对比 Homebrew/WSL 2.0、Yolo 权限与国产模型验证步骤。',
    enDesc: 'Deep walkthrough of OS installs, Yolo permissions, proxies, and agents.',
  },
  firstRun: {
    slug: '/docs/getting-started/first-parallel-run',
    zhTitle: '5 分钟跑通首个并行任务',
    enTitle: 'First Parallel Session & Cost Control',
    zhDesc: '学习 3 路并发、海洋生物自动命名、80% 预警与额度混跑。',
    enDesc: 'Launch 3 worktrees, compare diffs, and keep 3x burn under control.',
  },
  worktrees: {
    slug: '/docs/core/worktrees-and-pitfalls',
    zhTitle: 'Worktree 隔离与 4 大高频深坑',
    enTitle: 'Worktrees Deep Dive & Pitfalls',
    zhDesc: '一次解决依赖缺失、.env 丢失、端口冲突与共享本地数据库。',
    enDesc: 'Solve deps, ignored .env files, port collisions, and shared DB state.',
  },
  orcaYaml: {
    slug: '/docs/core/orca-yaml-and-multirepo',
    zhTitle: 'orca.yaml、密钥注入与多仓联动',
    enTitle: 'orca.yaml, Secrets & Multi-Repo',
    zhDesc: '用 Native Secrets 零落盘注入和 Multi-Repo Task Folder 管全栈。',
    enDesc: 'Zero-plaintext secret injection and coordinated multi-repo task folders.',
  },
  remoteMobile: {
    slug: '/docs/advanced/remote-and-mobile',
    zhTitle: 'WSL 2.0、远程开发与手机协同',
    enTitle: 'WSL 2.0, Remote & Mobile',
    zhDesc: 'WSL 2.0 主机、SSH / orca serve 无头服务与移动端审批。',
    enDesc: 'WSL 2.0 hosts, SSH / orca serve headless mode, and mobile companion.',
  },
  playbooks: {
    slug: '/docs/recipes/real-world-playbooks',
    zhTitle: '四大实战剧本（Playbooks）',
    enTitle: 'Real-World Agent Playbooks',
    zhDesc: '三路竞速、一写一审、Multi-Repo 全栈与远程挂机标准流程。',
    enDesc: 'Battle-tested SOPs for bug races, dual-agent review, and remote flows.',
  },
  whatsNew: {
    slug: '/docs/reference/whats-new',
    zhTitle: '人话版更新雷达 (v1.4.286–329)',
    enTitle: "What's New Radar (v1.4.286–329)",
    zhDesc: '速览账号表盘/自动切号（Claude 限额重置按钮已在 v1.4.326 移除）、浏览器一键搬家、WSL 迁移、自定义 ACP / CLI Agent、全机 Resource Manager、审批行内 Diff、无头 Linux 空闲自更新与全新手机端外观。',
    enDesc: 'Plain-language guide to usage gauges/auto-switch (Claude limit reset button removed in v1.4.326), browser import, WSL move, custom ACP / CLI agents, all-machine Resource Manager, inline edit diffs, self-updating Linux servers & redesigned mobile app.',
  },
  pluginsBrowser: {
    slug: '/docs/advanced/plugins-and-browser',
    zhTitle: '插件生态（1000+）与浏览器迁移',
    enTitle: 'Plugin Ecosystem (1000+) & Browser Import',
    zhDesc: 'Chrome 扩展/1,000 条历史/Cookie 搬家，以及 23 个精选插件检索。',
    enDesc: 'Import extensions, 1,000 history entries & cookies, plus curated PluginFinder.',
  },
};

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    if (typeof document !== 'undefined') {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    }
  } catch {
    return false;
  }
  return false;
}

export function SetupWizard({ lang }: SetupWizardProps) {
  const i18n = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (i18n?.locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [os, setOs] = useState<OsOption>('macos');
  const [stack, setStack] = useState<StackOption>('proxy');
  const [shape, setShape] = useState<ProjectShape>('single');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (text: string, id: string) => {
    const ok = await copyToClipboard(text);
    if (!ok) return;
    setCopiedId(id);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedId(null), 1600);
  };

  const step1 = useMemo(() => {
    if (os === 'macos') {
      return {
        title: isZh ? 'Step 1 · macOS 安装与 CLI 就绪' : 'Step 1 · macOS Install & CLI',
        note: isZh
          ? '注意：务必带 --cask stablyai/orca/orca，避免装成同名的 Plotly orca。安装后在 Settings → General → Orca CLI 开启命令行工具。'
          : 'Always include --cask stablyai/orca/orca (plain "orca" in Homebrew is Plotly). Enable CLI in Settings → General → Orca CLI.',
        code: [
          '# 1. Install Orca desktop app (macOS Apple Silicon / Intel)',
          'brew install --cask stablyai/orca/orca',
          '',
          '# 2. Optional: install Antigravity CLI (agy, separate from gemini CLI)',
          'curl -fsSL https://antigravity.google/cli/install.sh | bash',
          '',
          '# 3. Verify Orca CLI after enabling in Settings → General → Orca CLI',
          'orca status --json',
        ].join('\n'),
      };
    }

    if (os === 'windows') {
      return {
        title: isZh
          ? 'Step 1 · Windows + WSL 2.0 安装与一键迁入宿主'
          : 'Step 1 · Windows + WSL 2.0 Host Setup & Move',
        note: isZh
          ? 'v1.4.299 起，侧栏项目菜单新增 Move to <distro> host… 可把现有 \\\\wsl.localhost 项目一键迁入 WSL Host 并自动修复 worktree 链接；首次初始化 WSL 宿主会在后台下载约 ~55 MB 固定版本 Node 归档。'
          : 'In v1.4.299, use Move to <distro> host… in the sidebar project menu to move \\\\wsl.localhost projects onto your WSL host with automatic worktree link repair (first WSL setup downloads a pinned ~55 MB Node archive in the background).',
        code: [
          '# 1. Install Orca Windows x64 or ARM64 build from https://orca.dev',
          '#    Confirm Settings → Remote Orca servers → WSL distros as hosts is ON',
          '#    Existing \\\\wsl.localhost projects: sidebar menu → Move to <distro> host…',
          '',
          '# 2. Optional: Antigravity CLI (agy) in Windows PowerShell',
          'irm https://antigravity.google/cli/install.ps1 | iex',
          '',
          '# 3. Inside your WSL 2.0 distro (bash/zsh), optional agy CLI & repo path:',
          'curl -fsSL https://antigravity.google/cli/install.sh | bash',
          'cd ~/code/your-repo && git status',
        ].join('\n'),
      };
    }

    return {
      title: isZh ? 'Step 1 · Linux 安装与 CLI 就绪' : 'Step 1 · Linux Install & CLI',
      note: isZh
        ? '从 orca.dev 或 GitHub Releases 下载 AppImage / .deb / .rpm，并在 Settings → General → Orca CLI 开启命令行。'
        : 'Download AppImage, .deb, or .rpm from orca.dev / GitHub Releases, then enable CLI in Settings → General → Orca CLI.',
      code: [
        '# Option A: Ubuntu / Debian (.deb)',
        'sudo apt install ./orca_*.deb',
        '',
        '# Option B: Universal AppImage',
        'chmod +x Orca-*.AppImage && ./Orca-*.AppImage',
        '',
        '# Optional: install Antigravity CLI (agy)',
        'curl -fsSL https://antigravity.google/cli/install.sh | bash',
      ].join('\n'),
    };
  }, [isZh, os]);

  const step2 = useMemo(() => {
    const shapeComment = (() => {
      if (shape === 'single') {
        return isZh
          ? [
              '# 项目形态：单仓库（推荐在仓库根目录放置 orca.yaml）',
              '# 在 Orca 中点击 Add Repository，确认 base ref 指向 origin/main',
            ]
          : [
              '# Project shape: Single Repo (add orca.yaml at repo root)',
              '# Click Add Repository in Orca and verify base ref points to origin/main',
            ];
      }
      if (shape === 'multirepo') {
        return isZh
          ? [
              '# 项目形态：Multi-Repo Task Folder（v1.4.292 原生支持）',
              '# 在非 Git 父目录（如 acme-platform/）下放置 api/、web/、AGENTS.md',
              '# 用 Orca 打开父目录即可对多仓同步创建同名分支与 PR Rollup (2/3 PRs)',
            ]
          : [
              '# Project shape: Multi-Repo Task Folder (v1.4.292)',
              '# Open plain parent folder (e.g. acme-platform/ containing api/, web/, AGENTS.md)',
              '# Orca creates aligned worktrees + symlinks root files + unified PR Rollup',
            ];
      }
      return isZh
        ? [
            '# 项目形态：远程 SSH / orca serve + 手机协同',
            '# 在远端工作站启动无头服务（Windows WSL 2.0 亦可直接作为主机）：',
            'orca serve',
            '# 移动端安装 Orca Mobile（Android 包名 dev.orca.app）扫码完成端到端配对',
          ]
        : [
            '# Project shape: Remote SSH / orca serve + Mobile Companion',
            '# Start headless server on your workstation (or use WSL 2.0 host on Windows):',
            'orca serve',
            '# Pair with Orca Mobile (iOS / Android dev.orca.app) via E2E QR code',
          ];
    })();

    if (stack === 'global') {
      return {
        title: isZh
          ? 'Step 2 · 海外直连模型栈 + 项目形态配置'
          : 'Step 2 · Global Direct Agents + Project Config',
        note: isZh
          ? 'Orca 首次启动会自动导入 ~/.claude、~/.codex 与 Ghostty 配置，无需额外中转；如需按仓库零落盘注入密钥，请前往 Project Settings → Secrets & environment。'
          : 'Orca auto-imports ~/.claude, ~/.codex, and Ghostty settings on first launch. Use Project Settings → Secrets & environment for zero-plaintext env injection.',
        code: [
          '# Verify your subscribed agent CLIs are authenticated locally',
          'claude --version && codex --version',
          '# Optional: check Gemini / Antigravity / Copilot CLI',
          'gemini --version || agy --version',
          '',
          ...shapeComment,
        ].join('\n'),
      };
    }

    if (stack === 'proxy') {
      const proxyLines =
        os === 'windows'
          ? [
              '# ⚠️ 请务必把 7890 替换为你本机代理软件（Clash/Mihomo/v2rayN）实际端口！',
              '# PowerShell（如使用 WSL 2.0，请同步写入 WSL ~/.bashrc / ~/.zshrc）：',
              '$env:HTTP_PROXY="http://127.0.0.1:7890"',
              '$env:HTTPS_PROXY="http://127.0.0.1:7890"',
              '$env:NO_PROXY="localhost,127.0.0.1,::1,.local"',
              '',
              '# Git 代理（如需加速 GitHub clone/fetch，同样核对端口）',
              'git config --global http.proxy http://127.0.0.1:7890',
              'git config --global https.proxy http://127.0.0.1:7890',
            ]
          : [
              '# ⚠️ 请务必将 7890 替换为你本机代理客户端（Clash/Surge/Mihomo）的实际监听端口',
              'export HTTP_PROXY="http://127.0.0.1:7890"',
              'export HTTPS_PROXY="http://127.0.0.1:7890"',
              '# 关键：排除回环地址，防止本地 Dev Server 与内置 Chromium 预览 502',
              'export NO_PROXY="localhost,127.0.0.1,::1,.local"',
              '',
              '# 写入 ~/.zshrc 或 ~/.bashrc 后重启 Orca；如需为 Git 单独代理：',
              'git config --global http.proxy http://127.0.0.1:7890',
              'git config --global https.proxy http://127.0.0.1:7890',
            ];

      return {
        title: isZh
          ? 'Step 2 · 国内终端/Git 代理（含 NO_PROXY）+ 项目形态'
          : 'Step 2 · HTTP Proxy (with NO_PROXY) + Project Config',
        note: isZh
          ? '重要提醒：7890 仅为占位端口，请先在代理客户端确认真实 HTTP 端口；务必保留 NO_PROXY=localhost,127.0.0.1，否则本地预览与 orca 守护进程会受干扰。'
          : 'Replace 7890 with your actual local proxy port. Always keep NO_PROXY=localhost,127.0.0.1 so local dev servers and Orca IPC never route through the proxy.',
        code: [...proxyLines, '', ...shapeComment].join('\n'),
      };
    }

    const claudePath =
      os === 'windows'
        ? '%USERPROFILE%\\.claude\\settings.json'
        : '~/.claude/settings.json';

    return {
      title: isZh
        ? 'Step 2 · 国产模型栈（GLM-5.2 / DeepSeek / MiniMax M4 / Kimi / Qoder）'
        : 'Step 2 · Domestic Models (GLM-5.2 / DeepSeek / MiniMax M4 / Kimi / Qoder)',
      note: isZh
        ? '各厂商网关端点、Coding Plan 密钥前缀与模型 ID 更新较快，部署前请务必对照供应商最新官方文档核实 Endpoint 与 Key 类型。'
        : 'Provider base URLs, coding-plan keys, and model IDs change frequently — always verify the exact endpoint & key format in each provider’s latest official docs.',
      code: [
        `# 1. Z.ai CodePlan (GLM-5.2) via ${claudePath}`,
        '{',
        '  "env": {',
        '    "ANTHROPIC_BASE_URL": "https://api.z.ai/api/anthropic",',
        '    "ANTHROPIC_AUTH_TOKEN": "<your-zai-codeplan-key>",',
        '    "API_TIMEOUT_MS": "3000000"',
        '  }',
        '}',
        '# 启动 claude 后在对话中输入 /status 确认 Base URL 与 Auth 生效',
        '',
        '# 2. 其他已内置追踪/启动支持的国产生态（请按各自官方最新文档配好 Key/CLI）：',
        '# - DeepSeek Harness：原生对话支持 + 状态栏实时展示 DeepSeek API 预付余额',
        '# - MiniMax M4 (MiniMax Code) / Kimi Code：Agent 选择器直选 + 额度追踪',
        '# - Qoder CLI CN (v1.4.292)：支持切换国内版 Qoder CLI',
        '',
        ...shapeComment,
      ].join('\n'),
    };
  }, [isZh, os, shape, stack]);

  const recommendedGuides = useMemo(() => {
    const keys: string[] = ['install'];

    if (shape === 'multirepo') {
      keys.push('orcaYaml');
    } else if (shape === 'remote' || os === 'windows') {
      keys.push('remoteMobile');
    } else {
      keys.push('worktrees');
    }

    if (stack === 'domestic' || stack === 'proxy') {
      if (!keys.includes('firstRun')) keys.push('firstRun');
    } else if (shape === 'multirepo') {
      if (!keys.includes('playbooks')) keys.push('playbooks');
    } else {
      if (!keys.includes('orcaYaml')) keys.push('orcaYaml');
    }

    while (keys.length < 3) {
      const fallback = ['firstRun', 'orcaYaml', 'whatsNew'].find(
        (k) => !keys.includes(k),
      );
      if (!fallback) break;
      keys.push(fallback);
    }

    return keys.slice(0, 3).map((key) => GUIDE_LIBRARY[key]);
  }, [os, shape, stack]);

  const combinedSnippet = `${step1.code}\n\n# ---\n\n${step2.code}`;

  return (
    <div className="not-prose my-6 w-full max-w-full overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-sm dark:bg-[#111217]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/60 px-4 py-3 dark:bg-[#09090B]/90">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/12 text-sky-600 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/12 dark:text-[#38BDF8]">
            <Compass className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh
                  ? '30 秒个性化环境与模型向导'
                  : '30-Second Personalized Setup Wizard'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-700 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/10 dark:text-[#38BDF8]">
                <Sparkles className="size-3" />
                v1.4.299
              </span>
            </div>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '选择系统、网络/模型栈与项目形态，立即生成专属起手式命令'
                : 'Pick your OS, network/model stack, and project shape for instant snippets'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleCopy(combinedSnippet, 'all')}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#38BDF8] dark:text-[#09090B]"
        >
          {copiedId === 'all' ? (
            <>
              <Check className="size-3.5" />
              <span>{isZh ? '已复制全部!' : 'Copied All!'}</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>{isZh ? '复制完整方案' : 'Copy Full Setup'}</span>
            </>
          )}
        </button>
      </div>

      {/* 3 Selector Rows */}
      <div className="space-y-4 border-b border-fd-border p-4 sm:p-5">
        {/* Row 1: OS */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <Laptop className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
            <span>{isZh ? '1. 操作系统' : '1. Operating System'}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(
              [
                { id: 'macos', label: 'macOS' },
                { id: 'windows', label: 'Windows (WSL 2.0)' },
                { id: 'linux', label: 'Linux' },
              ] as const
            ).map((opt) => {
              const active = os === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setOs(opt.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-sky-600 bg-sky-500/12 text-fd-foreground dark:border-[#38BDF8] dark:bg-[#38BDF8]/12'
                      : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-sky-500/40 hover:text-fd-foreground dark:bg-[#09090B]/60'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2: Network & Model Stack */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <Globe className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
            <span>
              {isZh ? '2. 网络环境与模型栈' : '2. Network & Model Stack'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(
              [
                {
                  id: 'global',
                  zh: '海外直连 (Claude / Codex / Gemini)',
                  en: 'Global Direct (Claude/Codex/Gemini)',
                },
                {
                  id: 'proxy',
                  zh: '国内 + 代理 (Clash / HTTP Proxy)',
                  en: 'China + Proxy (Clash/HTTP Proxy)',
                },
                {
                  id: 'domestic',
                  zh: '国产模型 (DeepSeek / GLM-5.2 / MiniMax M4 / Kimi / Qoder)',
                  en: 'Domestic Models (DeepSeek / GLM-5.2 / MiniMax M4 / Kimi / Qoder)',
                },
              ] as const
            ).map((opt) => {
              const active = stack === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStack(opt.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold leading-snug transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-500/10 text-fd-foreground dark:border-[#34D399] dark:bg-[#34D399]/10'
                      : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-emerald-500/40 hover:text-fd-foreground dark:bg-[#09090B]/60'
                  }`}
                >
                  {isZh ? opt.zh : opt.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Project Shape */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <FolderGit2 className="size-3.5 text-amber-600 dark:text-[#FCD34D]" />
            <span>{isZh ? '3. 项目形态' : '3. Project Shape'}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(
              [
                {
                  id: 'single',
                  zh: '单仓库 (Single Repo)',
                  en: 'Single Repo',
                },
                {
                  id: 'multirepo',
                  zh: 'Multi-Repo 多仓任务目录',
                  en: 'Multi-Repo Task Folder',
                },
                {
                  id: 'remote',
                  zh: '远程 SSH / orca serve + 手机端',
                  en: 'Remote SSH / orca serve + Mobile',
                },
              ] as const
            ).map((opt) => {
              const active = shape === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setShape(opt.id)}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-amber-600 bg-amber-500/10 text-fd-foreground dark:border-[#FCD34D] dark:bg-[#FCD34D]/10'
                      : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-amber-500/40 hover:text-fd-foreground dark:bg-[#09090B]/60'
                  }`}
                >
                  {isZh ? opt.zh : opt.en}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dynamic Output Panel */}
      <div className="space-y-4 bg-fd-muted/20 p-4 sm:p-5 dark:bg-[#09090B]">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Step 1 Block */}
          <div className="flex min-w-0 flex-col rounded-xl border border-fd-border bg-fd-card p-3.5 dark:bg-[#111217]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                <Terminal className="size-3.5 shrink-0 text-sky-600 dark:text-[#38BDF8]" />
                <span className="truncate">{step1.title}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(step1.code, 'step1')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-fd-border px-2 py-0.5 text-[11px] font-medium text-fd-foreground hover:border-sky-500/50"
              >
                {copiedId === 'step1' ? (
                  <>
                    <Check className="size-3 text-emerald-600 dark:text-[#34D399]" />
                    <span className="text-emerald-700 dark:text-[#34D399]">
                      {isZh ? '已复制!' : 'Copied!'}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3 text-sky-600 dark:text-[#38BDF8]" />
                    <span>{isZh ? '复制' : 'Copy'}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mb-2.5 text-[11px] leading-relaxed text-fd-muted-foreground">
              {step1.note}
            </p>
            <pre className="mt-auto max-w-full overflow-x-auto rounded-lg border border-fd-border bg-zinc-950 p-3 font-mono text-[11.5px] leading-relaxed text-zinc-100 dark:border-[#38BDF8]/18 dark:bg-[#06070A]">
              <code>{step1.code}</code>
            </pre>
          </div>

          {/* Step 2 Block */}
          <div className="flex min-w-0 flex-col rounded-xl border border-fd-border bg-fd-card p-3.5 dark:bg-[#111217]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                {shape === 'remote' ? (
                  <Server className="size-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
                ) : (
                  <Cpu className="size-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
                )}
                <span className="truncate">{step2.title}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(step2.code, 'step2')}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-fd-border px-2 py-0.5 text-[11px] font-medium text-fd-foreground hover:border-sky-500/50"
              >
                {copiedId === 'step2' ? (
                  <>
                    <Check className="size-3 text-emerald-600 dark:text-[#34D399]" />
                    <span className="text-emerald-700 dark:text-[#34D399]">
                      {isZh ? '已复制!' : 'Copied!'}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3 text-sky-600 dark:text-[#38BDF8]" />
                    <span>{isZh ? '复制' : 'Copy'}</span>
                  </>
                )}
              </button>
            </div>
            <p className="mb-2.5 text-[11px] leading-relaxed text-fd-muted-foreground">
              {step2.note}
            </p>
            <pre className="mt-auto max-w-full overflow-x-auto rounded-lg border border-fd-border bg-zinc-950 p-3 font-mono text-[11.5px] leading-relaxed text-zinc-100 dark:border-[#34D399]/18 dark:bg-[#06070A]">
              <code>{step2.code}</code>
            </pre>
          </div>
        </div>

        {/* Cross-OS Built-in Browser Import (v1.4.297) Migration Tip */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-500/8 p-3.5 sm:flex-row sm:items-center dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-fd-foreground">
              <Globe className="size-3.5 shrink-0 text-sky-600 dark:text-[#38BDF8]" />
              <span>
                {isZh
                  ? '全平台搬家加速：内置浏览器四类数据导入（v1.4.300）'
                  : 'Cross-OS Migration Tip: Four-Category Browser Import (v1.4.300)'}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-fd-muted-foreground">
              {isZh
                ? '在 Settings → Browser → Import from your browser 可一次导入 Saved passwords、Cookie、最多 1,000 条多浏览器历史与 Chromium 扩展（Google 会话 Cookie 会导入，但设备绑定的完整性 Cookie 会被跳过，通常需补登一次；若卡住可用 Clear Google cookies…）。'
                : 'Use Settings → Browser → Import from your browser to import Saved passwords, cookies, up to 1,000 history entries, and Chromium extensions in one pass (Google session cookies import, but device-bound integrity cookies are skipped, so expect one extra sign-in; use Clear Google cookies… if stuck).'}
            </p>
          </div>
          <Link
            href={`/${resolvedLang}/docs/advanced/plugins-and-browser`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-500/35 bg-fd-card px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:border-sky-500/60 dark:border-[#38BDF8]/40 dark:bg-[#111217] dark:text-[#7DD3FC]"
          >
            <span>
              {isZh ? '浏览器迁移与 1000+ 插件' : 'Browser Import & 1000+ Plugins'}
            </span>
            <ArrowRight className="size-3.5 shrink-0" />
          </Link>
        </div>

        {/* 3 Recommended Guide Cards */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <BookOpen className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
            <span>
              {isZh
                ? '为你匹配的最佳下一步教程（点击直达）'
                : 'Recommended Next Guides for This Setup'}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {recommendedGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/${resolvedLang}${guide.slug}`}
                className="group flex min-w-0 flex-col justify-between rounded-xl border border-fd-border bg-fd-card p-3 transition-all hover:border-sky-500/50 hover:shadow-xs dark:bg-[#111217] dark:hover:border-[#38BDF8]/45"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-fd-foreground group-hover:text-sky-600 dark:group-hover:text-[#38BDF8]">
                      {isZh ? guide.zhTitle : guide.enTitle}
                    </span>
                    <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600 dark:group-hover:text-[#38BDF8]" />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-fd-muted-foreground">
                    {isZh ? guide.zhDesc : guide.enDesc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
