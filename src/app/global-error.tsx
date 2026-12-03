'use client';

import { useEffect } from 'react';
import './globals.css';

// Fonts are provided via CSS variable fallbacks in globals.css for offline-safe builds.

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <html lang="ar" dir="rtl" className="">
      <body className="bg-background text-foreground font-body antialiased">
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-accent mb-4">Maison Papillon</p>
          <h1 className="font-headline text-3xl md:text-5xl font-normal tracking-[-0.02em] text-primary mb-4">انقطاع غير متوقع</h1>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-md mb-10">
            واجه الأتيليه مشكلة غير متوقعة. يرجى المحاولة مرة أخرى.
          </p>
          <button
            onClick={reset}
            className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground px-6 h-11 uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-150"
          >
            حاول مرة أخرى
          </button>
        </div>
      </body>
    </html>
  );
}
