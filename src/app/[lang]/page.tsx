import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  GitBranch,
  Layers,
  MessageSquareCode,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { DesignModeDemo } from '@/components/design-mode-demo';
import {
  getComparisonRows,
  getLearningPaths,
  getPitfallCards,
  type LandingLocale,
} from '@/components/landing/landing-data';
import { LandingNavbar } from '@/components/landing/landing-navbar';
import { OrcaLogo } from '@/components/orca-logo';
import { WorkspaceSimulator } from '@/components/workspace-simulator';
import { LAST_UPDATED, OFFICIAL_URL, ORCA_VERSION, REPO_URL } from '@/lib/site';

const UPSTREAM_ORCA_URL = 'https://github.com/stablyai/orca';
const MIT_LICENSE_URL = 'https://opensource.org/licenses/MIT';

const TONE_BADGES: Record<'emerald' | 'sky' | 'amber' | 'rose', string> = {
  emerald:
    'border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-[#34D399]/30 dark:bg-[#34D399]/10 dark:text-[#34D399]',
  sky: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]',
  amber:
    'border-amber-600/25 bg-amber-500/10 text-amber-800 dark:border-[#FCD34D]/30 dark:bg-[#FCD34D]/10 dark:text-[#FCD34D]',
  rose: 'border-rose-600/25 bg-rose-500/10 text-rose-700 dark:border-[#F43F5E]/30 dark:bg-[#F43F5E]/10 dark:text-[#F43F5E]',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isZh = lang !== 'en';

  return {
    title: isZh
      ? 'Orca 实战指南 — 并行 AI Agent 隔离开发工作区'
      : 'Orca Field Guide — Parallel AI Agent Development Environment',
    description: isZh
      ? '非官方社区实战教程：在独立 Git Worktree 中并行驾驭 Claude Code、Codex 与 Gemini CLI，覆盖 4 大深坑解法、国内代理与 GLM-5.2 接入、Design Mode 与一写一审流。'
      : 'Unofficial community guide to running Claude Code, Codex, and Gemini CLI in parallel Git worktrees with Orca — covering worktree pitfalls, quota control, Design Mode, and real-world playbooks.',
  };
}

