'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  FileDiff,
  FolderGit2,
  GitBranch,
  KeyRound,
  MessageSquarePlus,
  Play,
  Plus,
  RefreshCw,
  Send,
  Server,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';

export interface WorkspaceSimulatorProps {
  lang?: 'zh' | 'en';
}

type WorktreeStatus = 'running' | 'needs_review' | 'ready';
type RightTab = 'terminal' | 'diff' | 'env';

interface TerminalLine {
  id: string;
  text: string;
  tone: 'prompt' | 'info' | 'tool' | 'success' | 'warn';
}

interface DiffLine {
  lineNo: number;
  type: 'context' | 'add' | 'del';
  code: string;
  defaultComment?: {
    zh: string;
    en: string;
  };
}

interface WorktreeData {
  id: string;
  branch: string;
  folderName: string;
  agent: 'Claude Code' | 'Codex' | 'Gemini CLI';
  port: number;
  status: WorktreeStatus;
  diffAdded: number;
  diffRemoved: number;
  isSpawned?: boolean;
  terminal: TerminalLine[];
  diffFile: string;
  diffLines: DiffLine[];
  env: {
    worktreePath: string;
    envFile: string;
    databaseUrl: string;
    setupHook: string;
  };
}

const INITIAL_WORKTREES: WorktreeData[] = [
  {
    id: 'oauth',
    branch: 'feat/oauth-pkce',
    folderName: 'feat-oauth-pkce',
    agent: 'Claude Code',
    port: 3001,
    status: 'running',
    diffAdded: 184,
    diffRemoved: 22,
    terminal: [
      {
        id: 't1',
        text: '$ claude "Implement PKCE code_verifier & callback exchange with tests"',
        tone: 'prompt',
      },
      {
        id: 't2',
        text: '● Read src/auth/session.ts, src/app/api/auth/callback/route.ts',
        tone: 'tool',
      },
      {
        id: 't3',
        text: '● Edit src/auth/pkce.ts (+118 -14) · added S256 challenge & timing-safe check',
        tone: 'info',
      },
      {
        id: 't4',
        text: '● Run PORT=3001 npm test -- auth/pkce.test.ts',
        tone: 'tool',
      },
      {
        id: 't5',
        text: '✓ 14/14 PKCE assertions passed · dev server live on http://localhost:3001',
        tone: 'success',
      },
      {
        id: 't6',
        text: '⟳ Generating edge-case test for expired state cookie...',
        tone: 'warn',
      },
    ],
    diffFile: 'src/auth/pkce.ts',
    diffLines: [
      {
        lineNo: 18,
        type: 'context',
        code: 'export async function verifyPkceChallenge(verifier: string, challenge: string) {',
      },
      {
        lineNo: 19,
        type: 'del',
        code: '  return sha256Base64Url(verifier) === challenge;',
      },
      {
        lineNo: 20,
        type: 'add',
        code: '  const expected = await sha256Base64Url(verifier);',
      },
      {
        lineNo: 21,
        type: 'add',
        code: '  return timingSafeEqual(Buffer.from(expected), Buffer.from(challenge));',
        defaultComment: {
          zh: '建议在长度不等时提前 return false，避免 timingSafeEqual 抛出 RangeError。',
          en: 'Guard mismatched byte lengths before timingSafeEqual so it does not throw RangeError.',
        },
      },
      {
        lineNo: 22,
        type: 'add',
        code: '}',
      },
      {
        lineNo: 23,
        type: 'context',
        code: '',
      },
      {
        lineNo: 24,
        type: 'add',
        code: 'export const PKCE_COOKIE_MAX_AGE_SEC = 300;',
      },
    ],
    env: {
      worktreePath: '.orca/worktrees/acme-web-app/feat-oauth-pkce',
      envFile: '.env.local (copied from main checkout)',
      databaseUrl: 'file:./.orca/db/feat-oauth-pkce.sqlite',
      setupHook: 'cp "$ORCA_ROOT/.env.local" .env.local && pnpm install --prefer-offline',
    },
  },
  {
    id: 'checkout',
    branch: 'fix/checkout-race',
    folderName: 'fix-checkout-race',
    agent: 'Codex',
    port: 3002,
    status: 'needs_review',
    diffAdded: 63,
    diffRemoved: 19,
    terminal: [
      {
        id: 'c1',
        text: '$ codex "Fix duplicate Stripe payment intent on double-click"',
        tone: 'prompt',
      },
      {
        id: 'c2',
        text: '• Inspecting src/checkout/lock.ts & idempotency key lifecycle',
        tone: 'tool',
      },
      {
        id: 'c3',
        text: '• Patched mutex key per cartId + added deterministic idempotencyKey header',
        tone: 'info',
      },
      {
        id: 'c4',
        text: '✓ Concurrent checkout race spec passed (50 parallel requests -> 1 charge)',
        tone: 'success',
      },
      {
        id: 'c5',
        text: '⚑ Ready for human review — open Diff Viewer to annotate before PR',
        tone: 'warn',
      },
    ],
    diffFile: 'src/checkout/lock.ts',
    diffLines: [
      {
        lineNo: 41,
        type: 'context',
        code: 'export async function createChargeAttempt(cartId: string, totalCents: number) {',
      },
      {
        lineNo: 42,
        type: 'del',
        code: '  return stripe.paymentIntents.create({ amount: totalCents, currency: "usd" });',
      },
      {
        lineNo: 43,
        type: 'add',
        code: '  const idempotencyKey = `cart_${cartId}_${totalCents}`;',
      },
      {
        lineNo: 44,
        type: 'add',
        code: '  return stripe.paymentIntents.create(',
        defaultComment: {
          zh: '如果用户在购物车改价后又恢复原价，idempotencyKey 需要带上 cartVersion 或 nonce。',
          en: 'Include cartVersion or nonce in idempotencyKey in case totalCents toggles back to an earlier value.',
        },
      },
      {
        lineNo: 45,
        type: 'add',
        code: '    { amount: totalCents, currency: "usd" },',
      },
      {
        lineNo: 46,
        type: 'add',
        code: '    { idempotencyKey },',
      },
      {
        lineNo: 47,
        type: 'add',
        code: '  );',
      },
      {
        lineNo: 48,
        type: 'context',
        code: '}',
      },
    ],
    env: {
      worktreePath: '.orca/worktrees/acme-web-app/fix-checkout-race',
      envFile: '.env.local (copied + STRIPE_WEBHOOK_PORT=3002)',
      databaseUrl: 'postgres://localhost:5432/acme?schema=wt_checkout_race',
      setupHook: 'PORT=3002 pnpm db:migrate:dev --schema=wt_checkout_race',
    },
  },
  {
    id: 'pricing',
    branch: 'ui/pricing-grid',
    folderName: 'ui-pricing-grid',
    agent: 'Gemini CLI',
    port: 3003,
    status: 'ready',
    diffAdded: 97,
    diffRemoved: 41,
    terminal: [
      {
        id: 'p1',
        text: '$ gemini "Responsive 3-column pricing grid + annual billing toggle"',
        tone: 'prompt',
      },
      {
        id: 'p2',
        text: '✦ Updated src/components/PricingGrid.tsx and dark/light contrast tokens',
        tone: 'tool',
      },
      {
        id: 'p3',
        text: '✦ Verified in Orca Chromium at http://localhost:3003/pricing (390px & 1440px)',
        tone: 'info',
      },
      {
        id: 'p4',
        text: '✓ Typecheck, ESLint, and Playwright visual snapshot passed (0 regressions)',
        tone: 'success',
      },
    ],
    diffFile: 'src/components/PricingGrid.tsx',
    diffLines: [
      {
        lineNo: 26,
        type: 'context',
        code: 'export function PricingGrid({ annual }: { annual: boolean }) {',
      },
      {
        lineNo: 27,
        type: 'del',
        code: '  return <div className="grid grid-cols-3 gap-3">',
      },
      {
        lineNo: 28,
        type: 'add',
        code: '  return (',
      },
      {
        lineNo: 29,
        type: 'add',
        code: '    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">',
        defaultComment: {
          zh: '桌面端与移动端断点清晰，建议补一条 aria-live 提示切换年付价格。',
          en: 'Responsive breakpoints look crisp — consider an aria-live region for annual toggle updates.',
        },
      },
      {
        lineNo: 30,
        type: 'add',
        code: '      {PLANS.map((plan) => <PlanCard key={plan.id} plan={plan} annual={annual} />)}',
      },
      {
        lineNo: 31,
        type: 'add',
        code: '    </div>',
      },
      {
        lineNo: 32,
        type: 'add',
        code: '  );',
      },
      {
        lineNo: 33,
        type: 'context',
        code: '}',
      },
    ],
    env: {
      worktreePath: '.orca/worktrees/acme-web-app/ui-pricing-grid',
      envFile: '.env.local (copied + NEXT_PUBLIC_APP_URL=http://localhost:3003)',
      databaseUrl: 'file:./.orca/db/ui-pricing-grid.sqlite',
      setupHook: 'cp "$ORCA_ROOT/.env.local" .env.local && PORT=3003 pnpm dev',
    },
  },
];

