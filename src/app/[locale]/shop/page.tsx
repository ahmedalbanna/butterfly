'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { PRODUCTS, CATEGORIES, CATEGORY_LABELS, MAX_PRODUCT_PRICE, MIN_PRODUCT_PRICE, getLocalizedProduct } from '@/lib/products';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/hooks/use-toast';
import { ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { track } from '@/lib/analytics';
import { formatPrice } from '@/lib/format';
import { Link } from '@/i18n/navigation';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export default function ShopPage() {
  const locale = useLocale() as 'en' | 'ar';
  const t = useTranslations('shop');
  const tProduct = useTranslations('product');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<[number, number]>([MIN_PRODUCT_PRICE, MAX_PRODUCT_PRICE]);
  const [sort, setSort] = useState<SortOption>('featured');
  const { addToCart } = useCart();
  const { toast } = useToast();

  const filtered = useMemo(() => {
    let out = PRODUCTS.filter((p) => {
      const catOk = activeCategory === 'All' || p.category === activeCategory;
      const priceOk = p.price >= priceRange[0] && p.price <= priceRange[1];
      return catOk && priceOk;
    });
    switch (sort) {
      case 'price-asc':
        out = [...out].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        out = [...out].sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        out = [...out].sort((a, b) =>
          getLocalizedProduct(a, locale).name.localeCompare(getLocalizedProduct(b, locale).name, locale)
        );
        break;
      case 'featured':
      default:
        out = [...out].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }
    return out;
  }, [activeCategory, priceRange, sort, locale]);

  const handleAdd = (p: (typeof PRODUCTS)[number]) => {
    const lp = getLocalizedProduct(p, locale);
    if (p.stock === 0) {
      toast({
        title: tProduct('outOfStock'),
        description: lp.name,
        variant: 'destructive',
      });
      return;
    }
    addToCart({ id: p.id, name: lp.name, price: p.price, image: p.image, sku: p.sku });
    track('add_to_bag', { productId: p.id, price: p.price, sku: p.sku, source: 'collection' });
    toast({ title: t('addToSelection'), description: `${lp.name} (${p.sku})` });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-maison w-full px-4 md:px-8 py-12 md:py-16">
        <header className="mb-12 md:mb-16 max-w-3xl">
          <p className="editorial-eyebrow text-accent mb-4">{t('eyebrow')}</p>
          <h1 className="font-headline text-4xl md:text-6xl font-normal tracking-[-0.02em] leading-[1.08] text-primary mb-5">
            {t('headline')}
          </h1>
          <p className="font-body text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl">
            {t('description')}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <aside className="lg:col-span-3 space-y-8 lg:sticky lg:top-28 h-fit">
            <div className="border border-border bg-surface-container-lowest p-6 space-y-8">
              <div className="flex items-center gap-2 text-primary">
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span className="editorial-eyebrow text-primary">{t('refine')}</span>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">{t('category')}</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label={t('category')}>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveCategory(cat);
                        track('filter_shop', { category: cat });
                      }}
                      aria-pressed={activeCategory === cat}
                      className={cn(
                        'px-4 py-2 text-[11px] font-semibold tracking-[0.12em] uppercase rounded-full border transition-colors duration-state ease-state',
                        activeCategory === cat
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-transparent text-foreground border-border hover:border-accent hover:text-accent'
                      )}
                    >
                      {cat === 'All' ? t('allCategories') : CATEGORY_LABELS[cat][locale]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">{t('priceRange')}</p>
                  <p className="font-mono text-[11px] tabular-nums text-foreground">
                    {formatPrice(priceRange[0], locale)} — {formatPrice(priceRange[1], locale)}
                  </p>
                </div>
                <Slider
                  min={MIN_PRODUCT_PRICE}
                  max={MAX_PRODUCT_PRICE}
                  step={50}
                  value={priceRange}
                  onValueChange={(v) => setPriceRange(v as [number, number])}
                  aria-label={t('priceRange')}
                />
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">{t('sort')}</p>
                <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                  <SelectTrigger className="rounded-none border-border bg-background font-body text-sm h-11">
                    <SelectValue placeholder={t('sort')} />
                  </SelectTrigger>
                  <SelectContent className="rounded-none border-border">
                    <SelectItem value="featured">{t('sortFeatured')}</SelectItem>
                    <SelectItem value="price-asc">{t('sortPriceAsc')}</SelectItem>
                    <SelectItem value="price-desc">{t('sortPriceDesc')}</SelectItem>
                    <SelectItem value="name-asc">{t('sortNameAsc')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </aside>

          <section className="lg:col-span-9" aria-label={t('title')}>
            <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-border">
              <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">
                {filtered.length} {filtered.length === 1 ? t('piece') : t('pieces')}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="py-20 text-center border border-dashed border-border bg-surface-container-low/30">
                <p className="font-headline text-2xl text-primary mb-2">{t('noResultsTitle')}</p>
                <p className="text-sm text-muted-foreground font-body">{t('noResultsBody')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
                {filtered.map((product) => {
                  const lp = getLocalizedProduct(product, locale);
                  return (
                    <article key={product.id} className="group flex flex-col">
                      <Link href={`/product/${product.id}`} className="block relative aspect-[3/4] bg-surface-container-low overflow-hidden border border-border">
                        <Image
                          src={product.image}
                          alt={lp.name}
                          fill
                          className="object-cover transition-transform duration-reveal ease-reveal group-hover:scale-[1.03]"
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        />
                        {product.stock === 0 && (
                          <div className="absolute top-3 start-3 bg-background/95 border border-border px-3 py-1">
                            <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-muted-foreground">{tProduct('outOfStock')}</span>
                          </div>
                        )}
                        {product.featured && product.stock > 0 && (
                          <div className="absolute top-3 start-3 bg-background/95 border border-accent/40 px-3 py-1">
                            <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-accent">{t('featured')}</span>
                          </div>
                        )}
                      </Link>

                      <div className="pt-4 flex flex-col gap-3 flex-1">
                        <div className="space-y-1.5">
                          <p className="font-mono text-[11px] tracking-[0.05em] text-muted-foreground uppercase">{product.sku}</p>
                          <Link href={`/product/${product.id}`} className="block">
                            <h2 className="font-headline text-xl md:text-[22px] font-medium leading-snug tracking-[-0.01em] text-primary group-hover:text-accent transition-colors duration-state ease-state">
                              {lp.name}
                            </h2>
                          </Link>
                          <p className="font-body text-sm text-muted-foreground line-clamp-2 leading-relaxed">{lp.materials}</p>
                        </div>

                        <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-3">
                          <span className="font-mono text-sm tabular-nums text-primary">{formatPrice(product.price, locale)}</span>
                          <Button
                            onClick={() => handleAdd(product)}
                            variant="outline"
                            disabled={product.stock === 0}
                            className="rounded-none border-border hover:bg-primary hover:text-primary-foreground hover:border-primary uppercase text-[10px] tracking-[0.12em] font-semibold h-9 px-4 transition-colors duration-state ease-state"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 me-2" aria-hidden="true" />
                            {product.stock === 0 ? tProduct('outOfStock') : t('addToSelection')}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
