'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, Search, X } from 'lucide-react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { OrcaLogo } from '@/components/orca-logo';
import { OFFICIAL_URL, ORCA_VERSION, REPO_URL } from '@/lib/site';

export interface LandingNavbarProps {
  lang: 'zh' | 'en';
}

function GitHubIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function LandingNavbar({ lang }: LandingNavbarProps) {
  const isZh = lang === 'zh';
  const { setOpenSearch } = useSearchContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    {
      href: `/${lang}/docs`,
      label: isZh ? '教程' : 'Docs',
      desktopClass: 'inline-flex',
    },
    {
      href: `/${lang}/docs/core/orca-yaml-and-multirepo`,
      label: isZh ? '配置生成器' : 'Config Builder',
      desktopClass: 'inline-flex',
    },
    {
      href: `/${lang}/docs/reference/whats-new`,
      label: isZh ? '更新雷达' : "What's New",
      desktopClass: 'inline-flex',
    },
    {
      href: `/${lang}/docs/recipes/real-world-playbooks`,
      label: isZh ? '实战剧本' : 'Playbooks',
      desktopClass: 'hidden xl:inline-flex',
    },
    {
      href: `/${lang}/docs/reference/cheatsheet-and-faq`,
      label: isZh ? '速查表' : 'Cheat Sheet',
      desktopClass: 'hidden xl:inline-flex',
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-fd-border bg-fd-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-3 sm:px-6">
        {/* Brand + primary links */}
        <div className="flex shrink-0 items-center gap-2.5 lg:gap-4">
          <Link
            href={`/${lang}`}
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold tracking-tight text-fd-foreground transition-opacity hover:opacity-90 sm:gap-2"
          >
            <OrcaLogo className="size-6 shrink-0 sm:size-7" />
            <span className="whitespace-nowrap text-[13px] sm:text-sm">
              {isZh ? 'Orca 实战指南' : 'Orca Field Guide'}
            </span>
            <span className="hidden items-center rounded-md border border-fd-primary/30 bg-fd-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-primary lg:inline-flex">
              v{ORCA_VERSION}
            </span>
          </Link>

          <nav
            aria-label={isZh ? '主导航' : 'Primary Navigation'}
            className="hidden shrink-0 items-center gap-0.5 md:flex"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${item.desktopClass} whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-foreground lg:px-2.5 lg:text-[13px]`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Utility actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* Interactive Search trigger (⌘K) */}
          <button
            type="button"
            onClick={() => setOpenSearch(true)}
            title={isZh ? '搜索教程与命令 (⌘K)' : 'Search guides & commands (⌘K)'}
            aria-label={isZh ? '搜索教程与命令' : 'Search guides and commands'}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-fd-border bg-fd-card/85 px-2 text-xs text-fd-muted-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-foreground sm:h-9 lg:px-2.5"
          >
            <Search className="size-3.5 shrink-0 text-fd-primary" />
            <kbd className="hidden rounded border border-fd-border bg-fd-muted px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground lg:inline-block">
              ⌘K
            </kbd>
          </button>

          {/* Language Toggle: compact on mobile, segmented on sm+ */}
          <Link
            href={isZh ? '/en' : '/zh'}
            aria-label={isZh ? 'Switch to English' : '切换至简体中文'}
            className="inline-flex h-8 items-center justify-center rounded-lg border border-fd-border bg-fd-card/85 px-2 font-mono text-xs font-medium text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary sm:hidden"
          >
            {isZh ? 'EN' : '中文'}
          </Link>

          <div
            role="group"
            aria-label={isZh ? '语言切换' : 'Language switcher'}
            className="hidden h-9 items-center rounded-lg border border-fd-border bg-fd-card/85 p-0.5 text-xs sm:inline-flex"
          >
            <Link
              href="/zh"
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                isZh
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              中文
            </Link>
            <Link
              href="/en"
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                !isZh
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              EN
            </Link>
          </div>

          {/* Theme Toggle */}
          <ThemeSwitch
            mode="light-dark"
            className="border-fd-border bg-fd-card/85"
          />

          {/* GitHub repo icon link */}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isZh ? 'GitHub 仓库' : 'GitHub repository'}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-fd-border bg-fd-card/85 text-fd-muted-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-foreground sm:size-9"
          >
            <GitHubIcon className="size-4" />
          </a>

          {/* Official orca.dev link */}
          <a
            href={OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1 rounded-lg border border-fd-border bg-fd-card/85 px-2.5 font-mono text-xs font-medium text-fd-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-primary lg:inline-flex"
          >
            <span>orca.dev</span>
            <ArrowUpRight className="size-3.5 text-fd-primary" />
          </a>

          {/* Mobile / Tablet menu button (visible whenever any nav link/badge hides below xl) */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={isZh ? '展开导航菜单' : 'Toggle navigation menu'}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-fd-border bg-fd-card/85 text-fd-muted-foreground transition-colors hover:text-fd-foreground sm:size-9 xl:hidden"
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible mobile / tablet nav */}
      {mobileOpen ? (
        <div className="border-t border-fd-border bg-fd-background/95 px-4 py-3 xl:hidden">
          <div className="mb-2 flex items-center justify-between px-3 py-1 text-xs text-fd-muted-foreground lg:hidden">
            <span>{isZh ? '同步 Orca 版本' : 'Synced Orca Release'}</span>
            <span className="rounded-md border border-fd-primary/30 bg-fd-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-fd-primary">
              v{ORCA_VERSION}
            </span>
          </div>
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
              >
                {item.label}
              </Link>
            ))}
            <a
              href={OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-between rounded-lg border border-fd-border bg-fd-card px-3 py-2 font-mono text-xs font-medium text-fd-foreground lg:hidden"
            >
              <span>{isZh ? 'Orca 官网 (orca.dev)' : 'Official Site (orca.dev)'}</span>
              <ArrowUpRight className="size-3.5 text-fd-primary" />
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
