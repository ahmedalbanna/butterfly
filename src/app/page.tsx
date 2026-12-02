"use client"

import Image from 'next/image';
import { PRODUCTS, CATEGORIES, type Product } from '@/lib/products';
import { ShoppingBag, ChevronLeft, ChevronRight, Trash2, Plus, Minus, ArrowRight, ShieldCheck, ChevronDown, MousePointer2, Phone, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/cart-context';
import { useVoiceCall } from '@/context/voice-call-context';
import { useChat } from '@/context/chat-context';
import { useToast } from '@/hooks/use-toast';
import { track } from '@/lib/analytics';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';

interface SparkleEffect {
  id: number;
  x: number;
  y: number;
}

const TypewriterEffect = ({ text, delay = 0, speed = 30, active = false }: { text: string, delay?: number, speed?: number, active?: boolean }) => {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (!active) {
      setDisplayText('');
      return;
    }

    let current = '';
    let index = 0;
    let interval: number | undefined = undefined;

    const initialTimeout = setTimeout(() => {
      interval = window.setInterval(() => {
        if (index < text.length) {
          current += text[index];
          setDisplayText(current);
          index++;
        } else {
          clearInterval(interval);
          interval = undefined;
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(initialTimeout);
      window.clearInterval(interval);
      setDisplayText('');
    };
  }, [text, active, delay, speed]);

  return <span>{displayText}</span>;
};

export default function Home() {
  const { cart, addToCart, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();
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
    return CATEGORIES.filter(cat => cat !== 'All').map(cat => ({
      name: cat,
      products: PRODUCTS.filter(p => p.category === cat)
    })).filter(group => group.products.length > 0);
  }, []);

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
            setActiveProductIndices(prev => ({
              ...prev,
              [catIndex]: prodIndex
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

  const handleAddToCart = (product: Pick<Product, 'id' | 'name' | 'price' | 'image' | 'sku'>) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      sku: product.sku,
    });
    track('add_to_bag', { productId: product.id, price: product.price, sku: product.sku });
    toast({
      title: "Added to selection",
      description: `${product.name} (${product.sku}) has been added to your selection.`,
    });
  };
  const handleInquiry = (productName: string) => {
    openChat();
    void sendMessage(`I would like to inquire about ${productName}. Please share its materials, proportions, and how it may be worn.`);
  };

  const handleImageInteraction = (e: React.MouseEvent<HTMLDivElement>, productId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newSparkle = { id: Date.now(), x, y };
    setSparkles(prev => [...prev, newSparkle]);
    track('sparkle_interact', { productId });

    setIsZoomed(prev => ({ ...prev, [productId]: !prev[productId] }));

    setTimeout(() => {
      setSparkles(prev => prev.filter(s => s.id !== newSparkle.id));
    }, 1000);
  };

  return (
    <div ref={containerRef} className="h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-background hide-scrollbar selection:bg-accent/25 selection:text-foreground box-border">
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

      {/* Brand Wordmark */}
      <div className="fixed top-5 left-4 md:top-8 md:left-12 z-50">
        <Link href="/" aria-label="Maison Papillon home" className="flex flex-col items-start gap-0.5">
          <span className="font-headline text-xl md:text-3xl font-medium tracking-tight text-primary">Maison Papillon</span>
          <span className="font-mono text-[9px] md:text-[10px] tracking-[0.35em] uppercase text-muted-foreground">Paris</span>
        </Link>
      </div>

      {/* Floating Cart UI */}
      <div className="fixed top-4 right-4 md:top-8 md:right-12 z-50 flex items-center gap-4">
        <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
          <SheetTrigger asChild>
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Selection, ${cartCount} items`}
                className="text-primary hover:bg-surface-container-low rounded-none h-10 w-10 md:h-12 md:w-12 border border-border bg-background/90 backdrop-blur-sm transition-colors duration-state ease-state"
              >
                <ShoppingBag className="w-5 h-5 md:w-5 md:h-5" aria-hidden="true" />
                {cartCount > 0 && (
                  <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 bg-accent text-accent-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-mono">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </SheetTrigger>
          <SheetContent side="right" className="bg-background border-l border-border text-foreground w-full sm:max-w-md p-0 overflow-hidden flex flex-col box-border shadow-none">
            <SheetHeader className="p-6 md:p-8 border-b border-border bg-surface-container-lowest">
              <p className="editorial-eyebrow text-accent mb-2">Your Selection</p>
              <SheetTitle className="text-2xl md:text-3xl font-headline font-medium tracking-tight text-primary">Selection</SheetTitle>
            </SheetHeader>

            <ScrollArea className="flex-1 px-6 md:px-8 py-6">
              {cart.length === 0 ? (
                <div className="h-[50vh] flex flex-col items-center justify-center space-y-5">
                  <div className="w-16 h-16 border border-border flex items-center justify-center bg-surface-container-low">
                    <ShoppingBag className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="font-body text-sm text-muted-foreground text-center px-4 leading-relaxed">Your selection is empty. Explore the collection to begin.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-4 md:gap-5 group box-border animate-in fade-in slide-in-from-right-2 duration-reveal ease-reveal">
                      <div className="relative w-20 h-28 md:w-24 md:h-32 bg-surface-container-low shrink-0 overflow-hidden border border-border">
                        {item.image && (
                          <Image src={item.image} alt={item.name} fill className="object-cover transition-transform duration-reveal ease-reveal group-hover:scale-[1.03]" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-headline text-lg leading-snug text-primary line-clamp-2">{item.name}</h4>
                            {item.sku && <p className="font-mono text-[10px] tracking-[0.05em] text-muted-foreground uppercase">{item.sku}</p>}
                            <p className="font-mono text-xs text-muted-foreground tabular-nums">${item.price.toLocaleString()}</p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              onClick={() => handleInquiry(item.name)}
                              aria-label={`Inquire about ${item.name}`}
                              className="text-muted-foreground hover:text-accent transition-colors duration-state p-1"
                              title="Inquiry"
                            >
                              <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remove ${item.name} from selection`}
                              className="text-muted-foreground hover:text-destructive transition-colors duration-state p-1"
                              title="Remove"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-border bg-surface-container-lowest">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="p-2 hover:bg-surface-container-low transition-colors duration-state disabled:opacity-30"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <span className="w-9 text-center text-xs font-mono tabular-nums" aria-live="polite">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="p-2 hover:bg-surface-container-low transition-colors duration-state disabled:opacity-30"
                              disabled={item.quantity >= (PRODUCTS.find(p => p.id === item.id)?.stock ?? Infinity)}
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="font-mono text-sm tabular-nums text-primary">${(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {cart.length > 0 && (
              <div className="p-6 md:p-8 bg-surface-container-lowest border-t border-border space-y-5 box-border">
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[11px] tracking-[0.05em] text-muted-foreground uppercase">
                    <span>Subtotal</span>
                    <span className="tabular-nums">${cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-border">
                    <span className="font-headline text-xl text-primary">Total</span>
                    <span className="font-mono text-lg tabular-nums text-primary">${cartTotal.toLocaleString()}</span>
                  </div>
                </div>

                <Link href="/checkout" className="block w-full" onClick={() => setIsCartOpen(false)}>
                  <Button className="w-full h-12 bg-primary text-primary-foreground rounded-none uppercase tracking-[0.12em] font-semibold hover:bg-accent hover:text-accent-foreground transition-colors duration-state ease-state text-[11px]">
                    Proceed to Checkout <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>

                <div className="flex items-center justify-center gap-2 font-mono text-[10px] text-muted-foreground tracking-[0.05em] uppercase">
                  <ShieldCheck className="w-3 h-3" /> Secure checkout
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Sections */}
      {groupedProducts.map((group, categoryIndex) => (
        <section
          key={group.name}
          data-category-index={categoryIndex}
          className="h-screen w-full snap-start relative flex overflow-x-scroll snap-x snap-mandatory hide-scrollbar bg-background box-border"
        >
          {group.products.map((product, productIndex) => {
            const isVisible = activeCategoryIndex === categoryIndex && activeProductIndices[categoryIndex] === productIndex;
            const zoomed = isZoomed[product.id];

            return (
              <div
                key={product.id}
                data-parent-category-index={categoryIndex}
                data-product-index={productIndex}
                className="h-screen w-screen snap-center shrink-0 relative flex flex-col lg:flex-row items-stretch overflow-hidden bg-background box-border"
              >
                {/* Product Visuals */}
                <div
                  onClick={(e) => handleImageInteraction(e, product.id)}
                  className="w-full lg:w-1/2 h-[42vh] md:h-[46vh] lg:h-full relative overflow-hidden bg-surface-container-low group/media cursor-crosshair box-border border-b lg:border-b-0 lg:border-r border-border"
                >
                  {product.image && (
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      priority={categoryIndex === 0 && productIndex === 0}
                      className={cn(
                        "object-cover transition-all duration-[1000ms] ease-reveal",
                        isVisible ? "opacity-100" : "opacity-0",
                        isVisible && !zoomed ? "animate-subtle-zoom" : "",
                        zoomed ? "scale-[1.08]" : "scale-100"
                      )}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  )}

                  {/* Gold Sparkles */}
                  {sparkles.map(sparkle => (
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
                    <div className="absolute bottom-4 left-4 opacity-0 group-hover/media:opacity-100 transition-opacity duration-state pointer-events-none">
                      <div className="bg-background/90 backdrop-blur-sm px-3 py-2 border border-border flex items-center gap-2">
                        <MousePointer2 className="w-3 h-3 text-accent" />
                        <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-foreground">Inspect detail</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="w-full lg:w-1/2 h-[58vh] md:h-[54vh] lg:h-full relative z-10 flex flex-col justify-center px-6 md:px-12 lg:px-16 xl:px-24 bg-background box-border overflow-hidden">
                  <div className="max-w-xl w-full space-y-7 md:space-y-10 box-border">
                    {/* Chapter Header */}
                    <div className={cn("transition-content", isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6')}>
                      <div className="flex items-center gap-4 mb-3">
                        <span className="editorial-eyebrow text-accent">{group.name}</span>
                        <div className="h-px flex-1 bg-border" />
                        <span className="font-mono text-[11px] tracking-[0.05em] text-muted-foreground tabular-nums">
                          {String(productIndex + 1).padStart(2, '0')} / {String(group.products.length).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{product.sku}</p>
                    </div>

                    {/* Title */}
                    <div className={cn("transition-content delay-100", isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6')}>
                      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-headline font-normal tracking-[-0.02em] leading-[1.08] text-primary min-h-[1.2em]">
                        <TypewriterEffect text={product.name} active={isVisible} speed={45} />
                      </h2>
                    </div>

                    {/* Details */}
                    <div className={cn(
                      "grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-10 border-l border-accent/50 pl-5 md:pl-6 transition-content delay-200",
                      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                    )}>
                      <div className="space-y-2">
                        <p className="editorial-eyebrow text-muted-foreground">Price</p>
                        <p className="font-mono text-2xl md:text-3xl text-primary tabular-nums">
                          <span className="text-accent mr-0.5">$</span>
                          <TypewriterEffect text={product.price.toLocaleString()} active={isVisible} speed={35} delay={500} />
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="editorial-eyebrow text-muted-foreground">Materials</p>
                        <p className="text-sm md:text-[15px] font-body text-foreground/85 leading-relaxed min-h-[3em] line-clamp-3">
                          <TypewriterEffect text={product.materials} active={isVisible} speed={20} delay={800} />
                        </p>
                      </div>
                    </div>

                    <div className={cn("transition-content delay-300", isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6')}>
                      <p className="text-sm md:text-base font-body text-muted-foreground leading-relaxed max-w-lg line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className={cn(
                      "flex flex-col sm:flex-row gap-3 pt-2 transition-content delay-[400ms] w-full box-border",
                      isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                    )}>
                      <Button
                        onClick={() => handleAddToCart(product)}
                        aria-label={`Add ${product.name} to selection`}
                        className="flex-1 bg-primary hover:bg-accent hover:text-accent-foreground text-primary-foreground rounded-none h-12 md:h-14 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-state ease-state"
                      >
                        <ShoppingBag className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" /> Add to Selection
                      </Button>

                      <Button
                        onClick={() => startCall({ name: product.name, materials: product.materials })}
                        variant="outline"
                        aria-label={`Consult stylist about ${product.name}`}
                        className="flex-1 border-border text-foreground hover:bg-surface-container-low hover:text-primary rounded-none h-12 md:h-14 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-state ease-state"
                      >
                        <Phone className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" /> Consult Stylist
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Progress Dots (Mobile) */}
                <div className="absolute bottom-16 left-0 w-full flex justify-center lg:hidden gap-2 z-40 px-6 box-border">
                  {group.products.map((_, i) => (
                    <div
                      key={i}
                      className={cn(
                        "h-px transition-all duration-state rounded-none",
                        productIndex === i ? "w-8 bg-accent" : "w-4 bg-border"
                      )}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      ))}

      {/* Side Chapter Nav */}
      <div className="fixed right-6 lg:right-12 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-6 z-40" role="navigation" aria-label="Category navigation">
        {groupedProducts.map((group, i) => (
          <button
            key={i}
            onClick={() => document.querySelectorAll('section[data-category-index]')[i]?.scrollIntoView({ behavior: 'smooth' })}
            aria-label={`Go to ${group.name} category`}
            aria-current={activeCategoryIndex === i ? 'true' : undefined}
            className="group relative flex items-center justify-end"
          >
            <span className="absolute right-6 editorial-eyebrow text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-state whitespace-nowrap pr-2">
              {group.name}
            </span>
            <div
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-state border",
                activeCategoryIndex === i
                  ? 'bg-accent border-accent scale-150'
                  : 'bg-transparent border-border hover:border-accent'
              )}
            />
          </button>
        ))}
      </div>

      {/* AI Stylist Floating Button */}
      <div className="fixed bottom-6 right-6 md:bottom-10 md:right-12 z-50">
        <Button
          onClick={openChat}
          aria-label="Open private stylist"
          className="w-14 h-14 md:w-14 md:h-14 rounded-full bg-primary hover:bg-accent hover:text-accent-foreground text-primary-foreground transition-colors duration-state ease-state flex items-center justify-center group"
        >
          <MessageCircle className="w-5 h-5 group-hover:scale-105 transition-transform duration-state" aria-hidden="true" />
        </Button>
      </div>

      {/* Help Overlay */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-6 text-muted-foreground z-40 pointer-events-none px-5 py-2 border border-border bg-background/90 backdrop-blur-sm" aria-hidden="true">
        <div className="flex items-center gap-2">
          <ChevronLeft className="w-3 h-3 text-accent" />
          <span className="editorial-eyebrow text-muted-foreground">Swipe Pieces</span>
          <ChevronRight className="w-3 h-3 text-accent" />
        </div>
        <div className="w-px h-4 bg-border" />
        <div className="flex items-center gap-2">
          <span className="editorial-eyebrow text-muted-foreground">Explore Chapters</span>
          <ChevronDown className="w-3 h-3 text-accent" />
        </div>
      </div>
    </div>
  );
}