import type { Metadata } from 'next';
import '../globals.css';
import { CartProvider } from '@/context/cart-context';
import { VoiceCallProvider } from '@/context/voice-call-context';
import { ChatProvider } from '@/context/chat-context';
import { AuthProvider } from '@/context/auth-context';
import { Toaster } from '@/components/ui/toaster';
import { VoiceCallOverlay } from '@/components/voice-call-overlay';
import { ChatOverlay } from '@/components/chat-overlay';
import { LocalizedErrorBoundary } from '@/components/localized-error-boundary';
import { ConsentBanner } from '@/components/consent-banner';
import { OrganizationJsonLd } from '@/components/json-ld';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';

// Fonts are provided via CSS variable fallbacks in globals.css for offline-safe builds.

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'metadata' });

  return {
    title: {
      default: t('defaultTitle'),
      template: t('titleTemplate'),
    },
    description: t('description'),
    metadataBase: new URL('https://maisonpapillon.example.com'),
    openGraph: {
      title: t('defaultTitle'),
      description: t('description'),
      type: 'website',
      locale: locale === 'ar' ? 'ar_AR' : 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('defaultTitle'),
      description: t('description'),
    },
    robots: { index: true, follow: true },
    alternates: {
      languages: {
        ar: '/',
        en: '/en',
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();
  const tMeta = await getTranslations({ locale, namespace: "metadata" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className=""
      suppressHydrationWarning
    >
      <body className="font-body antialiased min-h-screen bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[200] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:uppercase focus:tracking-[0.12em]"
        >
          {tCommon("skipToMain")}
        </a>
        <NextIntlClientProvider messages={messages}>
          <LocalizedErrorBoundary>
            <AuthProvider>
              <ChatProvider>
                <VoiceCallProvider>
                  <CartProvider>
                    <div id="main-content" tabIndex={-1} className="outline-none">
                      {children}
                    </div>
                    <VoiceCallOverlay />
                    <ChatOverlay />
                    <Toaster />
                    <ConsentBanner />
                    <OrganizationJsonLd locale={locale} description={tMeta("description")} />
                  </CartProvider>
                </VoiceCallProvider>
              </ChatProvider>
            </AuthProvider>
          </LocalizedErrorBoundary>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
