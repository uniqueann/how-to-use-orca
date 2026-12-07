'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderSync,
  KeyRound,
  Layers,
  ShieldCheck,
  Terminal,
  Wrench,
} from 'lucide-react';

export interface OrcaYamlGeneratorProps {
  lang?: 'zh' | 'en';
}

type PresetId =
  | 'pnpm-node'
  | 'npm-node'
  | 'uv-python'
  | 'cargo-rust'
  | 'go'
  | 'multi-repo';

type StartupPolicy = 'wait-for-setup' | 'start-immediately';
type SecretsStrategy = 'native' | 'worktreeinclude';
type OutputTab = 'orca-yaml' | 'worktreeinclude' | 'secrets-setup';

type SharedDir = '.cache' | '.turbo' | '.next/cache' | '.venv';
type IncludeFile = '.env.local' | '.env.development' | '.npmrc';
type DefaultTabKey = 'agent' | 'dev' | 'git' | 'test';

interface PresetConfig {
  id: PresetId;
  label: { zh: string; en: string };
  badge: string;
  setupCommand: string;
  archiveCommand: string;
  devCommand: string;
  testCommand: string;
  defaultSharedDirs: SharedDir[];
}

const SHARED_DIRS: SharedDir[] = ['.cache', '.turbo', '.next/cache', '.venv'];
const INCLUDE_FILES: IncludeFile[] = ['.env.local', '.env.development', '.npmrc'];

const PRESETS: Record<PresetId, PresetConfig> = {
  'pnpm-node': {
    id: 'pnpm-node',
    label: { zh: 'pnpm Node/TS', en: 'pnpm Node/TS' },
    badge: 'Node / TS',
    setupCommand: 'pnpm install --prefer-offline --frozen-lockfile',
    archiveCommand: 'rm -rf .next/cache node_modules/.cache',
    devCommand: 'PORT=3001 pnpm dev',
    testCommand: 'pnpm test -- --watch',
    defaultSharedDirs: ['.turbo', '.next/cache'],
  },
  'npm-node': {
    id: 'npm-node',
    label: { zh: 'npm Node/TS', en: 'npm Node/TS' },
    badge: 'Node / TS',
    setupCommand: 'npm ci --prefer-offline',
    archiveCommand: 'rm -rf .next/cache .cache',
    devCommand: 'PORT=3001 npm run dev',
    testCommand: 'npm test -- --watch',
    defaultSharedDirs: ['.cache', '.next/cache'],
  },
  'uv-python': {
    id: 'uv-python',
    label: { zh: 'uv Python', en: 'uv Python' },
    badge: 'Python',
    setupCommand: 'uv sync --frozen',
    archiveCommand: 'rm -rf .pytest_cache __pycache__',
    devCommand: 'PORT=8001 uv run uvicorn app.main:app --reload --port 8001',
    testCommand: 'uv run pytest -q',
    defaultSharedDirs: ['.venv', '.cache'],
  },
  'cargo-rust': {
    id: 'cargo-rust',
    label: { zh: 'Cargo Rust', en: 'Cargo Rust' },
    badge: 'Rust',
    setupCommand: 'cargo fetch',
    archiveCommand: 'cargo clean --doc || true',
    devCommand: 'PORT=3001 cargo run',
    testCommand: 'cargo test',
    defaultSharedDirs: ['.cache'],
  },
  go: {
    id: 'go',
    label: { zh: 'Go', en: 'Go' },
    badge: 'Go',
    setupCommand: 'go mod download',
    archiveCommand: 'go clean -testcache',
    devCommand: 'PORT=8081 go run ./cmd/server',
    testCommand: 'go test ./... -v',
    defaultSharedDirs: ['.cache'],
  },
  'multi-repo': {
    id: 'multi-repo',
    label: { zh: 'Multi-Repo 全栈', en: 'Multi-Repo Fullstack' },
    badge: 'v1.4.292',
    setupCommand:
      'pnpm --dir web install --prefer-offline && uv --directory api sync --frozen',
    archiveCommand: 'docker compose down --remove-orphans || true',
    devCommand: 'PORT=3001 pnpm --dir web dev',
    testCommand: 'pnpm --dir web test -- --watch',
    defaultSharedDirs: ['.cache', '.turbo', '.next/cache', '.venv'],
  },
};

