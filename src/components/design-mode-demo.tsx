'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  BoxSelect,
  Check,
  CheckCircle2,
  Code2,
  Globe,
  Loader2,
  MousePointer,
  Pencil,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';

export interface DesignModeDemoProps {
  lang?: 'zh' | 'en';
}

type ElementId = 'hero' | 'cta' | 'pro-card';
type DesignTool = 'annotate' | 'grab' | 'draw';

interface ElementSpec {
  id: ElementId;
  tagLabel: string;
  title: { zh: string; en: string };
  sourceMap: string;
  outerHtmlBefore: string;
  outerHtmlAfter: string;
  computedCssBefore: string[];
  computedCssAfter: string[];
  defaultPrompt: { zh: string; en: string };
  diffPatch: {
    file: string;
    removed: string;
    added: string;
    summary: { zh: string; en: string };
  };
}

const ELEMENT_SPECS: Record<ElementId, ElementSpec> = {
  hero: {
    id: 'hero',
    tagLabel: 'h1.hero-title',
    title: { zh: '主标题 Hero Headline', en: 'Hero Headline' },
    sourceMap: 'src/components/PricingHero.tsx:18',
    outerHtmlBefore:
      '<h1 class="text-lg font-semibold leading-none tracking-tight mt-0.5 mb-0.5">\n  Ship AI Workflows Without Branch Chaos\n</h1>',
    outerHtmlAfter:
      '<h1 class="text-xl font-semibold leading-snug tracking-tight mt-1 mb-2.5">\n  Ship AI Workflows Without Branch Chaos\n</h1>',
    computedCssBefore: [
      'line-height: 18px (1.0 — cramped)',
      'margin-bottom: 2px',
      'font-size: 18px',
    ],
    computedCssAfter: [
      'line-height: 27.5px (1.375 — balanced)',
      'margin-bottom: 10px',
      'font-size: 20px',
    ],
    defaultPrompt: {
      zh: '把主标题 line-height 调到 1.35 并增加下方间距，避免和副标题挤在一起。',
      en: 'Increase hero headline line-height to 1.35 and add bottom margin so it breathes above the subtitle.',
    },
    diffPatch: {
      file: 'src/components/PricingHero.tsx',
      removed: '- className="text-lg leading-none mt-0.5 mb-0.5"',
      added: '+ className="text-xl leading-snug mt-1 mb-2.5"',
      summary: {
        zh: '已修复主标题行高与下边距（+1 -1）',
        en: 'Fixed headline line-height & bottom spacing (+1 -1)',
      },
    },
  },
  cta: {
    id: 'cta',
    tagLabel: 'button.cta-primary',
    title: { zh: '主按钮 CTA Button', en: 'CTA Button' },
    sourceMap: 'src/components/PricingHero.tsx:31',
    outerHtmlBefore:
      '<button class="rounded-md bg-zinc-800/70 px-3 py-1.5 text-xs text-zinc-500">\n  Start Parallel Trial\n</button>',
    outerHtmlAfter:
      '<button class="rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm">\n  Start Parallel Trial\n</button>',
    computedCssBefore: [
      'color: rgb(113, 113, 122)',
      'background: rgba(39, 39, 42, 0.7)',
      'contrast: 1.9:1 (WCAG Fail)',
    ],
    computedCssAfter: [
      'color: rgb(9, 9, 11)',
      'background: rgb(56, 189, 248)',
      'contrast: 10.6:1 (WCAG AAA)',
    ],
    defaultPrompt: {
      zh: '这个 CTA 按钮文字和背景对比度太低，请改成高对比的冰川青主按钮并补足内边距。',
      en: 'CTA button contrast is too muted. Switch to high-contrast sky-cyan fill with crisp text and padding.',
    },
    diffPatch: {
      file: 'src/components/PricingHero.tsx',
      removed: '- className="bg-zinc-800/70 text-zinc-500 px-3 py-1.5"',
      added: '+ className="bg-sky-400 text-zinc-950 font-semibold px-4 py-2"',
      summary: {
        zh: '已将主按钮升级为高对比青色样式（+1 -1）',
        en: 'Upgraded CTA to high-contrast sky-cyan button (+1 -1)',
      },
    },
  },
  'pro-card': {
    id: 'pro-card',
    tagLabel: 'div.pro-plan-card',
    title: { zh: 'Pro 方案卡片', en: 'Pro Plan Card' },
    sourceMap: 'src/components/PricingCard.tsx:42',
    outerHtmlBefore:
      '<div class="relative rounded-md border pt-1.5 pb-5 px-2">\n  <span class="absolute -top-2 right-1 rotate-6">PRO</span>\n  ...\n</div>',
    outerHtmlAfter:
      '<div class="rounded-xl border border-sky-400/50 p-4 shadow-sm">\n  <div class="flex items-center justify-between">...<span>PRO</span></div>\n</div>',
    computedCssBefore: [
      'padding: 6px 8px 20px 8px (uneven)',
      'badge-position: absolute -top-2 rotate(6deg)',
      'gap: 4px',
    ],
    computedCssAfter: [
      'padding: 16px (uniform)',
      'badge-layout: inline-flex items-center',
      'gap: 10px',
    ],
    defaultPrompt: {
      zh: '修正 Pro 卡片错位旋转的 PRO 角标，并统一四边内边距为 16px。',
      en: 'Align the crooked PRO badge inside the card header and normalize card padding to uniform 16px.',
    },
    diffPatch: {
      file: 'src/components/PricingCard.tsx',
      removed: '- className="pt-1.5 pb-5 px-2" + absolute rotate-6 badge',
      added: '+ className="p-4 border-sky-400/50" + aligned header badge',
      summary: {
        zh: '已对齐 PRO 徽章并统一卡片内边距（+3 -2）',
        en: 'Aligned PRO badge & balanced card padding (+3 -2)',
      },
    },
  },
};

