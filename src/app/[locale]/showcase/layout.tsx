import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const title = 'Style Atelier';
  const description =
    'Describe an occasion or share a look, and the Maison Papillon private stylist will cite pieces from the collection.';

  return {
    title,
    description,
    alternates: {
      canonical: '/en/showcase',
      languages: {
        ar: '/showcase',
        en: '/en/showcase',
      },
    },
    openGraph: {
      title,
      description,
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
    },
  };
}

export default async function ShowcaseLayout({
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
