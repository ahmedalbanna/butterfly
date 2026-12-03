'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ErrorBoundary } from '@/components/error-boundary';

export function LocalizedErrorBoundary({ children }: { children: React.ReactNode }) {
  const t = useTranslations('errors');
  const locale = useLocale();
  const homeHref = locale === 'ar' ? '/' : `/${locale}`;

  return (
    <ErrorBoundary
      labels={{
        eyebrow: 'Maison Papillon',
        title: t('title'),
        body: t('body'),
        reload: t('retry'),
        home: t('goHome'),
        homeHref,
      }}
    >
      {children}
    </ErrorBoundary>
  );
}
