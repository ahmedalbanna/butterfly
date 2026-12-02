"use client"

import Link from 'next/link';

export function Navbar() {
  return (
    <nav aria-label="Primary" className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-sm hairline-b border-border">
      <div className="mx-auto max-w-maison px-4 md:px-8 h-20 flex items-center justify-center">
        <Link href="/" aria-label="Maison Papillon home" className="flex flex-col items-center gap-0.5 group">
          <span className="font-headline text-2xl md:text-3xl font-medium tracking-tight text-primary transition-colors duration-state ease-state group-hover:text-accent">
            Maison Papillon
          </span>
          <span className="font-mono text-[10px] tracking-[0.35em] uppercase text-muted-foreground">
            Paris
          </span>
        </Link>
      </div>
    </nav>
  );
}
