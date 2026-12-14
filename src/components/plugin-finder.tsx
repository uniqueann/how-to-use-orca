'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  Activity,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  GitBranch,
  Globe,
  Palette,
  Puzzle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

export interface PluginFinderProps {
  lang?: 'zh' | 'en';
}

type CategoryId =
  | 'all'
  | 'cn-bridges'
  | 'usage-monitoring'
  | 'viewers-tools'
  | 'git-devops'
  | 'themes-icons';

type SourceFilter = 'all' | 'official' | 'community';

interface PluginEntry {
  slug: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  source: Exclude<SourceFilter, 'all'>;
  description: { zh: string; en: string };
}

const CATEGORIES: {
  id: CategoryId;
  label: { zh: string; en: string };
}[] = [
  { id: 'all', label: { zh: '全部精选', en: 'All Curated' } },
  { id: 'cn-bridges', label: { zh: '中文与群聊桥接', en: 'Chinese & Chat Bridges' } },
  { id: 'usage-monitoring', label: { zh: '额度与监控', en: 'Quotas & Monitoring' } },
  { id: 'viewers-tools', label: { zh: '查看器与效率', en: 'Viewers & Tools' } },
  { id: 'git-devops', label: { zh: 'Git、数据库与运维', en: 'Git, DB & DevOps' } },
  { id: 'themes-icons', label: { zh: '主题与图标', en: 'Themes & Icons' } },
];

