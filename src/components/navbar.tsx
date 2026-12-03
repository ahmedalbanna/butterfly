'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

export function Navbar() {
  const locale = useLocale();
  const t = useTranslations('nav');
  const pathname = usePathname();
  const otherLocale = locale === 'ar' ? 'en' : 'ar';

  return (
    <nav aria-label={t('primary')} className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-sm hairline-b border-border">
      <div className="mx-auto max-w-maison px-4 md:px-8 h-20 flex items-center justify-between">
        <div className="w-16" aria-hidden="true" />
        <Link href="/" aria-label="Maison Papillon" className="flex flex-col items-center gap-0.5 group">
          <span className="font-headline text-2xl md:text-3xl font-medium tracking-tight text-primary transition-colors duration-state ease-state group-hover:text-accent">
            Maison Papillon
          </span>
          <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground">
            Paris
          </span>
        </Link>
        <Link
          href={pathname}
          locale={otherLocale}
          aria-label={t('language')}
          className="w-16 text-end font-mono text-[11px] tracking-[0.12em] uppercase text-muted-foreground hover:text-accent transition-colors duration-state ease-state"
        >
          {locale === 'ar' ? t('switchToEnglish') : t('switchToArabic')}
        </Link>
      </div>
    </nav>
  );
}
