'use client';

import { useMemo, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Flame,
  Gauge,
  Lightbulb,
  PauseCircle,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

export interface QuotaMixCalculatorProps {
  lang?: 'zh' | 'en';
}

type PrimaryCoder =
  | 'Claude Code'
  | 'Codex'
  | 'Antigravity'
  | 'DeepSeek Harness'
  | 'GitHub Copilot CLI';

type ReviewerAgent =
  | 'Codex'
  | 'DeepSeek Harness'
  | 'GLM-5.2'
  | 'Gemini CLI'
  | 'Kimi Code';

interface CoderProfile {
  id: PrimaryCoder;
  pool: string;
  baseWeight: number;
  meterLabel: { zh: string; en: string };
}

interface ReviewerProfile {
  id: ReviewerAgent;
  pool: string;
  isLowCostPool: boolean;
  meterLabel: { zh: string; en: string };
}

const PRIMARY_CODERS: CoderProfile[] = [
  {
    id: 'Claude Code',
    pool: 'anthropic',
    baseWeight: 1.0,
    meterLabel: { zh: '表盘 + 自动切号 (v1.4.299)', en: 'Gauge + Auto-Switch (v1.4.299)' },
  },
  {
    id: 'Codex',
    pool: 'openai',
    baseWeight: 0.95,
    meterLabel: { zh: '表盘 + Use reset · 自动切号', en: 'Gauge + Use reset · Auto-Switch' },
  },
  {
    id: 'Antigravity',
    pool: 'antigravity',
    baseWeight: 0.9,
    meterLabel: { zh: '独立 ACP + 默认用量 (v1.4.292/295)', en: 'Isolated ACP + Default Usage (v1.4.292/295)' },
  },
  {
    id: 'DeepSeek Harness',
    pool: 'deepseek',
    baseWeight: 0.55,
    meterLabel: { zh: 'DeepSeek API 预付余额', en: 'DeepSeek Prepaid Balance' },
  },
  {
    id: 'GitHub Copilot CLI',
    pool: 'copilot',
    baseWeight: 0.72,
    meterLabel: { zh: 'Copilot AI Credits', en: 'Copilot AI Credits' },
  },
];

const REVIEWER_AGENTS: ReviewerProfile[] = [
  {
    id: 'Codex',
    pool: 'openai',
    isLowCostPool: false,
    meterLabel: { zh: '主订阅池审查', en: 'Subscription Pool' },
  },
  {
    id: 'DeepSeek Harness',
    pool: 'deepseek',
    isLowCostPool: true,
    meterLabel: { zh: '按量预付池分流', en: 'Prepaid API Offload' },
  },
  {
    id: 'GLM-5.2',
    pool: 'glm',
    isLowCostPool: true,
    meterLabel: { zh: 'CodePlan 套餐池', en: 'CodePlan Pool' },
  },
  {
    id: 'Gemini CLI',
    pool: 'gemini',
    isLowCostPool: true,
    meterLabel: { zh: '独立 Gemini 额度', en: 'Separate Gemini Pool' },
  },
  {
    id: 'Kimi Code',
    pool: 'kimi',
    isLowCostPool: true,
    meterLabel: { zh: '独立 Kimi 额度', en: 'Separate Kimi Pool' },
  },
];

type Zone = 'safe' | 'warn' | 'redline';

export function QuotaMixCalculator({ lang }: QuotaMixCalculatorProps) {
  const i18n = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (i18n?.locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [worktrees, setWorktrees] = useState<number>(3);
  const [primary, setPrimary] = useState<PrimaryCoder>('Claude Code');
  const [reviewer, setReviewer] = useState<ReviewerAgent>('Codex');
  const [autoSwitch, setAutoSwitch] = useState<boolean>(false);
  const [hibernation, setHibernation] = useState<boolean>(false);

  const primaryMeta =
    PRIMARY_CODERS.find((item) => item.id === primary) ?? PRIMARY_CODERS[0];
  const reviewerMeta =
    REVIEWER_AGENTS.find((item) => item.id === reviewer) ?? REVIEWER_AGENTS[0];

  const metrics = useMemo(() => {
    const samePool = primaryMeta.pool === reviewerMeta.pool;
    const rawMultiplier = worktrees;

    let effective = worktrees * primaryMeta.baseWeight;
    if (samePool) effective += 0.4;
    if (reviewerMeta.isLowCostPool) effective *= 0.78;
    if (hibernation) effective *= 0.72;
    effective = Math.max(0.5, Number(effective.toFixed(1)));

    let pressure = worktrees * 26 * primaryMeta.baseWeight;
    if (samePool) pressure += 14;
    if (reviewerMeta.isLowCostPool) pressure -= 12;
    if (hibernation) pressure *= 0.72;
    if (autoSwitch) pressure *= 0.76;

    const clampedPressure = Math.max(12, Math.min(100, Math.round(pressure)));
    const zone: Zone =
      clampedPressure < 55 ? 'safe' : clampedPressure <= 80 ? 'warn' : 'redline';

    return {
      samePool,
      rawMultiplier,
      effectiveMultiplier: effective,
      pressurePct: clampedPressure,
      zone,
    };
  }, [
    autoSwitch,
    hibernation,
    primaryMeta.baseWeight,
    primaryMeta.pool,
    reviewerMeta.isLowCostPool,
    reviewerMeta.pool,
    worktrees,
  ]);

  const tips = useMemo(() => {
    const list: string[] = [];

    // Tip 1: Primary-specific meter & account controls
    if (primary === 'Codex' || reviewer === 'Codex') {
      list.push(
        isZh
          ? `已接入 Codex：Settings 账号卡现带实时用量表盘、单行 Refresh 与行内改名（⋯，v1.4.299）；触顶且重置已就绪时点 Use reset，并配合${autoSwitch ? '已开启的 ' : ''}Switch vs Wait 自动切号（跳过已登出账号，重置后自动续跑）。`
          : `Using Codex: Settings cards show a live usage gauge, per-row Refresh & inline rename (⋯, v1.4.299); click Use reset when available and pair with ${autoSwitch ? 'active ' : ''}Switch vs Wait auto-switching (skips signed-out accounts & auto-continues after reset).`,
      );
    } else if (primary === 'GitHub Copilot CLI') {
      list.push(
        isZh
          ? '状态栏实时显示 Copilot AI Credits（需 Copilot CLI ≥1.0.119）；复杂方案先切到 Plan 模式或调低 Effort 滑块再执行，可显著省 Credits。'
          : 'Watch Copilot AI credits directly in Orca’s status bar (requires Copilot CLI ≥1.0.119); start in Plan mode or lower the Effort slider before heavy edits.',
      );
    } else if (primary === 'Antigravity') {
      list.push(
        isZh
          ? 'Antigravity (agy) 默认启用状态栏用量追踪（v1.4.292），并在 v1.4.295 起让每个对话独占独立 ACP 服务器且自动保存终端 Google 切号；请保持提示词聚焦减少上下文膨胀。'
          : 'Antigravity (agy) includes default status-bar usage tracking (v1.4.292) and v1.4.295 isolated per-chat ACP servers + auto-saved terminal Google account switches; keep prompts scoped.',
      );
    } else if (primary === 'DeepSeek Harness') {
      list.push(
        isZh
          ? 'DeepSeek Harness 在 Orca 状态栏直接展示 DeepSeek API 预付余额，非常适合高并发“广撒网”探索，把昂贵订阅留给最终精修。'
          : 'DeepSeek Harness surfaces your DeepSeek API prepaid balance directly in Orca’s status bar — ideal for broad parallel exploration at predictable pay-as-you-go cost.',
      );
    } else {
      list.push(
        isZh
          ? `主力 Claude Code ${worktrees} 路并发约 ${worktrees}.0× 消耗：Settings 账号卡可直接看用量表盘、单行 Refresh 与自动切号（v1.4.299；Claude 的限额重置按钮已在 v1.4.326 移除），配合 Effort 滑块与 Queued Messages 减少碎片轮次。`
          : `Claude Code across ${worktrees} worktrees (~${worktrees}.0× burn): track live usage gauges, per-row Refresh & auto-switch in Settings (v1.4.299; the Claude limit reset button was removed in v1.4.326), and batch turns with Effort + Queued Messages.`,
      );
    }

    // Tip 2: Reviewer offloading / mixed pool
    if (metrics.samePool) {
      list.push(
        isZh
          ? '主写与审查都在同一家账号池（同池叠加）：建议把审查/二次验证切换给 DeepSeek Harness、GLM-5.2 或 Kimi Code，立省主号额度。'
          : 'Both Primary and Reviewer draw from the same provider pool — offload Diff/edge-case review to DeepSeek Harness, GLM-5.2, or Kimi Code to cut primary pool contention.',
      );
    } else if (
      reviewer === 'DeepSeek Harness' ||
      primary === 'DeepSeek Harness'
    ) {
      list.push(
        isZh
          ? '已启用 DeepSeek API 预付余额分流：让主力专攻核心实现，DeepSeek 负责单元测试补充与 Diff 走查，状态栏同时盯紧预付余额与 80% 预警徽标。'
          : 'Offloading to DeepSeek Harness separates review tokens onto your DeepSeek API prepaid balance while Orca tracks both prepaid funds and your primary 80% warning chip.',
      );
    } else {
      list.push(
        isZh
          ? `当前采用异构混跑（${primary} + ${reviewer}）：把「一写一审」拆到独立供应商池，既降低幻觉盲区，又能把单池消耗压到 ${metrics.effectiveMultiplier}×。`
          : `Cross-provider mix (${primary} + ${reviewer}) splits token load across separate pools, catches blind spots, and trims primary burn down to ${metrics.effectiveMultiplier}×.`,
      );
    }

    // Tip 3: Hibernation & 80% status bar chip
    if (!hibernation && metrics.pressurePct >= 55) {
      list.push(
        isZh
          ? '立刻开启 Agent Hibernation：在 3 路以上竞速中，一旦看到某分支思路跑偏或状态栏亮起 80% 警告徽标，马上休眠空闲 Worktree，保留会话但零后台消耗。'
          : 'Turn on Agent Hibernation: as soon as one branch trails behind or Orca’s 80% status-bar warning chip lights up, hibernate idle worktrees to freeze burn while keeping context.',
      );
    } else if (!autoSwitch) {
      list.push(
        isZh
          ? '可勾选 Auto Account Switching（v1.4.297/299/329）：限流时支持 Switch vs Wait、按单个供应商单独关闭自动切号（其余保持开启）、触限切新模型立即尝试，并跳过已登出账号（Claude 的限额重置按钮已在 v1.4.326 移除）。'
          : 'Enable Auto Account Switching (v1.4.297/299/329) to choose Switch vs Wait on limits, turn auto-switch off per provider while keeping others on, try another model immediately on limits, and skip signed-out accounts (Claude limit reset button removed in v1.4.326).',
      );
    } else {
      list.push(
        isZh
          ? '已开启休眠与自动切号双重保护：仍建议每轮只保留 1 个高胜率 Worktree 发 PR，其余落选分支及时归档释放磁盘与上下文开销。'
          : 'With Hibernation + Auto Account Switching active, still keep parallel races capped to testable scopes and archive losing worktrees promptly once one PR wins.',
      );
    }

    return list.slice(0, 3);
  }, [
    autoSwitch,
    hibernation,
    isZh,
    metrics.effectiveMultiplier,
    metrics.pressurePct,
    metrics.samePool,
    primary,
    reviewer,
    worktrees,
  ]);

  const zoneStyles =
    metrics.zone === 'safe'
      ? {
          bar: 'bg-emerald-500 dark:bg-[#34D399]',
          badge:
            'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:border-[#34D399]/35 dark:bg-[#34D399]/12 dark:text-[#34D399]',
          label: isZh ? '安全区（< 55%）' : 'Safe Zone (< 55%)',
        }
      : metrics.zone === 'warn'
        ? {
            bar: 'bg-amber-500 dark:bg-[#FCD34D]',
            badge:
              'border-amber-500/40 bg-amber-500/14 text-amber-800 dark:border-[#FCD34D]/40 dark:bg-[#FCD34D]/14 dark:text-[#FCD34D]',
            label: isZh
              ? '接近 80% 预警线（建议混跑/休眠）'
              : 'Approaching 80% Warning Threshold',
          }
        : {
            bar: 'bg-rose-500 dark:bg-[#F43F5E]',
            badge:
              'border-rose-500/40 bg-rose-500/14 text-rose-700 dark:border-[#F43F5E]/40 dark:bg-[#F43F5E]/14 dark:text-[#F43F5E]',
            label: isZh
              ? '红线爆仓区（> 80% 极易触发限流）'
              : 'Redline (> 80% High Rate-Limit Risk)',
          };

  return (
    <div className="not-prose my-6 w-full max-w-full overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-sm dark:bg-[#111217]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/60 px-4 py-3 dark:bg-[#09090B]/90">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:border-[#FCD34D]/35 dark:bg-[#FCD34D]/12 dark:text-[#FCD34D]">
            <Gauge className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh
                  ? '并发额度与混跑成本计算器'
                  : 'Parallel Quota & Mix Calculator'}
              </span>
              <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-700 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/10 dark:text-[#38BDF8]">
                v1.4.299
              </span>
            </div>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '模拟并行 Worktree 数量、主力+审查模型组合与控本开关对额度的影响'
                : 'Simulate parallel worktrees, primary + reviewer mix, and cost controls'}
            </p>
          </div>
        </div>

        {/* Simulated Orca 80% Warning Status Chip */}
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${zoneStyles.badge}`}
        >
          {metrics.zone === 'safe' ? (
            <CheckCircle2 className="size-3.5 shrink-0" />
          ) : metrics.zone === 'warn' ? (
            <AlertTriangle className="size-3.5 shrink-0" />
          ) : (
            <ShieldAlert className="size-3.5 shrink-0" />
          )}
          <span>
            {metrics.zone === 'safe'
              ? isZh
                ? `状态栏正常 · ${metrics.pressurePct}%`
                : `Status Bar OK · ${metrics.pressurePct}%`
              : metrics.zone === 'warn'
                ? isZh
                  ? `80% 预警徽标 · ${metrics.pressurePct}%`
                  : `80% Warning Chip · ${metrics.pressurePct}%`
                : isZh
                  ? `限流红线 · ${metrics.pressurePct}%`
                  : `Rate-Limit Redline · ${metrics.pressurePct}%`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="min-w-0 space-y-5 border-b border-fd-border p-4 sm:p-5 lg:col-span-6 lg:border-r lg:border-b-0">
          {/* 1. Parallel Worktrees Slider */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="orca-worktree-slider"
                className="flex items-center gap-1.5 text-xs font-semibold text-fd-foreground"
              >
                <Flame className="size-3.5 text-amber-600 dark:text-[#FCD34D]" />
                <span>
                  {isZh ? '1. 并行 Worktree 数量' : '1. Parallel Worktrees'}
                </span>
              </label>
              <span className="rounded-md border border-fd-border bg-fd-muted px-2 py-0.5 font-mono text-xs font-bold text-fd-foreground dark:bg-[#09090B]">
                {worktrees} {isZh ? '路并发' : worktrees === 1 ? 'worktree' : 'worktrees'}
              </span>
            </div>

            <input
              id="orca-worktree-slider"
              type="range"
              min={1}
              max={6}
              step={1}
              value={worktrees}
              onChange={(e) => setWorktrees(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-fd-muted accent-sky-600 dark:accent-[#38BDF8]"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-fd-muted-foreground">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setWorktrees(n)}
                  className={`cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                    worktrees === n
                      ? 'bg-sky-500/15 font-bold text-sky-700 dark:bg-[#38BDF8]/20 dark:text-[#38BDF8]'
                      : 'hover:text-fd-foreground'
                  }`}
                >
                  {n}×
                </button>
              ))}
            </div>
          </div>

          {/* 2. Primary Coder */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
              <Cpu className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
              <span>
                {isZh ? '2. 主力编写 Agent' : '2. Primary Coder Agent'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRIMARY_CODERS.map((item) => {
                const active = primary === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPrimary(item.id)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-sky-600 bg-sky-500/12 font-semibold text-fd-foreground dark:border-[#38BDF8] dark:bg-[#38BDF8]/12'
                        : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-sky-500/40 hover:text-fd-foreground dark:bg-[#09090B]/60'
                    }`}
                  >
                    {item.id}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Reviewer / Secondary Agent */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
              <Activity className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
              <span>
                {isZh
                  ? '3. 审查 / 副驾 Agent（一写一审分流）'
                  : '3. Reviewer / Secondary Agent'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {REVIEWER_AGENTS.map((item) => {
                const active = reviewer === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReviewer(item.id)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-emerald-600 bg-emerald-500/12 font-semibold text-fd-foreground dark:border-[#34D399] dark:bg-[#34D399]/12'
                        : 'border-fd-border bg-fd-background/60 text-fd-muted-foreground hover:border-emerald-500/40 hover:text-fd-foreground dark:bg-[#09090B]/60'
                    }`}
                  >
                    {item.id}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Cost & Quota Protection Toggles */}
          <div>
            <div className="mb-2 text-xs font-semibold text-fd-foreground">
              {isZh ? '4. 护栏与省流开关' : '4. Quota Protection Toggles'}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                role="switch"
                aria-checked={autoSwitch}
                onClick={() => setAutoSwitch((prev) => !prev)}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                  autoSwitch
                    ? 'border-sky-600 bg-sky-500/10 dark:border-[#38BDF8] dark:bg-[#38BDF8]/12'
                    : 'border-fd-border bg-fd-background/60 hover:border-sky-500/40 dark:bg-[#09090B]/60'
                }`}
              >
                <RefreshCw
                  className={`mt-0.5 size-4 shrink-0 ${
                    autoSwitch
                      ? 'text-sky-600 dark:text-[#38BDF8]'
                      : 'text-fd-muted-foreground'
                  }`}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                    <span>Auto Account Switching</span>
                    <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-700 dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
                      v1.4.292–299
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-fd-muted-foreground">
                    {isZh
                      ? 'Switch vs Wait 限流选择，支持按供应商单独开关（v1.4.329），触限切新模型立即尝试并跳过已登出账号'
                      : 'Switch vs Wait on limit, per-provider toggle (v1.4.329), tries another model immediately & skips signed-out accounts'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={hibernation}
                onClick={() => setHibernation((prev) => !prev)}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                  hibernation
                    ? 'border-emerald-600 bg-emerald-500/10 dark:border-[#34D399] dark:bg-[#34D399]/12'
                    : 'border-fd-border bg-fd-background/60 hover:border-emerald-500/40 dark:bg-[#09090B]/60'
                }`}
              >
                <PauseCircle
                  className={`mt-0.5 size-4 shrink-0 ${
                    hibernation
                      ? 'text-emerald-600 dark:text-[#34D399]'
                      : 'text-fd-muted-foreground'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-fd-foreground">
                    Agent Hibernation
                  </div>
                  <p className="mt-0.5 text-[11px] text-fd-muted-foreground">
                    {isZh
                      ? '休眠非活跃分支，保留会话零消耗'
                      : 'Freeze idle branches with zero background burn'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Gauge + Multipliers + Tips */}
        <div className="flex min-w-0 flex-col justify-between space-y-4 bg-fd-muted/20 p-4 sm:p-5 dark:bg-[#09090B] lg:col-span-6">
          {/* Multiplier + Pressure Gauge Card */}
          <div className="rounded-xl border border-fd-border bg-fd-card p-4 dark:bg-[#111217]">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-fd-muted-foreground">
                  {isZh
                    ? '估算主额度消耗倍率'
                    : 'Estimated Primary Quota Burn'}
                </div>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold tracking-tight text-fd-foreground">
                    {metrics.effectiveMultiplier.toFixed(1)}×
                  </span>
                  {metrics.effectiveMultiplier < metrics.rawMultiplier ? (
                    <span className="font-mono text-xs text-emerald-700 dark:text-[#34D399]">
                      {isZh
                        ? `原 ${metrics.rawMultiplier}.0× → 已优化`
                        : `from ${metrics.rawMultiplier}.0× raw`}
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-fd-muted-foreground">
                      {isZh
                        ? `${metrics.rawMultiplier}.0× 全额并发基准`
                        : `${metrics.rawMultiplier}.0× baseline burn`}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-[11px] text-fd-muted-foreground">
                  {isZh ? '限流压力指数' : 'Window Pressure'}
                </div>
                <div className="font-mono text-lg font-bold text-fd-foreground">
                  {metrics.pressurePct}%
                </div>
              </div>
            </div>

            {/* Gauge Track with 55% and 80% threshold markers */}
            <div className="relative mt-4">
              <div className="h-3 w-full overflow-hidden rounded-full bg-fd-muted">
                <div
                  className={`h-full rounded-full transition-all duration-300 ease-out ${zoneStyles.bar}`}
                  style={{ width: `${metrics.pressurePct}%` }}
                />
              </div>

              {/* 80% Orca warning marker */}
              <div
                className="pointer-events-none absolute top-[-3px] h-4.5 w-0.5 bg-amber-600 dark:bg-[#FCD34D]"
                style={{ left: '80%' }}
                aria-hidden="true"
              />
              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-fd-muted-foreground">
                <span>0%</span>
                <span className="text-emerald-700 dark:text-[#34D399]">
                  55% {isZh ? '安全线' : 'Safe'}
                </span>
                <span className="font-semibold text-amber-700 dark:text-[#FCD34D]">
                  80% {isZh ? 'Orca 预警' : 'Orca Chip'}
                </span>
                <span className="text-rose-700 dark:text-[#F43F5E]">100%</span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-fd-border pt-2.5 text-[11px]">
              <span className="font-medium text-fd-foreground">
                {zoneStyles.label}
              </span>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-fd-muted-foreground">
                <span className="rounded border border-fd-border px-1.5 py-0.5">
                  {primary}: {isZh ? primaryMeta.meterLabel.zh : primaryMeta.meterLabel.en}
                </span>
                <span className="rounded border border-fd-border px-1.5 py-0.5">
                  {reviewer}: {isZh ? reviewerMeta.meterLabel.zh : reviewerMeta.meterLabel.en}
                </span>
              </div>
            </div>
          </div>

          {/* 3 Actionable Tailored Tips */}
          <div className="rounded-xl border border-fd-border bg-fd-card p-4 dark:bg-[#111217]">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
              <Lightbulb className="size-3.5 text-sky-600 dark:text-[#38BDF8]" />
              <span>
                {isZh
                  ? '针对当前组合的 3 条可落地控本建议'
                  : '3 Actionable Tips for This Agent Mix'}
              </span>
            </div>
            <ul className="space-y-2.5">
              {tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-fd-muted-foreground"
                >
                  <Sparkles className="mt-0.5 size-3.5 shrink-0 text-sky-600 dark:text-[#38BDF8]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
