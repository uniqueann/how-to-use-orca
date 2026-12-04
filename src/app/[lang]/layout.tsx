import { RootProvider } from 'fumadocs-ui/provider/next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { StaticSearchDialog } from '@/components/search-dialog';
import { i18n, provider } from '@/lib/i18n';

export const dynamicParams = false;

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export default async function LangLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;

  if (lang !== 'zh' && lang !== 'en') {
    notFound();
  }

  return (
    <RootProvider
      i18n={provider(lang)}
      theme={{ defaultTheme: 'dark', enableSystem: false }}
      search={{ SearchDialog: StaticSearchDialog }}
    >
      {children}
    </RootProvider>
  );
}