const PLUGINS: readonly PluginEntry[] = [
  // cn-bridges (7, all community)
  {
    slug: 'jiaonang/orca-chinese',
    name: '简体中文',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: '简体中文界面语言包',
      en: 'Simplified Chinese UI language pack',
    },
  },
  {
    slug: 'ainlee/orca_zh-hant',
    name: '繁體中文（台灣）完整修補',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: '繁體中文（台灣）完整介面翻譯',
      en: 'Traditional Chinese (Taiwan) complete UI translation',
    },
  },
  {
    slug: 'yakwu/orca-feishu-bots',
    name: 'Feishu Bots',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: '飞书/Lark 自建机器人 WebSocket 桥接本地 Orca Bots',
      en: 'Bridge Feishu/Lark custom bots to local Orca Bots over WebSocket',
    },
  },
  {
    slug: 'loqiu/orca-wechat-bridge',
    name: '微信 ClawBot',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: '个人微信 1v1 对话桥接 Orca Bot',
      en: 'Bridge 1-on-1 personal WeChat chats to an Orca Bot',
    },
  },
  {
    slug: 'wqliang/orca-wecom-bridge',
    name: 'WeCom Bridge',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: '企业微信智能机器人双向桥接 Worktree',
      en: 'Two-way WeCom intelligent bot bridge to Orca worktrees',
    },
  },
  {
    slug: 'henryma96/orca-telegram-bridge',
    name: 'Telegram Bridge',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: 'Telegram 机器人双向消息桥接',
      en: 'Two-way Telegram bot message bridge',
    },
  },
  {
    slug: 'tornadodai/orca-bot-office',
    name: 'Bot Office',
    category: 'cn-bridges',
    source: 'community',
    description: {
      zh: '2.5D 办公室可视化 + 24 个 Bot 模板市场',
      en: '2.5D office visualization + marketplace for 24 Bot templates',
    },
  },

  // usage-monitoring (3, all community)
  {
    slug: 'dastyx-t/antigravity-quotas',
    name: 'Antigravity & Agent Quotas',
    category: 'usage-monitoring',
    source: 'community',
    description: {
      zh: '基于 agy /usage 的 5 小时与周额度追踪',
      en: '5-hour & weekly quota tracking powered by agy /usage',
    },
  },
  {
    slug: 'gaket/orca-quota-dashboard',
    name: 'Quota Dashboard',
    category: 'usage-monitoring',
    source: 'community',
    description: {
      zh: '本地额度、快照导入与私有 SSH 额度面板',
      en: 'Local quotas, snapshot import & private SSH quota dashboard',
    },
  },
  {
    slug: 'mswdev/orca-fleet-monitor',
    name: 'Fleet Monitor',
    category: 'usage-monitoring',
    source: 'community',
    description: {
      zh: '实时 CPU、单核负载与内存/Swap 压力监控',
      en: 'Live CPU, per-core load & memory/swap pressure monitor',
    },
  },

  // viewers-tools (6: 5 official, 1 community)
  {
    slug: 'stablyai/orca-plugins/orca-excalidraw',
    name: 'Excalidraw',
    category: 'viewers-tools',
    source: 'official',
    description: {
      zh: '在 Orca 内直接绘制与编辑 .excalidraw / .svg / .png',
      en: 'Draw & edit .excalidraw / .svg / .png diagrams right inside Orca',
    },
  },
  {
    slug: 'stablyai/orca-plugins/orca-sqlite-browser',
    name: 'SQLite Browser',
    category: 'viewers-tools',
    source: 'official',
    description: {
      zh: '直接浏览 SQLite 表、视图、索引与触发器',
      en: 'Inspect SQLite tables, views, indexes & triggers natively',
    },
  },
  {
    slug: 'stablyai/orca-plugins/orca-docx',
    name: 'Word Document Viewer',
    category: 'viewers-tools',
    source: 'official',
    description: {
      zh: '在 Orca 内阅读 .docx，支持搜索、修订与批注',
      en: 'Read .docx files in Orca with search, tracked changes & comments',
    },
  },
  {
    slug: 'stablyai/orca-plugins/orca-image-markup',
    name: 'Image Markup',
    category: 'viewers-tools',
    source: 'official',
    description: {
      zh: '图片标注：画笔、荧光笔、箭头、编号步骤与打码',
      en: 'Annotate images with pen, highlighter, arrows, numbered steps & redaction',
    },
  },
  {
    slug: 'vrwolf1004/orca-obsidian',
    name: 'Obsidian for Orca',
    category: 'viewers-tools',
    source: 'community',
    description: {
      zh: '在 Orca 侧边栏直接浏览阅读 Obsidian 知识库',
      en: 'Browse and read your Obsidian vault directly in the Orca sidebar',
    },
  },
  {
    slug: 'stablyai/orca-plugins/orca-runner',
    name: 'Orca Run',
    category: 'viewers-tools',
    source: 'official',
    description: {
      zh: '侧边栏离线小虎鲸跑酷摸鱼游戏',
      en: 'Offline sidebar orca runner mini-game while agents work',
    },
  },

  // git-devops (4, all community)
  {
    slug: 'serhii-f8/orca-docker',
    name: 'Docker',
    category: 'git-devops',
    source: 'community',
    description: {
      zh: '侧边栏管理 Docker Compose 项目与容器启停',
      en: 'Manage Docker Compose projects & container lifecycles in the sidebar',
    },
  },
  {
    slug: 'hlhr202/orca-kubernetes',
    name: 'Kubernetes',
    category: 'git-devops',
    source: 'community',
    description: {
      zh: '探索 K8s 集群、工作负载、日志、容器终端与端口转发',
      en: 'Explore K8s clusters, workloads, logs, exec shells & port-forwarding',
    },
  },
  {
    slug: 'oscarbotteri/orca-db-studio',
    name: 'DB Studio',
    category: 'git-devops',
    source: 'community',
    description: {
      zh: '读取 Worktree .env 连接并查询 PostgreSQL/MySQL/SQLite',
      en: 'Read worktree .env files to connect & query PostgreSQL/MySQL/SQLite',
    },
  },
  {
    slug: 'ky1ezer0/orca-git-graph',
    name: 'Git Graph',
    category: 'git-devops',
    source: 'community',
    description: {
      zh: '支持搜索、自动刷新与远程 fetch 的 Git 分支图',
      en: 'Git commit graph with search, auto-refresh & remote fetch',
    },
  },

  // themes-icons (3, all official)
  {
    slug: 'stablyai/orca-plugins/orca-catppuccin-theme',
    name: 'Catppuccin for Orca',
    category: 'themes-icons',
    source: 'official',
    description: {
      zh: 'Mocha/Macchiato/Frappé 暗色与 Latte 亮色主题',
      en: 'Mocha/Macchiato/Frappé dark themes & Latte light theme',
    },
  },
  {
    slug: 'stablyai/orca-plugins/orca-material-icons',
    name: 'Material Icon Theme',
    category: 'themes-icons',
    source: 'official',
    description: {
      zh: '覆盖 ~450 种文件类型的 Material 彩色图标',
      en: 'Colorful Material file icons covering ~450 file types',
    },
  },
  {
    slug: 'stablyai/orca-plugins/orca-tokyo-night-theme',
    name: 'Tokyo Night for Orca',
    category: 'themes-icons',
    source: 'official',
    description: {
      zh: 'Tokyo Night / Storm / Light 匹配代码与终端配色',
      en: 'Tokyo Night / Storm / Light palette matched across code & terminals',
    },
  },
] as const;

