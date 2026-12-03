import { redirect } from '@/i18n/navigation';
import { setRequestLocale } from 'next-intl/server';
import ShowcaseClient from './showcase-client';

export default async function ShowcasePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (locale === 'ar') {
    redirect({ href: '/showcase', locale: 'en' });
  }
  return <ShowcaseClient />;
}
