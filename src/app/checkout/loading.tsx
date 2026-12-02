import { Skeleton } from '@/components/ui/skeleton';

export default function CheckoutLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-maison px-4 md:px-8 py-10 md:py-14">
        <header className="mb-12 pb-8 border-b border-border space-y-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-12 w-56" />
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <section className="lg:col-span-7 space-y-8">
            <div className="border border-border bg-surface-container-lowest p-6 md:p-8 space-y-5">
              <Skeleton className="h-3 w-36" />
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-11 w-full" />)}
            </div>
            <div className="border border-border bg-surface-container-lowest p-6 md:p-8 space-y-5">
              <Skeleton className="h-3 w-24" />
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-11 w-full" />)}
            </div>
          </section>
          <aside className="lg:col-span-5">
            <div className="border border-border bg-surface-container-lowest p-6 md:p-8 space-y-4">
              <Skeleton className="h-3 w-28" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="w-16 h-20 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))}
              <Skeleton className="h-px w-full" />
              <Skeleton className="h-5 w-full" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
