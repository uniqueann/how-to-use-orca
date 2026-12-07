'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  GitFork,
  Layers,
  MessageSquareCode,
  MousePointerClick,
} from 'lucide-react';
import type { LandingLocale } from '@/components/landing/landing-data';

export interface InteractiveShowcaseProps {
  lang: LandingLocale;
  designDemo: ReactNode;
  chatDemo: ReactNode;
}

type ShowcaseView = 'all' | 'design' | 'chat';

export function InteractiveShowcase({
  lang,
  designDemo,
  chatDemo,
}: InteractiveShowcaseProps) {
  const isZh = lang === 'zh';
  const [view, setView] = useState<ShowcaseView>('all');

  const tabs: Array<{ id: ShowcaseView; label: string }> = [
    {
      id: 'all',
      label: isZh ? '全部交互演示 (2)' : 'All Demos (2)',
    },
    {
      id: 'design',
      label: isZh ? '01 · Design Mode 改 UI' : '01 · Design Mode UI Loop',
    },
    {
      id: 'chat',
      label: isZh
        ? '02 · Chat 批注、分叉与回滚'
        : '02 · Chat Annotate, Fork & Rewind',
    },
  ];

  const showDesign = view === 'all' || view === 'design';
  const showChat = view === 'all' || view === 'chat';

  return (
    <div className="space-y-8">
      {/* Crisp filter strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={isZh ? '交互演示切换' : 'Interactive demo switcher'}
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-fd-border bg-fd-muted/50 p-1"
        >
          {tabs.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-fd-card text-fd-foreground shadow-xs'
                    : 'text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                {tab.id === 'all' ? (
                  <Layers className="size-3.5 text-fd-primary" />
                ) : tab.id === 'design' ? (
                  <MousePointerClick className="size-3.5 text-fd-primary" />
                ) : (
                  <GitFork className="size-3.5 text-emerald-600 dark:text-[#34D399]" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] text-fd-muted-foreground">
          {isZh
            ? '纯前端交互沙盒 · 可直接点击体验工作流'
            : 'Live client sandbox — click directly to test each loop'}
        </span>
      </div>

      {/* Demo 01: Design Mode */}
      {showDesign ? (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fd-primary/30 bg-fd-primary/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-fd-primary">
                01 · Design Mode
              </span>
              <span className="text-xs text-fd-muted-foreground sm:text-sm">
                {isZh
                  ? '点选预览组件抓取 DOM / Computed CSS / Source Map，直发 Agent 生成精确补丁'
                  : 'Click preview elements to capture DOM, Computed CSS & Source Map into the agent prompt'}
              </span>
            </div>
            <Link
              href={`/${lang}/docs/advanced/design-cli-and-bots`}
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-fd-primary hover:underline"
            >
              <span>
                {isZh ? 'Design Mode 与 CLI 教程' : 'Design Mode & CLI Guide'}
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {designDemo}
        </div>
      ) : null}

      {/* Demo 02: Chat Annotate, Fork & Rewind */}
      {showChat ? (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:border-[#34D399]/30 dark:bg-[#34D399]/10 dark:text-[#34D399]">
                02 · Chat Annotate, Fork &amp; Rewind
              </span>
              <span className="text-xs text-fd-muted-foreground sm:text-sm">
                {isZh
                  ? '在原生 Chat 中对截图钉选/框选批注、按节点分叉试错或一键回滚对话与文件'
                  : 'Annotate images inline in Chat (Pin/Box), fork alternative paths, or rewind chat + files to any checkpoint'}
              </span>
            </div>
            <Link
              href={`/${lang}/docs/core/diff-and-review`}
              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-emerald-700 hover:underline dark:text-[#34D399]"
            >
              <MessageSquareCode className="size-3.5" />
              <span>
                {isZh ? 'Diff 批注与多仓 PR 闭环' : 'Diff Annotate & PR Review'}
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {chatDemo}
        </div>
      ) : null}
    </div>
  );
}