function quoteYaml(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function getUtf8Bytes(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return text.length;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    }
  } catch {
    return false;
  }
  return false;
}

function triggerFileDownload(filename: string, content: string) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function OrcaYamlGenerator({ lang }: OrcaYamlGeneratorProps) {
  const i18n = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (i18n?.locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [presetId, setPresetId] = useState<PresetId>('pnpm-node');
  const [startupPolicy, setStartupPolicy] =
    useState<StartupPolicy>('wait-for-setup');
  const [sharedDirs, setSharedDirs] = useState<SharedDir[]>(
    PRESETS['pnpm-node'].defaultSharedDirs,
  );
  const [secretsStrategy, setSecretsStrategy] =
    useState<SecretsStrategy>('native');
  const [includeFiles, setIncludeFiles] = useState<IncludeFile[]>([
    '.env.local',
    '.env.development',
  ]);
  const [enabledTabs, setEnabledTabs] = useState<Record<DefaultTabKey, boolean>>({
    agent: true,
    dev: true,
    git: true,
    test: false,
  });
  const [includeArchive, setIncludeArchive] = useState<boolean>(false);
  const [activeOutputTab, setActiveOutputTab] =
    useState<OutputTab>('orca-yaml');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const preset = PRESETS[presetId];

  const handleSelectPreset = (nextId: PresetId) => {
    setPresetId(nextId);
    setSharedDirs(PRESETS[nextId].defaultSharedDirs);
  };

  const toggleSharedDir = (dir: SharedDir) => {
    setSharedDirs((prev) =>
      prev.includes(dir) ? prev.filter((item) => item !== dir) : [...prev, dir],
    );
  };

  const toggleIncludeFile = (file: IncludeFile) => {
    setIncludeFiles((prev) =>
      prev.includes(file)
        ? prev.filter((item) => item !== file)
        : [...prev, file],
    );
  };

  const toggleDefaultTab = (key: DefaultTabKey) => {
    setEnabledTabs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const generatedYaml = useMemo(() => {
    const lines: string[] = [];

    lines.push('scripts:');
    lines.push(`  setup: ${quoteYaml(preset.setupCommand)}`);
    if (includeArchive) {
      lines.push(`  archive: ${quoteYaml(preset.archiveCommand)}`);
    }

    lines.push(`setupAgentStartupPolicy: ${startupPolicy}`);

    const tabEntries: Array<{
      title: string;
      command?: string;
      color?: string;
      note?: string;
    }> = [];

    if (enabledTabs.agent) {
      tabEntries.push({
        title: 'Agent',
        note: isZh
          ? '# 刻意省略 command：由桌面端 composer 直接在此标签启动 Agent'
          : '# command intentionally omitted so desktop composer starts agent here',
      });
    }
    if (enabledTabs.dev) {
      tabEntries.push({
        title: 'Dev Server',
        command: preset.devCommand,
        color: '#38BDF8',
      });
    }
    if (enabledTabs.git) {
      tabEntries.push({
        title: 'Git Status',
        command: 'git status --short',
      });
    }
    if (enabledTabs.test) {
      tabEntries.push({
        title: 'Test Watch',
        command: preset.testCommand,
        color: '#34D399',
      });
    }

    if (tabEntries.length > 0) {
      lines.push('defaultTabs:');
      for (const tab of tabEntries) {
        lines.push(`  - title: ${quoteYaml(tab.title)}`);
        if (tab.note) {
          lines.push(`    ${tab.note}`);
        }
        if (tab.command) {
          lines.push(`    command: ${quoteYaml(tab.command)}`);
        }
        if (tab.color) {
          lines.push(`    color: ${quoteYaml(tab.color)}`);
        }
      }
    }

    if (sharedDirs.length > 0) {
      lines.push('worktree:');
      lines.push('  sharedDirectories:');
      for (const dir of sharedDirs) {
        lines.push(`    - ${quoteYaml(dir)}`);
      }
    }

    return `${lines.join('\n')}\n`;
  }, [
    enabledTabs,
    includeArchive,
    isZh,
    preset.archiveCommand,
    preset.devCommand,
    preset.setupCommand,
    preset.testCommand,
    sharedDirs,
    startupPolicy,
  ]);

  const generatedWorktreeInclude = useMemo(() => {
    if (secretsStrategy === 'native') {
      const header = isZh
        ? [
            '# 当前使用「Native Secrets 零落盘注入」模式',
            '# 密钥将在运行期直接注入子进程环境，无需通过 .worktreeinclude 复制 .env 文件。',
            '# 如仍需复制非敏感本地配置（例如 .npmrc），可取消下方注释或切回本地复制模式：',
            '# .npmrc',
          ]
        : [
            '# Active strategy: Native Secrets (zero plaintext .env on disk)',
            '# Secrets inject directly into child processes at runtime via Project Settings.',
            '# Uncomment non-secret local files below only if needed:',
            '# .npmrc',
          ];
      return `${header.join('\n')}\n`;
    }

    if (includeFiles.length === 0) {
      return isZh
        ? '# 请至少勾选一个需要随 Worktree 自动复制的本地被忽略文件\n'
        : '# Select at least one gitignored local file to copy into new worktrees\n';
    }

    const header = isZh
      ? '# 新建 Worktree 时由 Orca 自动从主目录复制以下 gitignored 文件：'
      : '# Copied automatically from main checkout on worktree creation:';
    return `${header}\n${includeFiles.join('\n')}\n`;
  }, [includeFiles, isZh, secretsStrategy]);

  const yamlBytes = getUtf8Bytes(generatedYaml);

  const activeCopyContent =
    activeOutputTab === 'worktreeinclude'
      ? generatedWorktreeInclude
      : generatedYaml;

  const activeDownloadFilename =
    activeOutputTab === 'worktreeinclude' ? '.worktreeinclude' : 'orca.yaml';

  const handleCopy = async (content: string, key: string) => {
    const ok = await copyTextToClipboard(content);
    if (!ok) return;
    setCopiedKey(key);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1600);
  };

  const tabOptions: Array<{
    key: DefaultTabKey;
    title: string;
    detail: string;
    color?: string;
  }> = [
    {
      key: 'agent',
      title: 'Agent',
      detail: isZh
        ? '省略 command（由 Composer 启动 Agent）'
        : 'Omit command (desktop composer startup)',
    },
    {
      key: 'dev',
      title: 'Dev Server',
      detail: `${preset.devCommand} · #38BDF8`,
      color: '#38BDF8',
    },
    {
      key: 'git',
      title: 'Git Status',
      detail: 'git status --short',
    },
    {
      key: 'test',
      title: 'Test Watch',
      detail: `${preset.testCommand} · #34D399`,
      color: '#34D399',
    },
  ];

  return (
    <div className="not-prose my-6 w-full max-w-full overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-sm dark:bg-[#111217]">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/60 px-4 py-3 dark:bg-[#09090B]/90">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/12 text-sky-600 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/12 dark:text-[#38BDF8]">
            <Wrench className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh
                  ? 'orca.yaml 与 Secrets 配置生成器'
                  : 'orca.yaml & Secrets Config Builder'}
              </span>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:border-[#34D399]/35 dark:bg-[#34D399]/10 dark:text-[#34D399]">
                Strict Schema
              </span>
            </div>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '仅输出官方受支持字段，一键复制或下载到仓库根目录'
                : 'Emits strictly validated orca.yaml keys — copy or download directly'}
            </p>
          </div>
        </div>

        <span className="rounded-md border border-fd-border bg-fd-card px-2 py-1 font-mono text-[11px] text-fd-muted-foreground dark:bg-[#111217]">
          {yamlBytes} B / 256 KiB
        </span>
      </div>

      {/* Main split body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="min-w-0 space-y-5 border-b border-fd-border p-4 sm:p-5 lg:col-span-6 lg:border-r lg:border-b-0">
          {/* 1. Presets */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-fd-foreground uppercase">
              <Layers className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
              <span>{isZh ? '1. 技术栈预设' : '1. Stack Preset'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.values(PRESETS) as PresetConfig[]).map((item) => {
                const active = item.id === presetId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPreset(item.id)}
                    className={`flex min-w-0 cursor-pointer flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-500/10 text-fd-foreground dark:border-[#38BDF8] dark:bg-[#38BDF8]/12'
                        : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-sky-500/40 hover:text-fd-foreground dark:bg-[#09090B]/60'
                    }`}
                  >
                    <span className="truncate text-xs font-semibold">
                      {isZh ? item.label.zh : item.label.en}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] opacity-75">
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. setupAgentStartupPolicy */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-fd-foreground">
                2. <code className="font-mono">setupAgentStartupPolicy</code>
              </span>
              <span className="text-[11px] text-fd-muted-foreground">
                {isZh ? '建好 Worktree 后何时启动 Agent' : 'When agent starts'}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(
                [
                  {
                    value: 'wait-for-setup',
                    zh: 'wait-for-setup（先装依赖再启动，稳妥）',
                    en: 'wait-for-setup (wait for deps first)',
                  },
                  {
                    value: 'start-immediately',
                    zh: 'start-immediately（并行读代码，最快）',
                    en: 'start-immediately (fastest start)',
                  },
                ] as const
              ).map((opt) => {
                const active = startupPolicy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStartupPolicy(opt.value)}
                    className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-500/10 font-medium text-fd-foreground dark:border-[#38BDF8] dark:bg-[#38BDF8]/12'
                        : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-sky-500/40 dark:bg-[#09090B]/60'
                    }`}
                  >
                    {isZh ? opt.zh : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. worktree.sharedDirectories */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
              <FolderSync className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
              <span>
                3. <code className="font-mono">worktree.sharedDirectories</code>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SHARED_DIRS.map((dir) => {
                const checked = sharedDirs.includes(dir);
                return (
                  <button
                    key={dir}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleSharedDir(dir)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                      checked
                        ? 'border-emerald-600/50 bg-emerald-500/12 text-emerald-800 dark:border-[#34D399]/45 dark:bg-[#34D399]/12 dark:text-[#34D399]'
                        : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:text-fd-foreground dark:bg-[#09090B]/60'
                    }`}
                  >
                    <span
                      className={`flex size-3.5 items-center justify-center rounded border ${
                        checked
                          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-[#34D399] dark:bg-[#34D399] dark:text-zinc-950'
                          : 'border-fd-border'
                      }`}
                    >
                      {checked ? <Check className="size-2.5 stroke-[3]" /> : null}
                    </span>
                    <span>{dir}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Secrets Strategy */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
              <KeyRound className="size-3.5 text-amber-600 dark:text-[#FCD34D]" />
              <span>
                4. {isZh ? '环境变量与密钥策略' : 'Secrets & Env Strategy'}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setSecretsStrategy('native')}
                className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                  secretsStrategy === 'native'
                    ? 'border-emerald-600 bg-emerald-500/10 dark:border-[#34D399] dark:bg-[#34D399]/10'
                    : 'border-fd-border bg-fd-background/60 hover:border-emerald-500/40 dark:bg-[#09090B]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-fd-foreground">
                    {isZh ? 'Native Secrets（推荐）' : 'Native Secrets (Recommended)'}
                  </span>
                  <ShieldCheck className="size-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
                </div>
                <p className="mt-1 text-[11px] leading-snug text-fd-muted-foreground">
                  {isZh
                    ? 'Project Settings → Secrets & environment · 零 .env 明文落盘（Keychain / 1Password / AWS）'
                    : 'Project Settings → Secrets & environment · zero plaintext .env on disk'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSecretsStrategy('worktreeinclude')}
                className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                  secretsStrategy === 'worktreeinclude'
                    ? 'border-sky-600 bg-sky-500/10 dark:border-[#38BDF8] dark:bg-[#38BDF8]/10'
                    : 'border-fd-border bg-fd-background/60 hover:border-sky-500/40 dark:bg-[#09090B]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-fd-foreground">
                    {isZh ? '.worktreeinclude 本地复制' : '.worktreeinclude Local Copy'}
                  </span>
                  <FileCode2 className="size-3.5 shrink-0 text-sky-600 dark:text-[#38BDF8]" />
                </div>
                <p className="mt-1 text-[11px] leading-snug text-fd-muted-foreground">
                  {isZh
                    ? '从主仓库自动复制被 Git 忽略的 .env.local / .npmrc 到新 Worktree'
                    : 'Auto-copy gitignored .env.local / .npmrc on worktree creation'}
                </p>
              </button>
            </div>

            {secretsStrategy === 'worktreeinclude' ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-sky-500/25 bg-sky-500/5 p-2.5 dark:border-[#38BDF8]/25 dark:bg-[#38BDF8]/5">
                <span className="text-[11px] font-medium text-fd-muted-foreground">
                  {isZh ? '复制清单：' : 'Files to copy:'}
                </span>
                {INCLUDE_FILES.map((file) => {
                  const active = includeFiles.includes(file);
                  return (
                    <button
                      key={file}
                      type="button"
                      role="checkbox"
                      aria-checked={active}
                      onClick={() => toggleIncludeFile(file)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 font-mono text-[11px] transition-colors ${
                        active
                          ? 'border-sky-600/40 bg-sky-500/15 text-sky-700 dark:border-[#38BDF8]/40 dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                          : 'border-fd-border bg-fd-card text-fd-muted-foreground'
                      }`}
                    >
                      {active ? <Check className="size-3" /> : null}
                      <span>{file}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* 5. defaultTabs + scripts.archive */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                <Terminal className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
                <span>
                  5. <code className="font-mono">defaultTabs</code> &{' '}
                  <code className="font-mono">scripts.archive</code>
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={includeArchive}
                onClick={() => setIncludeArchive((prev) => !prev)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  includeArchive
                    ? 'border-amber-600/40 bg-amber-500/12 text-amber-800 dark:border-[#FCD34D]/40 dark:bg-[#FCD34D]/12 dark:text-[#FCD34D]'
                    : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground dark:bg-[#09090B]/60'
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    includeArchive
                      ? 'bg-amber-500 dark:bg-[#FCD34D]'
                      : 'bg-fd-muted-foreground/40'
                  }`}
                />
                <span>
                  {isZh ? '启用 scripts.archive' : 'Include scripts.archive'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {tabOptions.map((tab) => {
                const active = enabledTabs[tab.key];
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    onClick={() => toggleDefaultTab(tab.key)}
                    className={`flex min-w-0 cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                      active
                        ? 'border-sky-600/45 bg-sky-500/8 text-fd-foreground dark:border-[#38BDF8]/40 dark:bg-[#38BDF8]/10'
                        : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground dark:bg-[#09090B]/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded border ${
                        active
                          ? 'border-sky-600 bg-sky-600 text-white dark:border-[#38BDF8] dark:bg-[#38BDF8] dark:text-zinc-950'
                          : 'border-fd-border'
                      }`}
                    >
                      {active ? <Check className="size-2.5 stroke-[3]" /> : null}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <span>{tab.title}</span>
                        {tab.color ? (
                          <span
                            className="inline-block size-2 rounded-full"
                            style={{ backgroundColor: tab.color }}
                          />
                        ) : null}
                      </div>
                      <p className="truncate font-mono text-[10px] text-fd-muted-foreground">
                        {tab.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Output Panel */}
        <div className="flex min-w-0 flex-col bg-fd-muted/25 dark:bg-[#09090B] lg:col-span-6">
          {/* Output Tabs & Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'orca-yaml', label: 'orca.yaml' },
                  { id: 'worktreeinclude', label: '.worktreeinclude' },
                  {
                    id: 'secrets-setup',
                    label: isZh ? 'Secrets Setup' : 'Secrets Setup',
                  },
                ] as const
              ).map((tab) => {
                const active = activeOutputTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveOutputTab(tab.id)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                      active
                        ? 'bg-sky-600 text-white dark:bg-[#38BDF8] dark:text-[#09090B]'
                        : 'text-fd-muted-foreground hover:bg-fd-muted hover:text-fd-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeOutputTab !== 'secrets-setup' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(activeCopyContent, activeOutputTab)
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-fd-border bg-fd-card px-2.5 py-1 text-xs font-medium text-fd-foreground transition-colors hover:border-sky-500/50 dark:bg-[#111217]"
                >
                  {copiedKey === activeOutputTab ? (
                    <>
                      <Check className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
                      <span className="text-emerald-700 dark:text-[#34D399]">
                        {isZh ? '已复制!' : 'Copied!'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
                      <span>{isZh ? '复制' : 'Copy'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      activeDownloadFilename,
                      activeCopyContent,
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#38BDF8] dark:text-[#09090B]"
                >
                  <Download className="size-3.5" />
                  <span>
                    {isZh
                      ? `下载 ${activeDownloadFilename}`
                      : `Download ${activeDownloadFilename}`}
                  </span>
                </button>
              </div>
            ) : null}
          </div>

          {/* Code / Secrets Content */}
          <div className="flex-1 p-4">
            {activeOutputTab === 'orca-yaml' ? (
              <pre className="max-w-full overflow-x-auto rounded-xl border border-fd-border bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-100 dark:border-[#38BDF8]/20 dark:bg-[#06070A]">
                <code>{generatedYaml}</code>
              </pre>
            ) : null}

            {activeOutputTab === 'worktreeinclude' ? (
              <div className="space-y-3">
                <pre className="max-w-full overflow-x-auto rounded-xl border border-fd-border bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-100 dark:border-[#38BDF8]/20 dark:bg-[#06070A]">
                  <code>{generatedWorktreeInclude}</code>
                </pre>
                <p className="text-xs leading-relaxed text-fd-muted-foreground">
                  {isZh
                    ? '提示：把 .worktreeinclude 放到仓库根目录后，Orca 会在每次创建 Worktree 时自动复制列表中的被忽略文件，无需再在 scripts.setup 里手写 cp 命令。'
                    : 'Tip: Place .worktreeinclude at your repo root so Orca copies ignored files automatically on worktree creation without manual cp lines in scripts.setup.'}
                </p>
              </div>
            ) : null}

            {activeOutputTab === 'secrets-setup' ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3.5 dark:border-[#34D399]/30 dark:bg-[#34D399]/8">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-[#34D399]">
                    <ShieldCheck className="size-4 shrink-0" />
                    <span>
                      {isZh
                        ? 'UI 配置路径：Project Settings → Secrets & environment'
                        : 'UI Path: Project Settings → Secrets & environment'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
                    {isZh
                      ? '可直接粘贴整段 .env 内容，或按主机绑定 OS Keychain、1Password（op://）与 AWS Secrets Manager。密钥仅在进程启动时注入内存环境（3.5 秒超时保护 + Check 按钮一键体检），磁盘上零 .env 明文残留。'
                      : 'Paste an .env block inline or bind per-host secrets from OS Keychain, 1Password (op://), or AWS Secrets Manager. Values inject into child processes at spawn (3.5s timeout + Check diagnostic) with zero plaintext .env files on disk.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-fd-foreground">
                    {isZh
                      ? 'CLI 预检命令（先确认外部密钥源已登录）：'
                      : 'Pre-flight CLI checks before clicking Check in Orca:'}
                  </div>

                  {[
                    {
                      id: 'aws-sts',
                      label: 'AWS Secrets Manager',
                      cmd: 'aws sts get-caller-identity',
                    },
                    {
                      id: 'op-whoami',
                      label: '1Password CLI (op://)',
                      cmd: 'op whoami',
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-card px-3 py-2 dark:bg-[#111217]"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-fd-muted-foreground">
                          {item.label}
                        </div>
                        <code className="block truncate font-mono text-xs text-fd-foreground">
                          {item.cmd}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.cmd, item.id)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-fd-border px-2 py-1 text-[11px] font-medium text-fd-foreground hover:border-sky-500/50"
                      >
                        {copiedKey === item.id ? (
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
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Strict Schema Hint Bar */}
          <div className="border-t border-fd-border bg-amber-500/8 px-4 py-2.5 dark:bg-[#FCD34D]/6">
            <div className="flex items-start gap-2 text-[11px] leading-relaxed text-amber-900 dark:text-[#FCD34D]">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              <span>
                {isZh ? (
                  <>
                    <strong>严格 Schema 规则：</strong>单个{' '}
                    <code className="font-mono">orca.yaml</code> 上限{' '}
                    <strong>256 KiB</strong>，文件内任何位置出现
                    <strong>重复映射键（duplicate keys）</strong>
                    都会导致整份配置被拒绝；切勿写入{' '}
                    <code className="font-mono">setupRunPolicy</code> 或{' '}
                    <code className="font-mono">commandSourcePolicy</code>
                    （它们属于桌面端 Settings UI，而非{' '}
                    <code className="font-mono">orca.yaml</code> 键）。
                  </>
                ) : (
                  <>
                    <strong>Strict Schema Rules:</strong> Max{' '}
                    <strong>256 KiB</strong> per file;{' '}
                    <strong>duplicate mapping keys</strong> anywhere reject the
                    entire <code className="font-mono">orca.yaml</code>. Never
                    put <code className="font-mono">setupRunPolicy</code> or{' '}
                    <code className="font-mono">commandSourcePolicy</code> in YAML
                    (those are Settings UI options, not accepted keys).
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
