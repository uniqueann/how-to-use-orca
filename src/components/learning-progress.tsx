'use client';

import Link from 'next/link';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { useLearningProgress } from '@/lib/progress';

export interface LearningProgressBannerProps {
  lang?: 'zh' | 'en';
}

export interface LearningProgressPillProps {
  lang?: 'zh' | 'en';
}

export function LearningProgressBanner({ lang }: LearningProgressBannerProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const { progress, completedCount, totalDocs, nextDoc, reset } =
    useLearningProgress();

  const percentage =
    totalDocs > 0 ? Math.round((completedCount / totalDocs) * 100) : 0;
  const isAllDone = completedCount >= totalDocs;
  const hasAnyActivity =
    completedCount > 0 || Object.keys(progress.checked).length > 0;

  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-fd-border bg-fd-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                isAllDone
                  ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:border-[#34D399]/35 dark:bg-[#34D399]/12 dark:text-[#34D399]'
                  : 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]'
              }`}
            >
              {isAllDone ? (
                <Trophy className="size-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="size-3.5 shrink-0" />
              )}
              <span>
                {isZh
                  ? `${completedCount} / ${totalDocs} 篇已通关`
                  : `${completedCount} / ${totalDocs} Guides Mastered`}
              </span>
            </span>

            <span className="font-mono text-xs text-fd-muted-foreground">
              {percentage}%
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground sm:text-sm">
            {isAllDone
              ? isZh
                ? `恭喜！你已打通全站 ${totalDocs} 篇 Orca 实战教程，可随时回查命令速查与排错手册。`
                : `All ${totalDocs} Orca field guides mastered! Jump to the Cheat Sheet anytime for quick commands.`
              : isZh
                ? '勾选每篇文末的实战检查清单，自动记录本机通关进度（保存在浏览器本地）。'
                : `Check off each guide’s closing checklist to track your local mastery across all ${totalDocs} docs.`}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {nextDoc ? (
            <Link
              href={`/${resolvedLang}${nextDoc.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-semibold text-fd-primary-foreground transition-opacity hover:opacity-90"
            >
              <span className="max-w-[190px] truncate sm:max-w-[240px]">
                {isZh
                  ? `继续：${nextDoc.zhTitle}`
                  : `Next: ${nextDoc.enTitle}`}
              </span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          ) : (
            <Link
              href={`/${resolvedLang}/docs/reference/cheatsheet-and-faq`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:border-[#34D399]/35 dark:bg-[#34D399]/12 dark:text-[#34D399]"
            >
              <span>{isZh ? '查看速查表' : 'Open Cheat Sheet'}</span>
              <ArrowRight className="size-3.5 shrink-0" />
            </Link>
          )}

          <button
            type="button"
            onClick={reset}
            disabled={!hasAnyActivity}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-fd-border bg-fd-muted/60 px-2.5 py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-fd-primary/40 hover:text-fd-foreground disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="size-3 shrink-0" />
            <span>{isZh ? '重置进度' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Animated mastery progress track */}
      <div
        role="progressbar"
        aria-label={isZh ? '教程通关进度' : 'Guide mastery progress'}
        aria-valuemin={0}
        aria-valuemax={totalDocs}
        aria-valuenow={completedCount}
        className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-fd-muted"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            isAllDone
              ? 'bg-emerald-500 dark:bg-[#34D399]'
              : 'bg-fd-primary'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function LearningProgressPill({ lang }: LearningProgressPillProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const { completedCount, totalDocs } = useLearningProgress();
  const isAllDone = completedCount >= totalDocs;
  const hasStarted = completedCount > 0;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors ${
        isAllDone
          ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:border-[#34D399]/35 dark:bg-[#34D399]/12 dark:text-[#34D399]'
          : hasStarted
            ? 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]'
            : 'border-fd-border bg-fd-muted/70 text-fd-muted-foreground'
      }`}
    >
      <CheckCircle2 className="size-3 shrink-0" />
      <span>
        {isZh
          ? `已通关 ${completedCount}/${totalDocs}`
          : `${completedCount}/${totalDocs} Mastered`}
      </span>
    </span>
  );
}
