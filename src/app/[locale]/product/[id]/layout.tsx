import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PRODUCTS, getLocalizedProduct } from '@/lib/products';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PRODUCTS.map((p) => ({ locale, id: p.id })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) {
    const t = await getTranslations({ locale, namespace: 'notFound' });
    return { title: t('title') };
  }

  const loc = locale === 'ar' ? 'ar' : 'en';
  const lp = getLocalizedProduct(product, loc);
  const path = locale === 'ar' ? `/product/${id}` : `/${locale}/product/${id}`;

  return {
    title: lp.name,
    description: lp.description,
    alternates: {
      canonical: path,
      languages: {
        ar: `/product/${id}`,
        en: `/en/product/${id}`,
      },
    },
    openGraph: {
      title: lp.name,
      description: lp.description,
      images: product.image ? [{ url: product.image }] : undefined,
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
    },
  };
}

export default async function ProductIdLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return children;
}
