'use client';

import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errors');
  const locale = useLocale();

  useEffect(() => {
    console.error('[RouteError]', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-16 text-center bg-background text-foreground">
      <p className="editorial-eyebrow text-accent mb-4">Maison Papillon</p>
      <h1 className="font-headline text-3xl md:text-5xl font-normal tracking-[-0.02em] text-primary mb-4">{t('title')}</h1>
      <p className="text-muted-foreground font-body text-sm md:text-base leading-relaxed max-w-md mb-10">
        {t('body')}
      </p>
      <div className="flex gap-3 flex-wrap justify-center">
        <Button
          onClick={reset}
          className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6"
        >
          {t('retry')}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            window.location.href = locale === 'ar' ? '/' : `/${locale}`;
          }}
          className="border-border text-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6"
        >
          {t('goHome')}
        </Button>
      </div>
      {process.env.NODE_ENV !== 'production' && (
        <pre className="mt-8 text-start text-xs bg-surface-container-low border border-border p-4 overflow-auto max-w-full font-mono text-muted-foreground">
          {error.message}
          {error.digest ? `\nDigest: ${error.digest}` : ''}
        </pre>
      )}
    </div>
  );
}
