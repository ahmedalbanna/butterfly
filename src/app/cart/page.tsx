"use client"

import Image from 'next/image';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal, cartCount, isHydrated } = useCart();

  if (!isHydrated) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center font-mono text-xs tracking-[0.08em] uppercase text-muted-foreground">Loading selection…</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-maison w-full px-4 md:px-8 py-12 md:py-16 flex-1">
        <header className="mb-10 md:mb-14 pb-8 border-b border-border">
          <p className="editorial-eyebrow text-accent mb-3">Your Selection</p>
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="font-headline text-4xl md:text-5xl font-normal tracking-[-0.02em] text-primary">Selection</h1>
            <span className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground tabular-nums">
              {cartCount} {cartCount === 1 ? 'Piece' : 'Pieces'}
            </span>
          </div>
        </header>

        {cart.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border bg-surface-container-low/30">
            <div className="w-16 h-16 mx-auto border border-border flex items-center justify-center mb-6 bg-surface-container-lowest">
              <ShoppingBag className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="font-headline text-2xl md:text-3xl text-primary mb-3">Your selection is empty</h2>
            <p className="text-muted-foreground font-body mb-8 max-w-md mx-auto leading-relaxed">
              Discover fine jewelry, sculpted leather, heirloom horology, and eyewear in the collection.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link href="/shop">
                <Button className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
                  Browse Collection
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="rounded-none border-border uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
                  Return Home
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-7 space-y-0">
              {cart.map((item, idx) => (
                <div key={item.id} className={cnRow(idx, cart.length)}>
                  <Link href={`/product/${item.id}`} className="relative w-24 h-32 md:w-28 md:h-36 bg-surface-container-low shrink-0 overflow-hidden border border-border block">
                    {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" sizes="112px" />}
                  </Link>
                  <div className="flex-1 flex flex-col justify-between py-1 min-w-0">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <Link href={`/product/${item.id}`} className="font-headline text-xl md:text-2xl text-primary hover:text-accent transition-colors duration-state leading-snug block truncate">
                          {item.name}
                        </Link>
                        {item.sku && <p className="font-mono text-[10px] tracking-[0.05em] text-muted-foreground uppercase mt-1">{item.sku}</p>}
                        <p className="font-mono text-xs tabular-nums text-muted-foreground mt-1">${item.price.toLocaleString()}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-muted-foreground hover:text-destructive hover:bg-transparent rounded-none shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-border bg-surface-container-lowest">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-2.5 hover:bg-surface-container-low disabled:opacity-30 transition-colors duration-state"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-10 text-center text-xs font-mono tabular-nums">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2.5 hover:bg-surface-container-low transition-colors duration-state disabled:opacity-30"
                          disabled={item.quantity >= (PRODUCTS.find(p => p.id === item.id)?.stock ?? Infinity)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="font-mono text-sm tabular-nums text-primary">${(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5">
              <div className="bg-surface-container-lowest border border-border p-6 md:p-8 space-y-6 lg:sticky lg:top-28">
                <h2 className="editorial-eyebrow text-primary pb-4 border-b border-border">Order Summary</h2>
                <div className="space-y-3 text-sm font-body">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">${cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="font-mono text-[11px] tracking-[0.05em] uppercase text-accent">Complimentary</span>
                  </div>
                  <div className="h-px bg-border my-2" />
                  <div className="flex justify-between items-baseline text-primary">
                    <span className="font-headline text-xl">Total</span>
                    <span className="font-mono text-lg tabular-nums">${cartTotal.toLocaleString()}</span>
                  </div>
                </div>
                <Link href="/checkout" className="block">
                  <Button className="w-full h-12 bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-state ease-state">
                    Proceed to Checkout <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/shop" className="block">
                  <Button variant="outline" className="w-full rounded-none border-border uppercase tracking-[0.12em] font-semibold text-[11px] h-11 transition-colors duration-state ease-state">
                    Continue Browsing
                  </Button>
                </Link>
                <div className="flex items-center justify-center gap-2 font-mono text-[10px] text-muted-foreground tracking-[0.05em] uppercase pt-2">
                  <ShieldCheck className="w-3 h-3" /> Secure checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function cnRow(idx: number, total: number) {
  return `flex gap-4 md:gap-6 py-6 ${idx < total - 1 ? 'border-b border-border' : ''}`;
}