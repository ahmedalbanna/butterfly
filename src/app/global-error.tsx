'use client';

import { useEffect } from 'react';
import './globals.css';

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
    <html lang="en">
      <body className="bg-background text-foreground font-body antialiased">
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-accent mb-4">Maison Papillon</p>
          <h1 className="font-headline text-3xl md:text-5xl font-normal tracking-[-0.02em] text-primary mb-4">An unexpected interruption</h1>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-md mb-10">
            The atelier encountered an unexpected issue. Please try again.
          </p>
          <button
            onClick={reset}
            className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground px-6 h-11 uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-150"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
