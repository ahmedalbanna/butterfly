'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

const KEY = 'maison-papillon_consent';

export function ConsentBanner() {
  const t = useTranslations('consent');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const accept = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ analytics: true, at: new Date().toISOString() }));
    } catch {}
    setVisible(false);
  };
  const decline = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ analytics: false, at: new Date().toISOString() }));
    } catch {}
    setVisible(false);
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-[90] bg-surface-container-lowest text-foreground border-t border-border px-4 md:px-8 py-4 md:py-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
      <p className="text-xs md:text-sm text-muted-foreground max-w-2xl font-body leading-relaxed">
        {t('body')}
      </p>
      <div className="flex gap-2 shrink-0">
        <Button variant="outline" onClick={decline} className="rounded-none border-border text-foreground hover:bg-surface-container-low uppercase text-[11px] tracking-[0.12em] font-semibold h-10 px-5">{t('decline')}</Button>
        <Button onClick={accept} className="rounded-none bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground uppercase text-[11px] tracking-[0.12em] font-semibold h-10 px-5">{t('accept')}</Button>
      </div>
    </div>
  );
}
