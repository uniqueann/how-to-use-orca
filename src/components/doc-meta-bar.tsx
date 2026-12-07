import { BookOpen, Calendar, Clock, Compass, Sparkles } from 'lucide-react';
import { LearningProgressPill } from '@/components/learning-progress';
import { LAST_UPDATED, ORCA_VERSION } from '@/lib/site';

export type DocLevel = 'beginner' | 'daily' | 'advanced' | 'playbook' | 'reference';

export interface DocMetaBarProps {
  lang: 'zh' | 'en' | string;
  orcaVersion?: string;
  updatedAt?: string;
  readingTime?: string;
  level?: DocLevel;
}

const LEVEL_STYLES: Record<
  DocLevel,
  { zh: string; en: string; className: string }
> = {
  beginner: {
    zh: '入门指南',
    en: 'Beginner',
    className:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-[#34D399]/30 dark:bg-[#34D399]/10 dark:text-[#34D399]',
  },
  daily: {
    zh: '日常工作流',
    en: 'Daily Workflow',
    className:
      'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]',
  },
  advanced: {
    zh: '高阶技巧',
    en: 'Advanced',
    className:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-[#FCD34D]/30 dark:bg-[#FCD34D]/10 dark:text-[#FCD34D]',
  },
  playbook: {
    zh: '实战剧本',
    en: 'Playbook',
    className:
      'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-[#F43F5E]/30 dark:bg-[#F43F5E]/10 dark:text-[#F43F5E]',
  },
  reference: {
    zh: '命令速查',
    en: 'Reference',
    className:
      'border-slate-500/30 bg-slate-500/10 text-slate-700 dark:border-zinc-500/30 dark:bg-zinc-500/10 dark:text-zinc-300',
  },
};

export function DocMetaBar({
  lang,
  orcaVersion = ORCA_VERSION,
  updatedAt = LAST_UPDATED,
  readingTime,
  level,
}: DocMetaBarProps) {
  const isZh = lang === 'zh';
  const levelInfo = level ? LEVEL_STYLES[level] : undefined;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border border-fd-border bg-fd-card/70 px-3.5 py-2.5 text-xs text-fd-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-mono text-fd-foreground">
        <Compass className="size-3.5 text-fd-primary" />
        Orca {orcaVersion}
      </span>

      <span aria-hidden="true" className="text-fd-border">
        •
      </span>

      <span className="inline-flex items-center gap-1.5 font-mono">
        <Calendar className="size-3.5" />
        {isZh ? `更新于 ${updatedAt}` : `Updated ${updatedAt}`}
      </span>

      {readingTime ? (
        <>
          <span aria-hidden="true" className="text-fd-border">
            •
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" />
            {readingTime}
          </span>
        </>
      ) : null}

      {levelInfo ? (
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${levelInfo.className}`}
        >
          <BookOpen className="size-3" />
          {isZh ? levelInfo.zh : levelInfo.en}
        </span>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5 sm:ms-auto">
        <LearningProgressPill lang={isZh ? 'zh' : 'en'} />

        <span className="inline-flex items-center gap-1 rounded-full border border-fd-border bg-fd-secondary/60 px-2.5 py-0.5 font-medium text-fd-secondary-foreground">
          <Sparkles className="size-3 text-fd-primary" />
          {isZh ? '非官方社区教程' : 'Unofficial Community Guide'}
        </span>
      </div>
    </div>
  );
}
