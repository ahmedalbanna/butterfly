import { Skeleton } from '@/components/ui/skeleton';

export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface-container-low">
        <div className="mx-auto max-w-maison px-4 md:px-8 py-12 md:py-16 space-y-4">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-12 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
      </header>
      <main className="mx-auto max-w-maison px-4 md:px-8 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <aside className="lg:col-span-3 space-y-8">
            <Skeleton className="h-3 w-24" />
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}
            </div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-full" />
          </aside>
          <section className="lg:col-span-9">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[4/5] w-full" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
