import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'checkout' });
  const title = t('title');
  const description = t('subtitle');
  const path = locale === 'ar' ? '/checkout' : `/${locale}/checkout`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        ar: '/checkout',
        en: '/en/checkout',
      },
    },
    openGraph: {
      title,
      description,
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
    },
  };
}

export default async function CheckoutLayout({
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
