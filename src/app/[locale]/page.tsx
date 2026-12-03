'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown, ChevronLeft, ChevronRight, MessageCircle, MousePointer2, Phone, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/cart-context';
import { useVoiceCall } from '@/context/voice-call-context';
import { useChat } from '@/context/chat-context';
import { useToast } from '@/hooks/use-toast';
import { track } from '@/lib/analytics';
import { HomeCartSheet } from '@/components/home-cart-sheet';
import { TypewriterEffect } from '@/components/typewriter-effect';
import { OsmMap } from '@/components/map';
import { BOUTIQUE_LOCATION, BOUTIQUE_MAP_ZOOM } from '@/lib/boutique';
import { CATEGORIES, CATEGORY_LABELS, PRODUCTS, getLocalizedProduct, type Product } from '@/lib/products';
import { formatPrice } from '@/lib/format';
import { Link } from '@/i18n/navigation';

interface SparkleEffect {
  id: number;
  x: number;
  y: number;
}

export default function Home() {
  const locale = useLocale() as 'en' | 'ar';
  const t = useTranslations('home');
  const { addToCart } = useCart();
  const { startCall } = useVoiceCall();
  const { openChat, sendMessage } = useChat();
  const { toast } = useToast();
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [activeProductIndices, setActiveProductIndices] = useState<Record<number, number>>({});
  const [sparkles, setSparkles] = useState<SparkleEffect[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState<Record<string, boolean>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  const groupedProducts = useMemo(() => {
    return CATEGORIES.filter((cat) => cat !== 'All')
      .map((cat) => ({
        category: cat,
        label: CATEGORY_LABELS[cat][locale],
        products: PRODUCTS.filter((p) => p.category === cat),
      }))
      .filter((group) => group.products.length > 0);
  }, [locale]);

  useEffect(() => {
    const initialIndices: Record<number, number> = {};
    groupedProducts.forEach((_, idx) => {
      initialIndices[idx] = 0;
    });
    setActiveProductIndices(initialIndices);

    const categoryObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-category-index'));
            if (!Number.isNaN(index)) setActiveCategoryIndex(index);
          }
        });
      },
      { threshold: 0.6 }
    );

    const productObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const catIndex = Number(entry.target.getAttribute('data-parent-category-index'));
            const prodIndex = Number(entry.target.getAttribute('data-product-index'));
            if (Number.isNaN(catIndex) || Number.isNaN(prodIndex)) return;
            setActiveProductIndices((prev) => ({
              ...prev,
              [catIndex]: prodIndex,
            }));
          }
        });
      },
      { threshold: 0.6 }
    );

    const raf = requestAnimationFrame(() => {
      document.querySelectorAll('section[data-category-index]').forEach((section) => {
        categoryObserver.observe(section);
      });
      document.querySelectorAll('div[data-product-index]').forEach((div) => {
        productObserver.observe(div);
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      categoryObserver.disconnect();
      productObserver.disconnect();
    };
  }, [groupedProducts]);

  const handleAddToCart = (product: Product) => {
    const lp = getLocalizedProduct(product, locale);
    addToCart({
      id: product.id,
      name: lp.name,
      price: product.price,
      image: product.image,
      sku: product.sku,
    });
    track('add_to_bag', { productId: product.id, price: product.price, sku: product.sku });
    toast({
      title: t('addedToSelection'),
      description: t('addedToSelectionDesc', { name: lp.name, sku: product.sku }),
    });
  };

  const handleInquiry = (productName: string) => {
    openChat();
    void sendMessage(t('inquireMessage', { name: productName }));
  };

  const handleImageInteraction = (e: React.MouseEvent<HTMLDivElement>, productId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newSparkle = { id: Date.now(), x, y };
    setSparkles((prev) => [...prev, newSparkle]);
    track('sparkle_interact', { productId });

    setIsZoomed((prev) => ({ ...prev, [productId]: !prev[productId] }));

    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== newSparkle.id));
    }, 1000);
  };

  return (
    <div
      ref={containerRef}
      className="h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-background hide-scrollbar selection:bg-accent/25 selection:text-foreground box-border"
    >
      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes sparkle-anim {
          0% { transform: scale(0) rotate(0deg); opacity: 0.9; }
          50% { transform: scale(1.2) rotate(180deg); opacity: 0.7; }
          100% { transform: scale(1.8) rotate(360deg); opacity: 0; }
        }
        .animate-magic-sparkle { animation: sparkle-anim 0.8s ease-out forwards; }
        @keyframes subtle-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.04); }
        }
        .animate-subtle-zoom { animation: subtle-zoom 20s infinite alternate ease-in-out; }
        @media (max-width: 768px) { .animate-subtle-zoom { animation-duration: 30s; } }
        @media (prefers-reduced-motion: reduce) {
          .animate-subtle-zoom { animation: none !important; }
          .animate-magic-sparkle { animation: none !important; }
          .transition-content { transition: none !important; }
        }
        .transition-content { transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>

      <div className="fixed top-5 start-4 md:top-8 md:start-12 z-50">
        <Link href="/" aria-label="Maison Papillon" className="flex flex-col items-start gap-0.5">
          <span className="font-headline text-xl md:text-3xl font-medium tracking-tight text-primary">Maison Papillon</span>
          <span className="font-mono text-[9px] md:text-[10px] tracking-[0.35em] uppercase text-muted-foreground">Paris</span>
        </Link>
      </div>

      <HomeCartSheet open={isCartOpen} onOpenChange={setIsCartOpen} onInquiry={handleInquiry} />

      {groupedProducts.map((group, categoryIndex) => (
        <section
          key={group.category}
          data-category-index={categoryIndex}
          className="h-screen w-full snap-start relative flex overflow-x-scroll snap-x snap-mandatory hide-scrollbar bg-background box-border"
        >
          {group.products.map((product, productIndex) => {
            const lp = getLocalizedProduct(product, locale);
            const isVisible = activeCategoryIndex === categoryIndex && activeProductIndices[categoryIndex] === productIndex;
            const zoomed = isZoomed[product.id];

            return (
              <div
                key={product.id}
                data-parent-category-index={categoryIndex}
                data-product-index={productIndex}
                className="h-screen w-screen snap-center shrink-0 relative flex flex-col lg:flex-row items-stretch overflow-hidden bg-background box-border"
              >
                <div
                  onClick={(e) => handleImageInteraction(e, product.id)}
                  className="w-full lg:w-1/2 h-[42vh] md:h-[46vh] lg:h-full relative overflow-hidden bg-surface-container-low group/media cursor-crosshair box-border border-b lg:border-b-0 lg:border-e border-border"
                >
                  {product.image && (
                    <Image
                      src={product.image}
                      alt={lp.name}
                      fill
                      priority={categoryIndex === 0 && productIndex === 0}
                      className={cn(
                        'object-cover transition-all duration-[1000ms] ease-reveal',
                        isVisible ? 'opacity-100' : 'opacity-0',
                        isVisible && !zoomed ? 'animate-subtle-zoom' : '',
                        zoomed ? 'scale-[1.08]' : 'scale-100'
                      )}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  )}

                  {sparkles.map((sparkle) => (
                    <div
                      key={sparkle.id}
                      className="absolute z-50 pointer-events-none animate-magic-sparkle"
                      style={{ left: sparkle.x, top: sparkle.y }}
                    >
                      <span className="block w-2.5 h-2.5 bg-accent -translate-x-1/2 -translate-y-1/2 rotate-45" />
                    </div>
                  ))}

                  <div className="absolute inset-0 bg-gradient-to-t from-background/25 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-background/10 pointer-events-none" />

                  {isVisible && (
                    <div className="absolute bottom-4 start-4 opacity-0 group-hover/media:opacity-100 transition-opacity duration-state pointer-events-none">
                      <div className="bg-background/90 backdrop-blur-sm px-3 py-2 border border-border flex items-center gap-2">
                        <MousePointer2 className="w-3 h-3 text-accent" />
                        <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-foreground">{t('inspectDetail')}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-full lg:w-1/2 h-[58vh] md:h-[54vh] lg:h-full relative z-10 flex flex-col justify-center px-6 md:px-12 lg:px-16 xl:px-24 bg-background box-border overflow-hidden">
                  <div className="max-w-xl w-full space-y-7 md:space-y-10 box-border">
                    <div className={cn('transition-content', isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 ltr:-translate-x-6 rtl:translate-x-6')}>
                      <div className="flex items-center gap-4 mb-3">
                        <span className="editorial-eyebrow text-accent">{group.label}</span>
                        <div className="h-px flex-1 bg-border" />
                        <span className="font-mono text-[11px] tracking-[0.05em] text-muted-foreground tabular-nums">
                          {String(productIndex + 1).padStart(2, '0')} / {String(group.products.length).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{product.sku}</p>
                    </div>

                    <div className={cn('transition-content delay-100', isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 ltr:-translate-x-6 rtl:translate-x-6')}>
                      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-headline font-normal tracking-[-0.02em] leading-[1.08] text-primary min-h-[1.2em]">
                        <TypewriterEffect text={lp.name} active={isVisible} speed={45} />
                      </h2>
                    </div>

                    <div
                      className={cn(
                        'grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-10 border-s border-accent/50 ps-5 md:ps-6 transition-content delay-200',
                        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                      )}
                    >
                      <div className="space-y-2">
                        <p className="editorial-eyebrow text-muted-foreground">{t('price')}</p>
                        <p className="font-mono text-2xl md:text-3xl text-primary tabular-nums">
                          <TypewriterEffect text={formatPrice(product.price, locale)} active={isVisible} speed={35} delay={500} />
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="editorial-eyebrow text-muted-foreground">{t('materials')}</p>
                        <p className="text-sm md:text-[15px] font-body text-foreground/85 leading-relaxed min-h-[3em] line-clamp-3">
                          <TypewriterEffect text={lp.materials} active={isVisible} speed={20} delay={800} />
                        </p>
                      </div>
                    </div>

                    <div className={cn('transition-content delay-300', isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')}>
                      <p className="text-sm md:text-base font-body text-muted-foreground leading-relaxed max-w-lg line-clamp-2">
                        {lp.description}
                      </p>
                    </div>

                    <div
                      className={cn(
                        'flex flex-col sm:flex-row gap-3 pt-2 transition-content delay-[400ms] w-full box-border',
                        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                      )}
                    >
                      <Button
                        onClick={() => handleAddToCart(product)}
                        aria-label={`${t('addToSelection')} — ${lp.name}`}
                        className="flex-1 bg-primary hover:bg-accent hover:text-accent-foreground text-primary-foreground rounded-none h-12 md:h-14 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-state ease-state"
                      >
                        <ShoppingBag className="me-2 h-4 w-4 shrink-0" aria-hidden="true" /> {t('addToSelection')}
                      </Button>

                      <Button
                        onClick={() => startCall({ name: lp.name, materials: lp.materials })}
                        variant="outline"
                        aria-label={`${t('consultStylist')} — ${lp.name}`}
                        className="flex-1 border-border text-foreground hover:bg-surface-container-low hover:text-primary rounded-none h-12 md:h-14 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-state ease-state"
                      >
                        <Phone className="me-2 h-4 w-4 shrink-0" aria-hidden="true" /> {t('consultStylist')}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-16 inset-x-0 flex justify-center lg:hidden gap-2 z-40 px-6 box-border">
                  {group.products.map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        'h-px transition-all duration-state rounded-none',
                        productIndex === i ? 'w-8 bg-accent' : 'w-4 bg-border'
                      )}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      ))}

      <section aria-label={t('visitMaison')} className="h-screen w-full snap-start relative flex items-center bg-background border-t border-border px-6 md:px-12 lg:px-24">
        <div className="mx-auto max-w-maison w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="editorial-eyebrow text-accent">{t('visitMaison')}</p>
            <h2 className="text-3xl md:text-5xl font-headline font-normal tracking-[-0.02em] text-primary">{t('ourAtelier')}</h2>
            <div className="space-y-3">
              <p className="text-base md:text-lg font-body text-foreground leading-relaxed">{BOUTIQUE_LOCATION.address}</p>
              <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">{BOUTIQUE_LOCATION.addressLatin}</p>
            </div>
            <p className="text-sm font-body text-muted-foreground leading-relaxed">{t('privateConsultations')}</p>
          </div>
          <div className="lg:col-span-7">
            <OsmMap
              center={{ lat: BOUTIQUE_LOCATION.lat, lng: BOUTIQUE_LOCATION.lng, label: BOUTIQUE_LOCATION.label }}
              marker={{ lat: BOUTIQUE_LOCATION.lat, lng: BOUTIQUE_LOCATION.lng, label: BOUTIQUE_LOCATION.label }}
              zoom={BOUTIQUE_MAP_ZOOM}
              loadingLabel={locale === 'ar' ? 'جارٍ تحميل الخريطة' : 'Loading map'}
              className="h-[320px] md:h-[420px]"
            />
          </div>
        </div>
      </section>

      <div className="fixed end-6 lg:end-12 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-6 z-40" role="navigation" aria-label={t('visitMaison')}>
        {groupedProducts.map((group, i) => (
          <button
            key={group.category}
            onClick={() => document.querySelectorAll('section[data-category-index]')[i]?.scrollIntoView({ behavior: 'smooth' })}
            aria-label={t('goToCategory', { name: group.label })}
            aria-current={activeCategoryIndex === i ? 'true' : undefined}
            className="group relative flex items-center justify-end"
          >
            <span className="absolute end-6 editorial-eyebrow text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-state whitespace-nowrap pe-2">
              {group.label}
            </span>
            <div
              className={cn(
                'w-2 h-2 rounded-full transition-all duration-state border',
                activeCategoryIndex === i
                  ? 'bg-accent border-accent scale-150'
                  : 'bg-transparent border-border hover:border-accent'
              )}
            />
          </button>
        ))}
      </div>

      <div className="fixed bottom-6 end-6 md:bottom-10 md:end-12 z-50">
        <Button
          onClick={openChat}
          aria-label={t('openPrivateStylist')}
          className="w-14 h-14 md:w-14 md:h-14 rounded-full bg-primary hover:bg-accent hover:text-accent-foreground text-primary-foreground transition-colors duration-state ease-state flex items-center justify-center group"
        >
          <MessageCircle className="w-5 h-5 group-hover:scale-105 transition-transform duration-state" aria-hidden="true" />
        </Button>
      </div>

      <div className="fixed bottom-6 start-1/2 ltr:-translate-x-1/2 rtl:translate-x-1/2 hidden sm:flex items-center gap-6 text-muted-foreground z-40 pointer-events-none px-5 py-2 border border-border bg-background/90 backdrop-blur-sm" aria-hidden="true">
        <div className="flex items-center gap-2">
          <ChevronLeft className="w-3 h-3 text-accent rtl:rotate-180" />
          <span className="editorial-eyebrow text-muted-foreground">{t('swipePieces')}</span>
          <ChevronRight className="w-3 h-3 text-accent rtl:rotate-180" />
        </div>
        <div className="w-px h-4 bg-border" />
        <div className="flex items-center gap-2">
          <span className="editorial-eyebrow text-muted-foreground">{t('exploreChapters')}</span>
          <ChevronDown className="w-3 h-3 text-accent" />
        </div>
      </div>
    </div>
  );
}