function CategoryGlyph({
  category,
}: {
  category: Exclude<CategoryId, 'all'>;
}) {
  if (category === 'cn-bridges') {
    return <Globe className="size-3.5 shrink-0 text-sky-600 dark:text-[#38BDF8]" />;
  }
  if (category === 'usage-monitoring') {
    return (
      <Activity className="size-3.5 shrink-0 text-amber-600 dark:text-[#FCD34D]" />
    );
  }
  if (category === 'viewers-tools') {
    return (
      <FileText className="size-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
    );
  }
  if (category === 'git-devops') {
    return <GitBranch className="size-3.5 shrink-0 text-sky-600 dark:text-[#7DD3FC]" />;
  }
  return <Palette className="size-3.5 shrink-0 text-amber-600 dark:text-[#FCD34D]" />;
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    if (typeof document !== 'undefined') {
      const el = document.createElement('textarea');
      el.value = value;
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

export function PluginFinder({ lang }: PluginFinderProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  const [category, setCategory] = useState<CategoryId>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [query, setQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const counts = useMemo(() => {
    const byCategory: Record<CategoryId, number> = {
      all: PLUGINS.length,
      'cn-bridges': 0,
      'usage-monitoring': 0,
      'viewers-tools': 0,
      'git-devops': 0,
      'themes-icons': 0,
    };
    let official = 0;
    let community = 0;

    for (const item of PLUGINS) {
      byCategory[item.category] += 1;
      if (item.source === 'official') official += 1;
      else community += 1;
    }

    return { byCategory, official, community };
  }, []);

  const filteredPlugins = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLUGINS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (!q) return true;

      const catLabel = CATEGORIES.find((c) => c.id === item.category);
      const haystack = [
        item.name,
        item.slug,
        item.description.zh,
        item.description.en,
        item.source,
        catLabel?.label.zh ?? '',
        catLabel?.label.en ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query, sourceFilter]);

  const handleCopy = async (slug: string) => {
    const url = `https://orca.dev/plugins/${slug}`;
    const ok = await copyText(url);
    if (!ok) return;
    setCopiedSlug(slug);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedSlug(null), 1600);
  };

  return (
    <div
      data-testid="plugin-finder"
      className="not-prose my-6 w-full max-w-full overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-lg shadow-slate-950/5 dark:bg-[#111217] dark:shadow-black/40"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-muted/50 px-4 py-3.5 dark:bg-[#0D0F14]">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/12 text-sky-600 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/12 dark:text-[#38BDF8]">
            <Puzzle className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fd-foreground">
                {isZh ? 'Orca 插件精选检索器' : 'Curated Orca Plugin Finder'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-sky-700 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]">
                <Sparkles className="size-3" />
                {isZh
                  ? `orca.dev/plugins 1000+ · 收录 ${PLUGINS.length} 精选`
                  : `1000+ on orca.dev/plugins · ${PLUGINS.length} Curated`}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-fd-muted-foreground">
              {isZh
                ? '安装入口：Settings → Plugins 粘贴仓库或点击卡片直达 orca.dev/plugins 查看详情'
                : 'Install via Settings → Plugins or open any card directly on orca.dev/plugins'}
            </p>
          </div>
        </div>

        <a
          href="https://orca.dev/plugins"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-fd-border bg-fd-card px-2.5 py-1.5 font-mono text-xs font-medium text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary"
        >
          <span>orca.dev/plugins</span>
          <ArrowUpRight className="size-3.5 text-fd-primary" />
        </a>
      </div>

      {/* Controls: Search + Source Filter + Category Pills */}
      <div className="space-y-3 border-b border-fd-border bg-fd-muted/30 p-3.5 dark:bg-[#0B0D12]">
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
                  ? '搜索插件名、slug 或用途（如 Feishu、Excalidraw、Docker、中文）...'
                  : 'Search plugin name, slug, or use case (e.g. Feishu, Excalidraw, Docker)...'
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

          {/* Official vs Community Filter Toggle */}
          <div
            role="group"
            aria-label={isZh ? '按来源筛选插件' : 'Filter plugins by source'}
            className="inline-flex shrink-0 flex-wrap items-center gap-1 rounded-lg border border-fd-border bg-fd-card p-1"
          >
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                sourceFilter === 'all'
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <span>{isZh ? `全部 (${PLUGINS.length})` : `All (${PLUGINS.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter('official')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                sourceFilter === 'official'
                  ? 'bg-emerald-600 text-white dark:bg-[#34D399] dark:text-zinc-950'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <ShieldCheck className="size-3.5 shrink-0" />
              <span>
                {isZh ? `官方 (${counts.official})` : `Official (${counts.official})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter('community')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                sourceFilter === 'community'
                  ? 'bg-sky-600 text-white dark:bg-[#38BDF8] dark:text-zinc-950'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              <Users className="size-3.5 shrink-0" />
              <span>
                {isZh
                  ? `社区 (${counts.community})`
                  : `Community (${counts.community})`}
              </span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-category={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-fd-primary bg-fd-primary/12 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]'
                    : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                }`}
              >
                <span>{isZh ? cat.label.zh : cat.label.en}</span>
                <span className="rounded-full bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                  {counts.byCategory[cat.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      <div className="p-3.5 sm:p-4">
        {filteredPlugins.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-fd-border py-10 text-center">
            <Puzzle className="size-6 text-fd-muted-foreground" />
            <p className="text-sm font-medium text-fd-foreground">
              {isZh ? '没有匹配的精选插件' : 'No matching curated plugins'}
            </p>
            <p className="text-xs text-fd-muted-foreground">
              {isZh
                ? '试试清空搜索词或切换回“全部”分类与来源'
                : 'Clear your search query or reset the category and source filters'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredPlugins.map((plugin) => {
              const pluginUrl = `https://orca.dev/plugins/${plugin.slug}`;
              const isCopied = copiedSlug === plugin.slug;
              const isOfficial = plugin.source === 'official';

              return (
                <div
                  key={plugin.slug}
                  data-plugin-card={plugin.slug}
                  className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-fd-border bg-fd-background/70 p-3.5 transition-colors hover:border-fd-primary/45 dark:bg-[#0B0C10]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <CategoryGlyph category={plugin.category} />
                        <span className="text-sm font-semibold text-fd-foreground">
                          {plugin.name}
                        </span>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                          isOfficial
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#34D399]/35 dark:bg-[#34D399]/10 dark:text-[#34D399]'
                            : 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-[#7DD3FC]'
                        }`}
                      >
                        {isOfficial ? (
                          <>
                            <ShieldCheck className="size-2.5 shrink-0" />
                            <span>
                              {isZh
                                ? '官方 · stablyai/orca-plugins'
                                : 'Official · stablyai/orca-plugins'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Users className="size-2.5 shrink-0" />
                            <span>{isZh ? '社区 Community' : 'Community'}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="mt-1.5 font-mono text-[11px] break-all text-fd-muted-foreground">
                      {plugin.slug}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">
                      {isZh ? plugin.description.zh : plugin.description.en}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-fd-border/70 pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(plugin.slug)}
                      title={
                        isZh
                          ? '复制插件链接以便在 Settings → Plugins 安装或分享'
                          : 'Copy plugin URL for Settings → Plugins or sharing'
                      }
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        isCopied
                          ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:border-[#34D399]/40 dark:bg-[#34D399]/15 dark:text-[#34D399]'
                          : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:border-fd-primary/40 hover:text-fd-foreground'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="size-3" />
                          <span>{isZh ? '已复制链接!' : 'Copied URL!'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" />
                          <span>
                            {isZh ? '复制安装链接' : 'Copy Install Hint'}
                          </span>
                        </>
                      )}
                    </button>

                    <a
                      href={pluginUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-700 transition-colors hover:bg-sky-500/15 dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/12 dark:text-[#7DD3FC] dark:hover:bg-[#38BDF8]/20"
                    >
                      <span>
                        {isZh ? '在 orca.dev 打开 →' : 'Open on orca.dev →'}
                      </span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