const ELEMENT_ORDER: ElementId[] = ['pro-card', 'cta', 'hero'];

export function DesignModeDemo({ lang }: DesignModeDemoProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [activeTool, setActiveTool] = useState<DesignTool>('annotate');
  const [selectedId, setSelectedId] = useState<ElementId>('pro-card');
  const [fixedMap, setFixedMap] = useState<Record<ElementId, boolean>>({
    hero: false,
    cta: false,
    'pro-card': false,
  });
  const [prompts, setPrompts] = useState<Record<ElementId, string | undefined>>({
    hero: undefined,
    cta: undefined,
    'pro-card': undefined,
  });
  const [isPatching, setIsPatching] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const spec = ELEMENT_SPECS[selectedId];
  const isSelectedFixed = fixedMap[selectedId];
  const fixedCount = ELEMENT_ORDER.filter((id) => fixedMap[id]).length;
  const activePrompt =
    prompts[selectedId] ?? (isZh ? spec.defaultPrompt.zh : spec.defaultPrompt.en);

  const handleSelectElement = (id: ElementId) => {
    setSelectedId(id);
  };

  const handleSendToAgent = () => {
    if (isPatching) return;
    setIsPatching(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFixedMap((prev) => ({ ...prev, [selectedId]: true }));
      setIsPatching(false);
    }, 520);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsPatching(false);
    setFixedMap({ hero: false, cta: false, 'pro-card': false });
    setPrompts({ hero: undefined, cta: undefined, 'pro-card': undefined });
    setActiveTool('annotate');
    setSelectedId('pro-card');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const targetTag = (e.target as HTMLElement | null)?.tagName;
    if (targetTag === 'TEXTAREA' || targetTag === 'INPUT') {
      if (e.key === 'Escape') {
        (e.target as HTMLElement).blur();
      }
      return;
    }
    const lower = e.key.toLowerCase();
    if (lower === 'a') setActiveTool('annotate');
    else if (lower === 'g') setActiveTool('grab');
    else if (lower === 'd') setActiveTool('draw');
    else if (e.key === 'Escape') setActiveTool('annotate');
  };

  const nextUnfixed = ELEMENT_ORDER.find((id) => !fixedMap[id] && id !== selectedId);

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-lg shadow-slate-950/5 focus:outline-none dark:shadow-black/40"
    >
      {/* Top Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/60 px-3.5 py-2.5 dark:bg-[#0D0F14]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#FF5F56]" />
            <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="size-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 rounded-md border border-fd-border bg-fd-card px-2.5 py-1 font-mono text-[11px] text-fd-foreground">
            <Globe className="size-3 shrink-0 text-fd-primary" />
            <span className="truncate">localhost:3003/pricing</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
              fixedCount === 3
                ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:border-[#34D399]/35 dark:bg-[#34D399]/12 dark:text-[#34D399]'
                : 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]'
            }`}
          >
            <Sparkles className="size-3" />
            {isZh ? `${fixedCount}/3 已修复` : `${fixedCount}/3 Fixed`}
          </span>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2 py-1 text-[11px] font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
          >
            <RotateCcw className="size-3" />
            {isZh ? '重置' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Built-in Chromium + Design Mode Tools */}
        <div className="flex flex-col border-b border-fd-border bg-fd-muted/25 p-3.5 lg:border-r lg:border-b-0 dark:bg-[#0B0C10]">
          {/* Browser Design Mode Toolbar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTool('annotate')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTool === 'annotate'
                    ? 'border-fd-primary bg-fd-primary/12 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]'
                    : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <MousePointer className="size-3" />
                Annotate
                <kbd className="rounded bg-fd-muted px-1 font-mono text-[10px]">A</kbd>
              </button>

              <button
                type="button"
                onClick={() => setActiveTool('grab')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTool === 'grab'
                    ? 'border-fd-primary bg-fd-primary/12 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]'
                    : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <BoxSelect className="size-3" />
                Grab
                <kbd className="rounded bg-fd-muted px-1 font-mono text-[10px]">G</kbd>
              </button>

              <button
                type="button"
                onClick={() => setActiveTool('draw')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTool === 'draw'
                    ? 'border-fd-primary bg-fd-primary/12 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]'
                    : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <Pencil className="size-3" />
                Draw
                <kbd className="rounded bg-fd-muted px-1 font-mono text-[10px]">D</kbd>
              </button>
            </div>

            <span className="font-mono text-[11px] text-fd-muted-foreground">
              Esc {isZh ? '退出' : 'exit'}
            </span>
          </div>

          {/* Quick Selection Pills (Mobile + Discovery friendly) */}
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'hero', zh: '1. 主标题', en: '1. Hero Headline' },
                { id: 'cta', zh: '2. CTA 按钮', en: '2. CTA Button' },
                { id: 'pro-card', zh: '3. Pro 卡片', en: '3. Pro Plan Card' },
              ] as const
            ).map((item) => {
              const isSelected = selectedId === item.id;
              const isDone = fixedMap[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectElement(item.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                    isSelected
                      ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                      : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  {isDone ? <Check className="size-3 text-emerald-400" /> : null}
                  {isZh ? item.zh : item.en}
                </button>
              );
            })}
          </div>

          {/* Mock Preview Page */}
          <div className="relative flex-1 rounded-xl border border-fd-border bg-white p-4 text-slate-900 shadow-inner dark:bg-[#111217] dark:text-zinc-100">
            {/* Hero Block */}
            <div className="mb-4 text-center">
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleSelectElement('hero')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectElement('hero');
                  }
                }}
                className={`relative mx-auto inline-block cursor-pointer rounded-md px-2 py-1 transition-all ${
                  selectedId === 'hero'
                    ? 'ring-2 ring-[#0284C7] ring-offset-2 ring-offset-white dark:ring-[#38BDF8] dark:ring-offset-[#111217]'
                    : 'hover:ring-1 hover:ring-sky-500/45'
                }`}
              >
                {selectedId === 'hero' ? (
                  <span className="absolute -top-5 left-0 z-10 rounded bg-[#0284C7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white dark:bg-[#38BDF8] dark:text-[#09090B]">
                    &lt;h1.hero-title&gt;
                    {activeTool === 'draw' ? ' [draw]' : activeTool === 'grab' ? ' [grab]' : ''}
                  </span>
                ) : null}

                {selectedId === 'hero' && activeTool === 'draw' ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded border-2 border-dashed border-amber-500 dark:border-[#FCD34D]"
                  />
                ) : null}

                <div
                  className={`font-semibold tracking-tight transition-all duration-300 ${
                    fixedMap.hero
                      ? 'mb-2.5 text-lg leading-snug text-slate-900 dark:text-white'
                      : 'mb-0.5 text-base leading-[0.95] text-slate-800 dark:text-zinc-200'
                  }`}
                >
                  {isZh
                    ? '告别分支冲突，并行调度 AI 编程'
                    : 'Ship AI Workflows Without Branch Chaos'}
                </div>
              </div>

              <p
                className={`mx-auto max-w-sm text-xs transition-all duration-300 ${
                  fixedMap.hero
                    ? 'leading-relaxed text-slate-600 dark:text-zinc-400'
                    : '-mt-0.5 text-[11px] leading-tight text-slate-500 dark:text-zinc-500'
                }`}
              >
                {isZh
                  ? '为每位 Agent 分配独立 Worktree 与浏览器实时预览'
                  : 'Isolated worktrees, live Chromium previews, and zero port conflicts.'}
              </p>

              {/* CTA Button */}
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => handleSelectElement('cta')}
                  className={`relative cursor-pointer transition-all duration-300 ${
                    fixedMap.cta
                      ? 'rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-500/25 hover:opacity-95 dark:bg-[#38BDF8] dark:text-[#09090B]'
                      : 'rounded-md border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-normal text-slate-400 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-500'
                  } ${
                    selectedId === 'cta'
                      ? 'ring-2 ring-[#0284C7] ring-offset-2 ring-offset-white dark:ring-[#38BDF8] dark:ring-offset-[#111217]'
                      : 'hover:ring-1 hover:ring-sky-500/45'
                  }`}
                >
                  {selectedId === 'cta' ? (
                    <span className="absolute -top-5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded bg-[#0284C7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white dark:bg-[#38BDF8] dark:text-[#09090B]">
                      &lt;button.cta-primary&gt;
                      {activeTool === 'draw' ? ' [draw]' : activeTool === 'grab' ? ' [grab]' : ''}
                    </span>
                  ) : null}

                  {selectedId === 'cta' && activeTool === 'draw' ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1.5 rounded-lg border-2 border-dashed border-amber-500 dark:border-[#FCD34D]"
                    />
                  ) : null}

                  {isZh ? '立即开启并行开发' : 'Start Parallel Trial'}
                </button>
              </div>
            </div>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Free Card (Static reference) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-[#16181F]">
                <div className="mb-1 text-xs font-semibold text-slate-700 dark:text-zinc-200">
                  {isZh ? '本地基础版' : 'Starter'}
                </div>
                <div className="mb-2 font-mono text-lg font-bold text-slate-900 dark:text-white">
                  $0
                </div>
                <ul className="space-y-1 text-[11px] text-slate-500 dark:text-zinc-400">
                  <li>• BYO Claude / Codex / Gemini</li>
                  <li>• {isZh ? 'MIT 开源桌面端' : 'MIT open-source desktop'}</li>
                </ul>
              </div>

              {/* Pro Plan Card (Selectable Target #3) */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleSelectElement('pro-card')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectElement('pro-card');
                  }
                }}
                className={`relative cursor-pointer text-left transition-all duration-300 ${
                  fixedMap['pro-card']
                    ? 'rounded-xl border border-sky-500/45 bg-sky-50/50 p-4 shadow-sm dark:border-[#38BDF8]/45 dark:bg-[#38BDF8]/8'
                    : 'rounded-md border border-slate-200 bg-slate-50/60 pt-1.5 pr-2 pb-5 pl-2 dark:border-zinc-800 dark:bg-[#16181F]'
                } ${
                  selectedId === 'pro-card'
                    ? 'ring-2 ring-[#0284C7] ring-offset-2 ring-offset-white dark:ring-[#38BDF8] dark:ring-offset-[#111217]'
                    : 'hover:ring-1 hover:ring-sky-500/45'
                }`}
              >
                {selectedId === 'pro-card' ? (
                  <span className="absolute -top-5 left-2 z-10 rounded bg-[#0284C7] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white dark:bg-[#38BDF8] dark:text-[#09090B]">
                    &lt;div.pro-plan-card&gt;
                    {activeTool === 'draw' ? ' [draw]' : activeTool === 'grab' ? ' [grab]' : ''}
                  </span>
                ) : null}

                {selectedId === 'pro-card' && activeTool === 'draw' ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-1 rounded-xl border-2 border-dashed border-amber-500 dark:border-[#FCD34D]"
                  />
                ) : null}

                {fixedMap['pro-card'] ? (
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {isZh ? '团队并行 Pro' : 'Team Pro'}
                    </span>
                    <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:bg-[#38BDF8]/20 dark:text-[#7DD3FC]">
                      PRO
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="absolute -top-1.5 right-1 rotate-6 rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:bg-[#FCD34D]/20 dark:text-[#FCD34D]">
                      PRO
                    </span>
                    <div className="mb-0.5 text-xs font-semibold text-slate-700 dark:text-zinc-200">
                      {isZh ? '团队并行 Pro' : 'Team Pro'}
                    </div>
                  </>
                )}

                <div
                  className={`font-mono font-bold text-slate-900 dark:text-white ${
                    fixedMap['pro-card'] ? 'mb-2 text-lg' : 'mb-1 text-base'
                  }`}
                >
                  $20<span className="text-[11px] font-normal text-slate-500">/mo</span>
                </div>
                <ul
                  className={`text-[11px] text-slate-600 dark:text-zinc-400 ${
                    fixedMap['pro-card'] ? 'space-y-1.5' : 'space-y-0.5'
                  }`}
                >
                  <li>• {isZh ? '远程 SSH 与移动审批' : 'Remote SSH & Mobile review'}</li>
                  <li>• {isZh ? 'Bots 自动化流水线' : 'Orca Bots & Automations'}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Captured DOM/CSS Context + Agent Chat */}
        <div className="flex min-w-0 flex-col justify-between gap-3 bg-fd-card p-3.5 dark:bg-[#111217]">
          <div className="space-y-3">
            {/* Captured Context Card */}
            <div className="rounded-lg border border-fd-border bg-fd-muted/40 p-3 dark:bg-[#16181F]">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fd-foreground">
                  <Code2 className="size-3.5 text-fd-primary" />
                  {isZh ? spec.title.zh : spec.title.en}
                </span>
                <span className="rounded border border-fd-border bg-fd-card px-2 py-0.5 font-mono text-[11px] text-fd-primary">
                  {spec.sourceMap}
                </span>
              </div>

              <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[10px]">
                <span className="rounded bg-sky-500/12 px-1.5 py-0.5 font-mono text-sky-700 dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]">
                  {activeTool === 'annotate'
                    ? 'Mode: Annotate'
                    : activeTool === 'grab'
                      ? 'Mode: Grabbed HTML+CSS'
                      : 'Mode: Draw + Screenshot'}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono ${
                    isSelectedFixed
                      ? 'bg-emerald-500/12 text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]'
                      : 'bg-amber-500/12 text-amber-700 dark:bg-[#FCD34D]/15 dark:text-[#FCD34D]'
                  }`}
                >
                  {isSelectedFixed
                    ? isZh
                      ? '状态：已修复'
                      : 'Status: Fixed'
                    : isZh
                      ? '状态：待修复'
                      : 'Status: Needs Fix'}
                </span>
              </div>

              <div className="mb-2">
                <div className="mb-1 text-[10px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
                  Outer HTML
                </div>
                <pre className="overflow-x-auto rounded-md border border-fd-border bg-fd-background p-2 font-mono text-[11px] leading-relaxed text-fd-foreground">
                  <code>
                    {isSelectedFixed ? spec.outerHtmlAfter : spec.outerHtmlBefore}
                  </code>
                </pre>
              </div>

              <div>
                <div className="mb-1 text-[10px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
                  Computed CSS
                </div>
                <div className="space-y-0.5 rounded-md border border-fd-border bg-fd-background p-2 font-mono text-[11px]">
                  {(isSelectedFixed ? spec.computedCssAfter : spec.computedCssBefore).map(
                    (rule) => (
                      <div
                        key={rule}
                        className={
                          isSelectedFixed
                            ? 'text-emerald-700 dark:text-[#34D399]'
                            : 'text-rose-700 dark:text-[#FDA4AF]'
                        }
                      >
                        {rule}
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>

            {/* Agent Chat & Prompt Box */}
            <div className="rounded-lg border border-fd-border bg-fd-muted/30 p-3 dark:bg-[#16181F]">
              <label
                htmlFor="design-mode-prompt"
                className="mb-1.5 block text-xs font-semibold text-fd-foreground"
              >
                {isZh
                  ? 'Agent 修改指令（自动附带 DOM + Source Map）'
                  : 'Agent Instruction (with DOM + Source Map)'}
              </label>
              <textarea
                id="design-mode-prompt"
                rows={2}
                value={activePrompt}
                onChange={(e) =>
                  setPrompts((prev) => ({
                    ...prev,
                    [selectedId]: e.target.value,
                  }))
                }
                className="mb-2.5 w-full rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs text-fd-foreground focus:border-fd-primary focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                {nextUnfixed ? (
                  <button
                    type="button"
                    onClick={() => handleSelectElement(nextUnfixed)}
                    className="cursor-pointer text-[11px] font-medium text-fd-primary hover:underline"
                  >
                    {isZh
                      ? `跳到下一个待修元素 (${ELEMENT_SPECS[nextUnfixed].title.zh}) →`
                      : `Next broken element (${ELEMENT_SPECS[nextUnfixed].title.en}) →`}
                  </button>
                ) : (
                  <span className="text-[11px] text-fd-muted-foreground">
                    {fixedCount === 3
                      ? isZh
                        ? '3 处 UI 问题全部修复完成！'
                        : 'All 3 UI issues fixed!'
                      : isZh
                        ? '点击左侧页面元素也可切换目标'
                        : 'Click any preview element on the left'}
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleSendToAgent}
                  disabled={isPatching}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
                >
                  {isPatching ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      {isZh ? '正在修改源码...' : 'Applying patch...'}
                    </>
                  ) : (
                    <>
                      <Send className="size-3.5" />
                      {isSelectedFixed
                        ? isZh
                          ? '重新应用给 Agent'
                          : 'Re-send to Agent'
                        : isZh
                          ? 'Send to Agent'
                          : 'Send to Agent'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Diff Summary Output when Fixed */}
          {isSelectedFixed ? (
            <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/8 p-3 text-xs dark:border-[#34D399]/35 dark:bg-[#34D399]/10">
              <div className="mb-1.5 flex items-center justify-between gap-2 font-semibold text-emerald-700 dark:text-[#34D399]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5" />
                  {isZh ? 'Fixed · ' : 'Fixed · '}
                  {isZh ? spec.diffPatch.summary.zh : spec.diffPatch.summary.en}
                </span>
                <span className="font-mono text-[11px] opacity-85">
                  {spec.diffPatch.file}
                </span>
              </div>
              <div className="space-y-0.5 overflow-x-auto rounded bg-fd-background/90 p-2 font-mono text-[11px]">
                <div className="text-rose-700 dark:text-[#FDA4AF]">{spec.diffPatch.removed}</div>
                <div className="text-emerald-700 dark:text-[#6EE7B7]">{spec.diffPatch.added}</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