const SPAWNED_NARWHAL: WorktreeData = {
  id: 'narwhal',
  branch: 'narwhal-auth',
  folderName: 'narwhal-auth',
  agent: 'Claude Code',
  port: 3004,
  status: 'running',
  diffAdded: 18,
  diffRemoved: 0,
  isSpawned: true,
  terminal: [
    {
      id: 'n1',
      text: '$ orca worktree create --repo id:acme-web --name narwhal-auth --json',
      tone: 'prompt',
    },
    {
      id: 'n2',
      text: '● Created branch narwhal-auth from origin/main (auto-named marine worktree)',
      tone: 'info',
    },
    {
      id: 'n3',
      text: '● Running scripts.setup: copied .env.local · assigned PORT=3004 · seeded sqlite',
      tone: 'tool',
    },
    {
      id: 'n4',
      text: '✓ Workspace ready at http://localhost:3004 — Claude Code waiting for task',
      tone: 'success',
    },
  ],
  diffFile: 'src/auth/session.ts',
  diffLines: [
    {
      lineNo: 1,
      type: 'context',
      code: '// Worktree narwhal-auth branched cleanly from origin/main',
    },
    {
      lineNo: 2,
      type: 'add',
      code: 'export const SESSION_COOKIE_NAME = "orca_demo_sid";',
      defaultComment: {
        zh: '新开 Worktree 尚未有复杂改动，可直接在此向 Claude Code 下达任务。',
        en: 'Fresh worktree branched from origin/main — ready for your first prompt.',
      },
    },
    {
      lineNo: 3,
      type: 'add',
      code: 'export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;',
    },
  ],
  env: {
    worktreePath: '.orca/worktrees/acme-web-app/narwhal-auth',
    envFile: '.env.local (auto-synced via scripts.setup)',
    databaseUrl: 'file:./.orca/db/narwhal-auth.sqlite',
    setupHook: 'PORT=3004 DATABASE_URL="file:./.orca/db/narwhal-auth.sqlite" pnpm dev',
  },
};

