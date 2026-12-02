import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-16 text-center bg-background text-foreground">
      <p className="editorial-eyebrow text-accent mb-4">Maison Papillon</p>
      <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground mb-4">Reference Not Found</p>
      <h1 className="font-headline text-4xl md:text-6xl font-normal tracking-[-0.02em] text-primary mb-5">This piece is not in our archive</h1>
      <p className="text-muted-foreground font-body text-sm md:text-base leading-relaxed max-w-md mb-10">
        The page you requested could not be located. Explore the collection to discover pieces currently in the Maison.
      </p>
      <div className="flex gap-3 flex-wrap justify-center">
        <Link href="/shop">
          <Button className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
            Browse Collection
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" className="border-border text-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
