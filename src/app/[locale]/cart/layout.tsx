import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'cart' });
  const title = t('title');
  const description = t('shippingNote');
  const path = locale === 'ar' ? '/cart' : `/${locale}/cart`;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        ar: '/cart',
        en: '/en/cart',
      },
    },
    openGraph: {
      title,
      description,
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
    },
  };
}

export default async function CartLayout({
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
