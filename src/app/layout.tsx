import type {Metadata} from 'next';
import { Playfair_Display, Raleway, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';
import {CartProvider} from '@/context/cart-context';
import {VoiceCallProvider} from '@/context/voice-call-context';
import {ChatProvider} from '@/context/chat-context';
import {AuthProvider} from '@/context/auth-context';
import {Toaster} from '@/components/ui/toaster';
import {VoiceCallOverlay} from '@/components/voice-call-overlay';
import {ChatOverlay} from '@/components/chat-overlay';
import {ErrorBoundary} from '@/components/error-boundary';
import {ConsentBanner} from '@/components/consent-banner';
import {OrganizationJsonLd} from '@/components/json-ld';

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
});

const raleway = Raleway({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-raleway',
});

const splineMono = Spline_Sans_Mono({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600'],
  variable: '--font-spline-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'Maison Papillon | Fine Jewelry, Leather, Horology & Eyewear',
    template: '%s | Maison Papillon',
  },
  description: 'Quiet Parisian craftsmanship and architectural restraint. Fine jewelry, sculpted leather goods, and heirloom horology & eyewear for discerning collectors.',
  metadataBase: new URL('https://maisonpapillon.example.com'),
  openGraph: {
    title: 'Maison Papillon | Fine Jewelry, Leather, Horology & Eyewear',
    description: 'A gallery monograph of fine jewelry, sculpted leather goods, and heirloom horology & eyewear.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Maison Papillon',
    description: 'Quiet Parisian craftsmanship. Fine jewelry, sculpted leather, heirloom horology & eyewear.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${raleway.variable} ${splineMono.variable}`}>
      <body className="font-body antialiased min-h-screen bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:uppercase focus:tracking-[0.12em]"
        >
          Skip to content
        </a>
        <ErrorBoundary>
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
                  <OrganizationJsonLd />
                </CartProvider>
              </VoiceCallProvider>
            </ChatProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
