import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'shop' });
  const title = t('title');
  const description = t('subtitle');
  const path = locale === 'ar' ? '/shop' : `/${locale}/shop`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        ar: '/shop',
        en: '/en/shop',
      },
    },
    openGraph: {
      title,
      description,
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
    },
  };
}

export default async function ShopLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return children;
}
