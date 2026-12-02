import { Skeleton } from '@/components/ui/skeleton';

export default function CartLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface-container-low">
        <div className="mx-auto max-w-maison px-4 md:px-8 py-10 md:py-14 space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-12 w-64 max-w-full" />
          <Skeleton className="h-4 w-40" />
        </div>
      </header>
      <main className="mx-auto max-w-maison px-4 md:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <section className="lg:col-span-8 space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="grid grid-cols-[96px_1fr] sm:grid-cols-[128px_1fr] gap-5 border-b border-border pb-6">
                <Skeleton className="aspect-[4/5] w-full" />
                <div className="space-y-3 py-1">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-9 w-28" />
                </div>
              </div>
            ))}
          </section>
          <aside className="lg:col-span-4">
            <div className="border border-border bg-surface-container-lowest p-6 space-y-4">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-px w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