export default async function LangLandingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: LandingLocale = lang === 'en' ? 'en' : 'zh';
  const isZh = locale === 'zh';

  const learningPaths = getLearningPaths(locale);
  const comparisonRows = getComparisonRows(locale);
  const pitfallCards = getPitfallCards(locale);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-fd-background text-fd-foreground">
      <LandingNavbar lang={locale} />

      <main className="flex-1">
        {/* Section 1: Hero + Live Workspace Simulator */}
        <section className="orca-hero-glow orca-grid-bg relative border-b border-fd-border">
          <div className="mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6 sm:pt-16 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center">
              {/* Unofficial Community Pill */}
              <div className="mb-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-fd-primary/30 bg-fd-card/85 px-3.5 py-1.5 text-xs font-medium text-fd-foreground shadow-xs backdrop-blur-xs">
                <Sparkles className="size-3.5 text-fd-primary" />
                <span>非官方社区实战教程 · Unofficial Community Guide</span>
                <span className="hidden rounded-full bg-fd-primary/15 px-2 py-0.5 font-mono text-[11px] text-fd-primary sm:inline-block">
                  Orca {ORCA_VERSION}
                </span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-fd-foreground sm:text-5xl sm:leading-[1.12]">
                {isZh ? (
                  <>
                    用隔离 Worktree 并行驾驭{' '}
                    <span className="text-fd-primary">多路 AI Coding Agent</span>
                  </>
                ) : (
                  <>
                    The Agent Development Environment for{' '}
                    <span className="text-fd-primary">Parallel Worktrees</span>
                  </>
                )}
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-fd-muted-foreground sm:text-lg">
                {isZh ? (
                  <>
                    Orca 是开源的{' '}
                    <strong className="font-semibold text-fd-foreground">
                      Agent 开发环境（ADE）
                    </strong>
                    ，让你在彼此隔离的 Git Worktree、Ghostty 风格终端与内置浏览器中同时运行{' '}
                    <span className="font-mono text-fd-foreground">
                      Claude Code / Codex / Gemini
                    </span>
                    。
                  </>
                ) : (
                  <>
                    Orca is an open-source{' '}
                    <strong className="font-semibold text-fd-foreground">
                      Agent Development Environment (ADE)
                    </strong>{' '}
                    that runs{' '}
                    <span className="font-mono text-fd-foreground">
                      Claude Code, Codex &amp; Gemini
                    </span>{' '}
                    side by side in isolated Git worktrees, split terminals, and scoped browsers.
                  </>
                )}
              </p>

              {/* Explicit BYO Subscription Notice */}
              <div className="mx-auto mt-4 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-fd-border bg-fd-card/80 px-3.5 py-2.5 text-left text-xs leading-relaxed text-fd-muted-foreground sm:items-center sm:text-center">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-fd-primary sm:mt-0" />
                <span>
                  {isZh
                    ? '自带订阅（BYO Subscription）：Orca 本身 MIT 开源免费，不内置也不转售模型额度——所有推理额度均来自你自己的 Claude / Codex / Gemini / GLM 账号。'
                    : 'Bring Your Own Subscription (BYO): Orca is MIT open-source and free — it does not include or resell model tokens; every agent uses your own CLI plans or API keys.'}
                </span>
              </div>

              {/* Hero CTAs */}
              <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link
                  href={`/${locale}/docs/getting-started/install-and-agents`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-fd-primary px-5 py-3 text-sm font-semibold text-fd-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                >
                  <Terminal className="size-4" />
                  <span>{isZh ? '15 分钟快速上手' : 'Start in 15 Min'}</span>
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={`/${locale}/docs/reference/cheatsheet-and-faq`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-fd-border bg-fd-card px-5 py-3 text-sm font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:bg-fd-accent"
                >
                  <AlertTriangle className="size-4 text-amber-500 dark:text-[#FCD34D]" />
                  <span>{isZh ? '避坑与速查' : 'Pitfalls & Cheat Sheet'}</span>
                </Link>
              </div>

              {/* Platform & Release Facts Strip */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] text-fd-muted-foreground">
                <span>macOS · Windows · Linux</span>
                <span aria-hidden="true">•</span>
                <span>MIT Open Source</span>
                <span aria-hidden="true">•</span>
                <span>
                  {isZh ? `文档同步更新 ${LAST_UPDATED}` : `Updated ${LAST_UPDATED}`}
                </span>
              </div>
            </div>

            {/* Live Workspace Simulator below hero fold */}
            <div className="mt-10 sm:mt-12">
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <div className="inline-flex items-center gap-2 font-mono text-xs text-fd-primary">
                  <GitBranch className="size-3.5" />
                  <span>
                    {isZh
                      ? '交互式工作区预览 · 点击左侧 Worktree 或切 Tab 体验隔离环境'
                      : 'Interactive Preview · Click worktrees & tabs to inspect isolation'}
                  </span>
                </div>
                <Link
                  href={`/${locale}/docs/core/worktrees-and-pitfalls`}
                  className="hidden items-center gap-1 font-mono text-xs text-fd-muted-foreground transition-colors hover:text-fd-primary sm:inline-flex"
                >
                  <span>{isZh ? 'Worktree 原理' : 'Worktree Deep Dive'}</span>
                  <ArrowRight className="size-3" />
                </Link>
              </div>
              <WorkspaceSimulator lang={locale} />
            </div>
          </div>
        </section>

        {/* Section 2: Three Learning Paths */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mb-8 max-w-2xl">
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
              <Layers className="size-3.5" />
              <span>{isZh ? '学习路径导航' : 'Learning Paths'}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
              {isZh
                ? '三条学习路径，按你的当前阶段直达'
                : 'Three Guided Paths by Experience Stage'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
              {isZh
                ? '全站 10 篇双语教程均采用「目标 → 前置 → 分步实操 → 常见避坑 → 检查清单」结构，可直接复制命令行与配置文件。'
                : 'All 10 bilingual guides follow a practical Goal → Prerequisites → Step-by-Step → Pitfalls → Checklist blueprint with copy-ready configs.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {learningPaths.map((path) => (
              <Link
                key={path.id}
                href={path.href}
                className="orca-card group flex flex-col justify-between p-6"
              >
                <div>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${TONE_BADGES[path.tone]}`}
                  >
                    {path.badge}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-fd-foreground group-hover:text-fd-primary">
                    {path.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                    {path.description}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-fd-border pt-4 text-xs text-fd-muted-foreground">
                    {path.topics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <CheckCircle2 className="size-3.5 shrink-0 text-fd-primary" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-fd-primary">
                  <span>{path.cta}</span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Section 3: Why ADE? Tool Comparison Strip */}
        <section className="border-y border-fd-border bg-fd-muted/35">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
                  <Terminal className="size-3.5" />
                  <span>{isZh ? '为什么需要 ADE' : 'Why an ADE'}</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
                  {isZh
                    ? 'Orca vs Cursor vs Conductor vs tmux + git worktree'
                    : 'Orca vs Cursor vs Conductor vs tmux + git worktree'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                  {isZh
                    ? 'ADE 不是替代你的编辑器或 CLI 模型，而是把“多分支隔离、多 Agent 调度、代码 Diff 批注、内置浏览器取样”整合到一个零锁定的开源工作台。'
                    : 'An ADE does not replace your models or editor — it unifies isolated worktrees, multi-CLI orchestration, inline diff review, and browser inspection.'}
                </p>
              </div>
              <Link
                href={`/${locale}/docs`}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-fd-primary hover:underline"
              >
                <span>
                  {isZh ? '查看第 1 篇完整对比' : 'Read full comparison in Docs'}
                </span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            {/* Mobile stacked comparison cards (< md) */}
            <div className="space-y-4 md:hidden">
              {comparisonRows.map((row) => (
                <div key={row.dimension} className="orca-card p-4">
                  <div className="mb-3 font-mono text-xs font-semibold text-fd-primary">
                    {row.dimension}
                  </div>
                  <dl className="space-y-2.5 text-xs">
                    <div className="rounded-lg border border-fd-primary/30 bg-fd-primary/8 p-2.5">
                      <dt className="font-semibold text-fd-foreground">Orca (ADE)</dt>
                      <dd className="mt-0.5 leading-relaxed text-fd-foreground">
                        {row.orca}
                      </dd>
                    </div>
                    <div className="px-1">
                      <dt className="font-medium text-fd-muted-foreground">Cursor</dt>
                      <dd className="mt-0.5 text-fd-foreground">{row.cursor}</dd>
                    </div>
                    <div className="px-1">
                      <dt className="font-medium text-fd-muted-foreground">Conductor</dt>
                      <dd className="mt-0.5 text-fd-foreground">{row.conductor}</dd>
                    </div>
                    <div className="px-1">
                      <dt className="font-mono font-medium text-fd-muted-foreground">
                        tmux + git worktree
                      </dt>
                      <dd className="mt-0.5 text-fd-foreground">{row.tmux}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            {/* Desktop comparison table (md+) */}
            <div className="hidden overflow-hidden rounded-xl border border-fd-border bg-fd-card md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-fd-border bg-fd-muted/60 text-xs font-semibold tracking-wide text-fd-muted-foreground uppercase">
                      <th className="w-40 px-4 py-3.5">
                        {isZh ? '对比维度' : 'Dimension'}
                      </th>
                      <th className="bg-fd-primary/10 px-4 py-3.5 text-fd-primary">
                        Orca (ADE)
                      </th>
                      <th className="px-4 py-3.5">Cursor</th>
                      <th className="px-4 py-3.5">Conductor</th>
                      <th className="px-4 py-3.5 font-mono">tmux + git worktree</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fd-border">
                    {comparisonRows.map((row) => (
                      <tr key={row.dimension} className="align-top">
                        <td className="px-4 py-3.5 font-medium text-fd-foreground">
                          {row.dimension}
                        </td>
                        <td className="bg-fd-primary/5 px-4 py-3.5 font-medium text-fd-foreground">
                          {row.orca}
                        </td>
                        <td className="px-4 py-3.5 text-fd-muted-foreground">
                          {row.cursor}
                        </td>
                        <td className="px-4 py-3.5 text-fd-muted-foreground">
                          {row.conductor}
                        </td>
                        <td className="px-4 py-3.5 text-fd-muted-foreground">
                          {row.tmux}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Conductor Migration Highlight Banner */}
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-fd-primary/25 bg-fd-card p-4 sm:flex-row sm:items-center">
              <div className="text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
                <strong className="font-semibold text-fd-foreground">
                  {isZh
                    ? '正在从 Conductor 迁移？'
                    : 'Migrating from Conductor?'}
                </strong>{' '}
                {isZh ? (
                  <>
                    Conductor Cloud 将于 2026 年 11 月 20 日关停（桌面端支持至 2027 年初）。Orca 可直接就地打开{' '}
                    <code className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-xs text-fd-foreground">
                      ~/conductor/workspaces/&lt;repo&gt;/&lt;name&gt;
                    </code>{' '}
                    并将 <code className="font-mono text-xs">conductor.json</code> 的 setup/archive 脚本平滑映射至 Orca。
                  </>
                ) : (
                  <>
                    Conductor Cloud shuts down Nov 20, 2026 (desktop EOL early 2027). Orca opens{' '}
                    <code className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-xs text-fd-foreground">
                      ~/conductor/workspaces/&lt;repo&gt;/&lt;name&gt;
                    </code>{' '}
                    in place and maps <code className="font-mono text-xs">conductor.json</code> setup/archive scripts directly.
                  </>
                )}
              </div>
              <Link
                href={`/${locale}/docs`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-fd-border bg-fd-muted/60 px-3 py-1.5 text-xs font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary"
              >
                <span>{isZh ? '迁移与对比详情' : 'Migration Details'}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Section 4: Interactive Highlight — Design Mode -> AI Diff Annotate */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
                <MousePointerClick className="size-3.5" />
                <span>
                  {isZh
                    ? '核心交互闭环 · 告别“盲猜提示词”'
                    : 'Interactive Closed Loop'}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
                {isZh
                  ? 'Design Mode 点选改界面 → AI Diff 逐行批注审阅'
                  : 'Design Mode Visual Edits → AI Diff Annotate Loop'}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                {isZh
                  ? '修 UI 再也不用截图贴进对话里靠文字描述位置；审代码也不用复制整段 Diff 回终端。用内置浏览器的 Design Mode 抓取真实 DOM/CSS，再用 Diff 批注精确指回代码行。'
                  : 'Stop describing CSS bugs in vague chat paragraphs or pasting git diffs manually. Capture exact DOM & styles in Design Mode, then review patches line-by-line with AI Diff Annotate.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                href={`/${locale}/docs/core/diff-and-review`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-fd-border bg-fd-card px-4 py-2.5 text-xs font-semibold text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary sm:text-sm"
              >
                <MessageSquareCode className="size-4 text-fd-primary" />
                <span>
                  {isZh ? 'AI Diff 批注详解' : 'Diff & AI Annotate Guide'}
                </span>
              </Link>
              <Link
                href={`/${locale}/docs/advanced/design-cli-and-bots`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-fd-primary px-4 py-2.5 text-xs font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90 sm:text-sm"
              >
                <span>
                  {isZh ? 'Design Mode 与 CLI 教程' : 'Design Mode & CLI Docs'}
                </span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {/* 2-step loop summary cards */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="orca-card p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-fd-primary">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-fd-primary/15">
                  1
                </span>
                <span>
                  {isZh
                    ? 'Design Mode：A 批注 / G 抓取 / D 涂鸦'
                    : 'Design Mode: [A] Annotate / [G] Grab / [D] Draw'}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                {isZh
                  ? '在每个 Worktree 专属的内置 Chromium 里直接点选按钮或卡片，自动把 Outer HTML、计算样式与源码位置注入 Agent 上下文，一击发送修复。'
                  : 'Click any component inside the worktree-scoped Chromium tab to inject Outer HTML, Computed CSS, and source map file paths straight into the agent prompt.'}
              </p>
            </div>

            <div className="orca-card p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-emerald-600 dark:text-[#34D399]">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-emerald-500/15">
                  2
                </span>
                <span>
                  {isZh
                    ? 'AI Diff Annotate：+ 或 c 键逐行批注打回'
                    : 'AI Diff Annotate: [+] or [c] Inline Review'}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                {isZh
                  ? 'Agent 改完后打开内置 Diff 视图，在行号槽点击 + 或按 c 键对单行/多行代码块添加修改意见，一键批量发回原 Agent 迭代至 Ready to PR。'
                  : 'Inspect the resulting patch in Orca’s Diff viewer, press c or click + on any line range to drop targeted feedback, and dispatch the batch back to the agent.'}
              </p>
            </div>
          </div>

          <DesignModeDemo lang={locale} />
        </section>

        {/* Section 5: Four Differentiated Pitfalls Preview */}
        <section className="border-t border-fd-border bg-fd-muted/35">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="mb-8 max-w-2xl">
              <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-xs font-medium tracking-wide text-amber-600 uppercase dark:text-[#FCD34D]">
                <AlertTriangle className="size-3.5" />
                <span>
                  {isZh
                    ? '社区实战避坑精华'
                    : 'What Official Docs Usually Skip'}
                </span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-fd-foreground sm:text-3xl">
                {isZh
                  ? '官方文档略过的 4 个真实深坑与解法'
                  : '4 Real-World Pitfalls Covered in Full'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                {isZh
                  ? '多 Agent 并行真正卡住开发者的从来不是“怎么点新建”，而是环境隔离、额度烧穿、国内网络握手与代码质量失控。'
                  : 'Teams rarely get stuck clicking "New Worktree" — they hit missing .env files, 3× quota burn, terminal proxy drops, and unreviewed diffs.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {pitfallCards.map((card) => (
                <div
                  key={card.id}
                  className="orca-card flex flex-col justify-between p-6"
                >
                  <div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${TONE_BADGES[card.tone]}`}
                    >
                      {card.tag}
                    </span>
                    <h3 className="mt-3.5 text-lg font-semibold tracking-tight text-fd-foreground">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                      {card.description}
                    </p>
                    <p className="mt-3 rounded-lg border border-fd-border bg-fd-muted/60 px-3 py-2 font-mono text-xs leading-relaxed text-fd-foreground">
                      {card.fixSummary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-fd-border pt-4">
                    {card.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-fd-primary hover:underline"
                      >
                        <span>{link.label}</span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Section 6: Footer */}
      <footer className="border-t border-fd-border bg-fd-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <OrcaLogo className="size-6 shrink-0" />
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh ? 'How to Use Orca · 社区实战教程' : 'How to Use Orca · Community Field Guide'}
              </span>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-fd-muted-foreground">
              {isZh
                ? '非官方社区指南 — 与 Stably AI / Orca 官方无隶属关系 · Unofficial community guide — not affiliated with Stably AI / Orca.'
                : 'Unofficial community guide — not affiliated with Stably AI / Orca.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-fd-muted-foreground">
            <a
              href={OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-fd-primary"
            >
              <span>orca.dev</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={UPSTREAM_ORCA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-fd-primary"
            >
              <span>stablyai/orca</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-fd-primary"
            >
              <span>uniqueann/how-to-use-orca</span>
              <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href={MIT_LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2 py-0.5 font-mono text-[11px] text-fd-foreground transition-colors hover:border-fd-primary/50"
            >
              <span>MIT License</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
