"use client"

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Navbar } from '@/components/navbar';
import { PRODUCTS } from '@/lib/products';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { ChevronRight, ShoppingBag, ShieldCheck, Truck, RefreshCcw, Phone } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { track } from '@/lib/analytics';
import { useVoiceCall } from '@/context/voice-call-context';
import { ProductJsonLd } from '@/components/json-ld';

export default function ProductPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { startCall } = useVoiceCall();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const product = PRODUCTS.find(p => p.id === id);

  if (!product) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <p className="editorial-eyebrow text-accent mb-3">Maison Papillon</p>
          <h1 className="font-headline text-3xl md:text-4xl text-primary mb-4">Piece not found</h1>
          <p className="text-muted-foreground font-body mb-8">The requested piece is not in the current collection.</p>
          <Link href="/shop">
            <Button className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase text-[11px] tracking-[0.12em] font-semibold h-11 px-6">
              Return to Collection
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 3;
  const activeImage = product.images[activeImageIndex] || product.image;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast({
        title: "Unavailable",
        description: "This piece is currently unavailable. Contact a private stylist for availability.",
        variant: "destructive",
      });
      return;
    }

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      sku: product.sku,
    });
    track('add_to_bag', { productId: product.id, price: product.price, sku: product.sku, source: 'product' });

    toast({
      title: "Added to selection",
      description: `${product.name} (${product.sku}) has been added to your selection.`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      <ProductJsonLd product={{ ...product, id: product.id }} />

      <main className="mx-auto max-w-maison w-full px-4 md:px-8 py-10 md:py-14 flex-1">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-[11px] tracking-[0.05em] uppercase text-muted-foreground mb-10 md:mb-14">
          <Link href="/" className="hover:text-accent transition-colors duration-state">Home</Link>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <Link href="/shop" className="hover:text-accent transition-colors duration-state">Collection</Link>
          <ChevronRight className="w-3 h-3" aria-hidden="true" />
          <span className="text-foreground truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/5] bg-surface-container-low overflow-hidden border border-border">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
              {isOutOfStock && (
                <div className="absolute top-4 left-4 bg-background/95 border border-border px-4 py-2">
                  <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">Unavailable</span>
                </div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3" role="listbox" aria-label="Product images">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    role="option"
                    aria-selected={activeImageIndex === i}
                    aria-label={`View image ${i + 1} of ${product.name}`}
                    className={cn(
                      "relative aspect-square overflow-hidden border transition-colors duration-state bg-surface-container-low",
                      activeImageIndex === i ? "border-accent" : "border-border hover:border-muted-foreground"
                    )}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="120px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="space-y-5 pb-8 border-b border-border">
              <p className="editorial-eyebrow text-accent">{product.category}</p>
              <h1 className="font-headline text-3xl md:text-5xl font-normal tracking-[-0.02em] leading-[1.1] text-primary">
                {product.name}
              </h1>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <p className="font-mono text-2xl md:text-3xl tabular-nums text-primary">${product.price.toLocaleString()}</p>
                <span className="font-mono text-[11px] tracking-[0.05em] text-muted-foreground uppercase">{product.sku}</span>
              </div>
              <div aria-live="polite">
                {isOutOfStock && (
                  <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-destructive">Currently unavailable</p>
                )}
                {isLowStock && (
                  <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-accent">Only {product.stock} remaining in the atelier</p>
                )}
              </div>
            </div>

            <div className="py-8 border-b border-border space-y-4">
              <p className="font-body text-base text-foreground/90 leading-relaxed">{product.description}</p>
              <div className="grid grid-cols-1 gap-3 pt-2">
                <div className="flex gap-4">
                  <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground w-24 shrink-0 pt-0.5">Materials</span>
                  <span className="font-body text-sm text-foreground leading-relaxed">{product.materials}</span>
                </div>
              </div>
            </div>

            <div className="py-8 space-y-3">
              <Button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="w-full h-13 md:h-14 bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-state ease-state disabled:opacity-40"
              >
                <ShoppingBag className="mr-2 w-4 h-4" aria-hidden="true" />
                {isOutOfStock ? 'Unavailable' : 'Add to Selection'}
              </Button>
              <Button
                onClick={() => startCall({ name: product.name, materials: product.materials })}
                variant="outline"
                className="w-full h-12 rounded-none border-border hover:bg-surface-container-low uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-state ease-state"
              >
                <Phone className="mr-2 w-4 h-4" aria-hidden="true" />
                Consult Stylist
              </Button>
            </div>

            <Accordion type="single" collapsible className="w-full border-t border-border">
              <AccordionItem value="details" className="border-b border-border">
                <AccordionTrigger className="font-mono text-[11px] tracking-[0.08em] uppercase hover:text-accent hover:no-underline py-5">Specifications &amp; Care</AccordionTrigger>
                <AccordionContent className="pb-6 space-y-4">
                  <div className="flex gap-4">
                    <span className="font-mono text-[11px] tracking-[0.05em] uppercase text-muted-foreground w-24 shrink-0">Reference</span>
                    <span className="font-mono text-sm text-foreground">{product.sku}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="font-mono text-[11px] tracking-[0.05em] uppercase text-muted-foreground w-24 shrink-0">Materials</span>
                    <span className="font-body text-sm text-foreground leading-relaxed">{product.materials}</span>
                  </div>
                  <div className="flex gap-4">
                    <span className="font-mono text-[11px] tracking-[0.05em] uppercase text-muted-foreground w-24 shrink-0">Care</span>
                    <span className="font-body text-sm text-foreground leading-relaxed">{product.care}</span>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery" className="border-b border-border">
                <AccordionTrigger className="font-mono text-[11px] tracking-[0.08em] uppercase hover:text-accent hover:no-underline py-5">Delivery &amp; Returns</AccordionTrigger>
                <AccordionContent className="pb-6">
                  <ul className="space-y-4 text-sm font-body text-foreground">
                    <li className="flex gap-3 items-start">
                      <Truck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                      <span><span className="font-semibold">Complimentary delivery.</span> Insured shipping on every order, prepared within 2–4 business days.</span>
                    </li>
                    <li className="flex gap-3 items-start">
                      <RefreshCcw className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                      <span><span className="font-semibold">30-day returns.</span> Return unworn pieces in original packaging within 30 days of receipt.</span>
                    </li>
                    <li className="flex gap-3 items-start">
                      <ShieldCheck className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                      <span><span className="font-semibold">Maison guarantee.</span> Each piece is verified against Maison Papillon craft standards.</span>
                    </li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </main>
    </div>
  );
}