function StatusBadge({ status, isZh }: { status: WorktreeStatus; isZh: boolean }) {
  if (status === 'running') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-[#FCD34D]/30 dark:bg-[#FCD34D]/12 dark:text-[#FCD34D]">
        <span className="size-1.5 animate-pulse rounded-full bg-amber-500 dark:bg-[#FCD34D]" />
        {isZh ? '运行中' : 'Running'}
      </span>
    );
  }
  if (status === 'needs_review') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/12 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/12 dark:text-[#7DD3FC]">
        <span className="size-1.5 rounded-full bg-sky-600 dark:bg-[#38BDF8]" />
        {isZh ? '待审查' : 'Needs Review'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-[#34D399]/30 dark:bg-[#34D399]/12 dark:text-[#34D399]">
      <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-[#34D399]" />
      {isZh ? '可提 PR' : 'Ready to PR'}
    </span>
  );
}

export function WorkspaceSimulator({ lang }: WorkspaceSimulatorProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [worktrees, setWorktrees] = useState<WorktreeData[]>(INITIAL_WORKTREES);
  const [selectedId, setSelectedId] = useState<string>('oauth');
  const [activeTab, setActiveTab] = useState<RightTab>('terminal');
  const [extraLogs, setExtraLogs] = useState<Record<string, TerminalLine[]>>({});
  const [promptInput, setPromptInput] = useState<string>('');
  const [openCommentLine, setOpenCommentLine] = useState<Record<string, number | null>>({
    oauth: 21,
    checkout: 44,
    pricing: 29,
    narwhal: 2,
  });
  const [draftComment, setDraftComment] = useState<Record<string, string | undefined>>({});
  const [sentComments, setSentComments] = useState<Record<string, string[]>>({});
  const logSeqRef = useRef(0);

  const selected = worktrees.find((wt) => wt.id === selectedId) ?? worktrees[0];
  const hasSpawned = worktrees.some((wt) => wt.id === 'narwhal');
  const allLogs = [...selected.terminal, ...(extraLogs[selected.id] ?? [])];

  const handleSpawnWorktree = () => {
    if (hasSpawned) return;
    setWorktrees((prev) => [...prev, SPAWNED_NARWHAL]);
    setSelectedId('narwhal');
    setActiveTab('env');
  };

  const handleRemoveSpawned = () => {
    setWorktrees((prev) => prev.filter((wt) => wt.id !== 'narwhal'));
    if (selectedId === 'narwhal') {
      setSelectedId('oauth');
    }
  };

  const appendAgentExchange = (userMessage: string, replyMessage: string) => {
    logSeqRef.current += 1;
    const idBase = `${selected.id}-${logSeqRef.current}`;
    setExtraLogs((prev) => ({
      ...prev,
      [selected.id]: [
        ...(prev[selected.id] ?? []),
        { id: `${idBase}-u`, text: `> ${userMessage}`, tone: 'prompt' },
        { id: `${idBase}-r`, text: replyMessage, tone: 'success' },
      ],
    }));
  };

  const handlePromptSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed) return;
    appendAgentExchange(
      trimmed,
      isZh
        ? `✓ [${selected.agent} @ :${selected.port}] 已在隔离目录 ${selected.folderName} 收到指令并开始增量修改。`
        : `✓ [${selected.agent} @ :${selected.port}] Executing in isolated worktree ${selected.folderName}...`,
    );
    setPromptInput('');
  };

  const handleQuickAction = (action: 'tests' | 'rebase' | 'summary') => {
    if (action === 'tests') {
      appendAgentExchange(
        isZh ? '在当前 Worktree 独立端口运行测试' : 'Run tests on isolated port',
        isZh
          ? `✓ PORT=${selected.port} 测试通过（未影响其他 ${worktrees.length - 1} 个并行分支）`
          : `✓ PORT=${selected.port} test suite passed (0 interference with ${worktrees.length - 1} sibling worktrees)`,
      );
    } else if (action === 'rebase') {
      appendAgentExchange(
        'git rebase origin/main',
        isZh
          ? `✓ ${selected.branch} 已无冲突变基至最新 origin/main`
          : `✓ ${selected.branch} cleanly rebased onto origin/main`,
      );
    } else {
      appendAgentExchange(
        isZh ? '总结当前 Diff' : 'Summarize current diff',
        isZh
          ? `✓ ${selected.diffFile} 变更 +${selected.diffAdded} -${selected.diffRemoved}，可切换 Diff Viewer 进行逐行批注`
          : `✓ ${selected.diffFile} (+${selected.diffAdded} -${selected.diffRemoved}) ready for line-level annotation in Diff Viewer`,
      );
    }
  };

  const activeLineNo = openCommentLine[selected.id] ?? null;
  const activeDiffLine = selected.diffLines.find((line) => line.lineNo === activeLineNo);
  const draftKey = activeLineNo !== null ? `${selected.id}:${activeLineNo}` : selected.id;
  const currentDraft =
    draftComment[draftKey] ??
    (activeDiffLine?.defaultComment
      ? isZh
        ? activeDiffLine.defaultComment.zh
        : activeDiffLine.defaultComment.en
      : '');
  const queuedForSelected = sentComments[selected.id] ?? [];

  const handleSendDiffComment = () => {
    const commentText = currentDraft.trim();
    if (!commentText || activeLineNo === null) return;
    setSentComments((prev) => ({
      ...prev,
      [selected.id]: [
        ...(prev[selected.id] ?? []),
        `${selected.diffFile}:${activeLineNo} — ${commentText}`,
      ],
    }));
    appendAgentExchange(
      `[Annotate AI Diff @ ${selected.diffFile}:${activeLineNo}] ${commentText}`,
      isZh
        ? `✓ ${selected.agent} 已接收行级批注（锚点跨编辑追踪中），正在修正第 ${activeLineNo} 行。`
        : `✓ ${selected.agent} received line-anchored feedback (tracked across edits) for line ${activeLineNo}.`,
    );
  };

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-lg shadow-slate-950/5 dark:shadow-black/40">
      {/* Desktop Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/60 px-3.5 py-2.5 dark:bg-[#0D0F14]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#FF5F56]" />
            <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="size-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-fd-foreground">
            <FolderGit2 className="size-3.5 shrink-0 text-fd-primary" />
            <span className="truncate font-mono">acme/web-app</span>
            <span className="hidden rounded bg-fd-secondary/70 px-1.5 py-0.5 font-mono text-[11px] text-fd-muted-foreground sm:inline">
              base: origin/main
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-amber-700 dark:border-[#FCD34D]/30 dark:bg-[#FCD34D]/10 dark:text-[#FCD34D]"
            title={
              isZh
                ? '每个活跃 Worktree 独立运行 CLI Agent，会按并发数消耗各自订阅额度'
                : 'Each active worktree runs an independent CLI agent and burns parallel subscription quota'
            }
          >
            <AlertTriangle className="size-3 shrink-0" />
            {isZh
              ? `${worktrees.length}x 并行额度消耗`
              : `${worktrees.length}x parallel quota`}
          </span>
        </div>
      </div>

      {/* Main Split Area */}
      <div className="grid grid-cols-1 lg:grid-cols-[256px_minmax(0,1fr)]">
        {/* Left Sidebar: Worktrees */}
        <aside className="flex flex-col border-b border-fd-border bg-fd-muted/35 p-3 lg:border-r lg:border-b-0 dark:bg-[#0B0C10]">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
              {isZh ? `并行 Worktrees (${worktrees.length})` : `Worktrees (${worktrees.length})`}
            </span>
            <span className="font-mono text-[11px] text-fd-muted-foreground">
              {isZh ? '各自独立端口' : 'Isolated ports'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {worktrees.map((wt) => {
              const isSelected = wt.id === selected.id;
              return (
                <div
                  key={wt.id}
                  className={`group relative rounded-lg border transition-colors ${
                    isSelected
                      ? 'border-fd-primary/60 bg-fd-primary/8 shadow-sm dark:border-[#38BDF8]/50 dark:bg-[#38BDF8]/10'
                      : 'border-fd-border bg-fd-card/80 hover:border-fd-primary/35 hover:bg-fd-accent/40 dark:bg-[#111217]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(wt.id)}
                    className="w-full cursor-pointer p-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring rounded-lg"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs font-semibold text-fd-foreground">
                        <GitBranch className="size-3.5 shrink-0 text-fd-primary" />
                        <span className="truncate">{wt.branch}</span>
                      </span>
                      <span className="shrink-0 rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-secondary-foreground">
                        :{wt.port}
                      </span>
                    </div>

                    <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-fd-muted-foreground">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Cpu className="size-3 shrink-0" />
                        {wt.agent}
                      </span>
                      <span className="font-mono">
                        <span className="text-emerald-600 dark:text-[#34D399]">+{wt.diffAdded}</span>{' '}
                        <span className="text-rose-600 dark:text-[#F43F5E]">-{wt.diffRemoved}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={wt.status} isZh={isZh} />
                      {wt.isSpawned ? (
                        <span className="text-[10px] font-medium text-fd-primary">
                          {isZh ? '海洋随机命名' : 'Auto-named'}
                        </span>
                      ) : null}
                    </div>
                  </button>

                  {wt.isSpawned ? (
                    <button
                      type="button"
                      onClick={handleRemoveSpawned}
                      aria-label={isZh ? '移除示例 Worktree' : 'Remove spawned worktree'}
                      title={isZh ? '移除示例 Worktree' : 'Remove spawned worktree'}
                      className="absolute right-2 bottom-2 rounded p-1 text-fd-muted-foreground transition-colors hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-[#F43F5E]"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSpawnWorktree}
            disabled={hasSpawned}
            className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              hasSpawned
                ? 'cursor-not-allowed border-fd-border bg-fd-muted/40 text-fd-muted-foreground opacity-65'
                : 'cursor-pointer border-dashed border-fd-primary/50 bg-fd-primary/8 text-fd-primary hover:bg-fd-primary/15 dark:border-[#38BDF8]/40 dark:text-[#7DD3FC]'
            }`}
          >
            <Plus className="size-3.5" />
            {hasSpawned
              ? isZh
                ? '已创建 narwhal-auth (:3004)'
                : 'narwhal-auth (:3004) active'
              : isZh
                ? '+ New Worktree (自动命名)'
                : '+ New Worktree'}
          </button>
        </aside>

        {/* Right Workspace Pane */}
        <section className="flex min-w-0 flex-col bg-fd-card dark:bg-[#111217]">
          {/* Workspace Header + Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border px-3.5 py-2">
            <div className="flex items-center gap-1 rounded-lg bg-fd-muted/70 p-1 dark:bg-[#16181F]">
              <button
                type="button"
                onClick={() => setActiveTab('terminal')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'terminal'
                    ? 'bg-fd-card text-fd-foreground shadow-xs dark:bg-[#222633]'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <Terminal className="size-3.5 text-fd-primary" />
                {isZh ? 'Agent 终端' : 'Agent Terminal'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('diff')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'diff'
                    ? 'bg-fd-card text-fd-foreground shadow-xs dark:bg-[#222633]'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <FileDiff className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
                {isZh ? 'Diff 审查' : 'Diff Viewer'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('env')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'env'
                    ? 'bg-fd-card text-fd-foreground shadow-xs dark:bg-[#222633]'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <Server className="size-3.5 text-amber-600 dark:text-[#FCD34D]" />
                {isZh ? 'Env 与端口隔离' : 'Env & Ports'}
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-fd-muted-foreground">
              <span className="rounded border border-fd-border bg-fd-muted/50 px-2 py-0.5 text-fd-foreground">
                {selected.agent}
              </span>
              <span>localhost:{selected.port}</span>
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-3.5">
            {activeTab === 'terminal' ? (
              <div className="flex flex-col gap-3">
                <div className="rounded-lg border border-slate-800/80 bg-[#0B101B] p-3.5 font-mono text-xs leading-relaxed text-slate-200 dark:border-fd-border dark:bg-[#09090B]">
                  <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2 text-[11px] text-slate-400">
                    <span>
                      zsh · {selected.env.worktreePath}
                    </span>
                    <span className="text-sky-400">Ghostty Engine</span>
                  </div>
                  <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                    {allLogs.map((line) => {
                      const toneClass =
                        line.tone === 'prompt'
                          ? 'text-sky-300 font-semibold'
                          : line.tone === 'tool'
                            ? 'text-slate-300'
                            : line.tone === 'success'
                              ? 'text-emerald-400'
                              : line.tone === 'warn'
                                ? 'text-amber-300'
                                : 'text-slate-200';
                      return (
                        <div key={line.id} className={`break-words ${toneClass}`}>
                          {line.text}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Actions + Ask Agent Prompt */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuickAction('tests')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border bg-fd-muted/50 px-2.5 py-1 text-[11px] font-medium text-fd-foreground transition-colors hover:border-fd-primary/40 hover:bg-fd-accent"
                  >
                    <Play className="size-3 text-emerald-600 dark:text-[#34D399]" />
                    {isZh ? `在 :${selected.port} 跑测试` : `Run tests on :${selected.port}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAction('rebase')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border bg-fd-muted/50 px-2.5 py-1 text-[11px] font-medium text-fd-foreground transition-colors hover:border-fd-primary/40 hover:bg-fd-accent"
                  >
                    <RefreshCw className="size-3 text-sky-600 dark:text-[#38BDF8]" />
                    {isZh ? '变基 origin/main' : 'Rebase origin/main'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAction('summary')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border bg-fd-muted/50 px-2.5 py-1 text-[11px] font-medium text-fd-foreground transition-colors hover:border-fd-primary/40 hover:bg-fd-accent"
                  >
                    <Sparkles className="size-3 text-amber-600 dark:text-[#FCD34D]" />
                    {isZh ? '总结变更' : 'Summarize diff'}
                  </button>
                </div>

                <form onSubmit={handlePromptSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder={
                      isZh
                        ? `向 ${selected.agent} 发送指令（仅作用于 ${selected.branch}）...`
                        : `Ask ${selected.agent} inside ${selected.branch}...`
                    }
                    className="min-w-0 flex-1 rounded-lg border border-fd-border bg-fd-background px-3 py-1.5 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <Send className="size-3.5" />
                    {isZh ? '发送' : 'Ask'}
                  </button>
                </form>
              </div>
            ) : null}

            {activeTab === 'diff' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-muted/50 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2 font-mono text-fd-foreground">
                    <FileCode2 className="size-3.5 text-fd-primary" />
                    <span>{selected.diffFile}</span>
                    <span className="text-[11px] text-fd-muted-foreground">
                      vs origin/main
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-fd-primary">
                    <MessageSquarePlus className="size-3.5" />
                    {isZh ? '点击行号旁 + 发起 Annotate AI Diff' : 'Click + on any line to Annotate AI Diff'}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-fd-border bg-fd-background font-mono text-xs">
                  {selected.diffLines.map((line) => {
                    const isCommentOpen = activeLineNo === line.lineNo;
                    const rowTone =
                      line.type === 'add'
                        ? 'bg-emerald-500/8 text-emerald-900 dark:bg-[#34D399]/10 dark:text-[#A7F3D0]'
                        : line.type === 'del'
                          ? 'bg-rose-500/8 text-rose-900 dark:bg-[#F43F5E]/10 dark:text-[#FECDD3]'
                          : 'text-fd-muted-foreground';

                    const sign = line.type === 'add' ? '+' : line.type === 'del' ? '-' : ' ';

                    return (
                      <div key={line.lineNo}>
                        <div className={`group flex items-stretch border-b border-fd-border/50 last:border-b-0 ${rowTone}`}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenCommentLine((prev) => ({
                                ...prev,
                                [selected.id]: isCommentOpen ? null : line.lineNo,
                              }))
                            }
                            aria-label={
                              isZh
                                ? `批注第 ${line.lineNo} 行`
                                : `Annotate line ${line.lineNo}`
                            }
                            className={`flex w-8 shrink-0 cursor-pointer items-center justify-center border-r border-fd-border/60 transition-colors ${
                              isCommentOpen
                                ? 'bg-fd-primary text-fd-primary-foreground'
                                : 'text-fd-muted-foreground hover:bg-fd-primary/15 hover:text-fd-primary'
                            }`}
                          >
                            <Plus className="size-3" />
                          </button>
                          <span className="w-10 shrink-0 select-none border-r border-fd-border/40 px-2 py-1 text-right text-[11px] opacity-65">
                            {line.lineNo}
                          </span>
                          <span className="w-5 shrink-0 select-none py-1 text-center font-bold">
                            {sign}
                          </span>
                          <span className="whitespace-pre px-2 py-1">{line.code || ' '}</span>
                        </div>

                        {isCommentOpen ? (
                          <div className="border-b border-fd-border bg-fd-muted/40 p-3 font-sans dark:bg-[#16181F]">
                            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-semibold text-fd-primary">
                                {isZh
                                  ? `Annotate AI Diff · 第 ${line.lineNo} 行`
                                  : `Annotate AI Diff · Line ${line.lineNo}`}
                              </span>
                              <span className="font-mono text-fd-muted-foreground">
                                {isZh ? '随后续编辑自动追踪行号' : 'Anchor tracked across edits'}
                              </span>
                            </div>
                            <textarea
                              rows={2}
                              value={currentDraft}
                              onChange={(e) =>
                                setDraftComment((prev) => ({
                                  ...prev,
                                  [draftKey]: e.target.value,
                                }))
                              }
                              placeholder={
                                isZh
                                  ? '输入审查批注，发送给当前 Agent 批量修改...'
                                  : 'Write markdown review feedback for this line...'
                              }
                              className="mb-2 w-full rounded-md border border-fd-border bg-fd-card px-2.5 py-1.5 text-xs text-fd-foreground focus:border-fd-primary focus:outline-none"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] text-fd-muted-foreground">
                                {isZh
                                  ? `目标 Agent：${selected.agent}`
                                  : `Target agent: ${selected.agent}`}
                              </span>
                              <button
                                type="button"
                                onClick={handleSendDiffComment}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-fd-primary px-2.5 py-1 text-xs font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
                              >
                                <Send className="size-3" />
                                {isZh ? 'Send to agent' : 'Send to agent'}
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {queuedForSelected.length > 0 ? (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/8 px-3 py-2 text-xs text-emerald-800 dark:border-[#34D399]/30 dark:bg-[#34D399]/10 dark:text-[#A7F3D0]">
                    <div className="mb-1 flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="size-3.5" />
                      {isZh
                        ? `已向 ${selected.agent} 回传 ${queuedForSelected.length} 条行级批注`
                        : `Sent ${queuedForSelected.length} line annotation(s) to ${selected.agent}`}
                    </div>
                    <div className="font-mono text-[11px] opacity-90">
                      {queuedForSelected[queuedForSelected.length - 1]}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {activeTab === 'env' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-fd-border bg-fd-muted/35 p-3 dark:bg-[#16181F]">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                      <FolderGit2 className="size-3.5 text-fd-primary" />
                      {isZh ? '1. Git Worktree 独立目录' : '1. Git Worktree Path'}
                    </div>
                    <div className="break-all font-mono text-[11px] text-fd-muted-foreground">
                      {selected.env.worktreePath}
                    </div>
                    <div className="mt-1.5 text-[11px] text-emerald-700 dark:text-[#34D399]">
                      ✓ {isZh ? '分支代码互不干扰' : 'Isolated working tree & index'}
                    </div>
                  </div>

                  <div className="rounded-lg border border-fd-border bg-fd-muted/35 p-3 dark:bg-[#16181F]">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                      <KeyRound className="size-3.5 text-amber-600 dark:text-[#FCD34D]" />
                      {isZh ? '2. 自动复制 .env.local' : '2. Copied .env.local'}
                    </div>
                    <div className="break-all font-mono text-[11px] text-fd-muted-foreground">
                      {selected.env.envFile}
                    </div>
                    <div className="mt-1.5 text-[11px] text-emerald-700 dark:text-[#34D399]">
                      ✓ {isZh ? '解决 gitignore 密钥缺失坑' : 'Untracked secrets synced via setup hook'}
                    </div>
                  </div>

                  <div className="rounded-lg border border-fd-border bg-fd-muted/35 p-3 dark:bg-[#16181F]">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                      <Server className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
                      {isZh ? '3. 独立本地服务端口' : '3. Isolated Localhost Port'}
                    </div>
                    <div className="font-mono text-xs font-semibold text-fd-foreground">
                      PORT={selected.port}
                    </div>
                    <div className="mt-1.5 text-[11px] text-emerald-700 dark:text-[#34D399]">
                      ✓ {isZh ? '避免多开 EADDRINUSE 端口冲突' : 'Zero EADDRINUSE port collisions'}
                    </div>
                  </div>

                  <div className="rounded-lg border border-fd-border bg-fd-muted/35 p-3 dark:bg-[#16181F]">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                      <Database className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
                      {isZh ? '4. 隔离 DATABASE_URL' : '4. Dedicated DATABASE_URL'}
                    </div>
                    <div className="break-all font-mono text-[11px] text-fd-muted-foreground">
                      {selected.env.databaseUrl}
                    </div>
                    <div className="mt-1.5 text-[11px] text-emerald-700 dark:text-[#34D399]">
                      ✓ {isZh ? '并行跑迁移不污染主库' : 'Concurrent migrations stay isolated'}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-fd-border bg-fd-muted/50 px-3 py-2 dark:bg-[#0D0F14]">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-fd-muted-foreground">
                    <span>scripts.setup</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-[#34D399]">
                      <Check className="size-3" />
                      {isZh ? '已隔离保护' : 'Isolation verified'}
                    </span>
                  </div>
                  <code className="block overflow-x-auto font-mono text-[11px] text-fd-foreground">
                    {selected.env.setupHook}
                  </code>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
