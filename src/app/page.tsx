import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { OrcaLogo } from '@/components/orca-logo';
import { BASE_PATH } from '@/lib/site';

export default function RootEntryPage() {
  const redirectScript = `(function(){try{var l=(navigator.language||'zh').toLowerCase().indexOf('zh')===0?'zh':'en';var b=${JSON.stringify(BASE_PATH)};window.location.replace(b+'/'+l);}catch(e){}})();`;

  return (
    <main className="orca-hero-glow orca-grid-bg flex min-h-screen flex-1 flex-col items-center justify-center px-6 py-16">
      <script dangerouslySetInnerHTML={{ __html: redirectScript }} />

      <div className="orca-card w-full max-w-lg p-8 text-center">
        <div className="mb-4 inline-flex items-center justify-center rounded-2xl border border-fd-border bg-fd-secondary/60 p-3">
          <OrcaLogo className="size-10" />
        </div>

        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-fd-primary">
          Unofficial Community Guide · 非官方社区教程
        </p>
        <h1 className="mb-3 text-2xl font-semibold tracking-tight text-fd-foreground sm:text-3xl">
          How to Use Orca
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-fd-muted-foreground">
          正在为你匹配语言环境… 如果浏览器未自动跳转，请手动选择进入中文或英文教程。
          <br />
          Redirecting to your preferred language… Choose a track below if automatic redirect is disabled.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/zh"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-4 py-2.5 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
          >
            进入中文教程
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/en"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-fd-border bg-fd-secondary/70 px-4 py-2.5 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
          >
            Enter English Guide
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
