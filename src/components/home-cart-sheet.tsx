'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useCart } from '@/context/cart-context';
import { formatPrice } from '@/lib/format';
import { getProductById } from '@/lib/products';
import { Link } from '@/i18n/navigation';

interface HomeCartSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInquiry: (productName: string) => void;
}

export function HomeCartSheet({ open, onOpenChange, onInquiry }: HomeCartSheetProps) {
  const { cart, cartCount, cartTotal, removeFromCart, updateQuantity } = useCart();
  const t = useTranslations('cart');
  const locale = useLocale() as 'en' | 'ar';

  return (
    <div className="fixed top-4 end-4 md:top-8 md:end-12 z-50 flex items-center gap-4">
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetTrigger asChild>
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('selectionAria', { count: cartCount })}
              className="text-primary hover:bg-surface-container-low rounded-none h-10 w-10 md:h-12 md:w-12 border border-border bg-background/90 backdrop-blur-sm transition-colors duration-state ease-state"
            >
              <ShoppingBag className="w-5 h-5 md:w-5 md:h-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span aria-hidden="true" className="absolute -top-1.5 -end-1.5 bg-accent text-accent-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-mono">
                  {cartCount}
                </span>
              )}
            </Button>
          </div>
        </SheetTrigger>
        <SheetContent
          side={locale === 'ar' ? 'left' : 'right'}
          className="bg-background border-s border-border text-foreground w-full sm:max-w-md p-0 overflow-hidden flex flex-col box-border shadow-none"
        >
          <SheetHeader className="p-6 md:p-8 border-b border-border bg-surface-container-lowest">
            <p className="editorial-eyebrow text-accent mb-2">{t('title')}</p>
            <SheetTitle className="text-2xl md:text-3xl font-headline font-medium tracking-tight text-primary">{t('title')}</SheetTitle>
          </SheetHeader>

          <ScrollArea className="flex-1 px-6 md:px-8 py-6">
            {cart.length === 0 ? (
              <div className="h-[50vh] flex flex-col items-center justify-center space-y-5">
                <div className="w-16 h-16 border border-border flex items-center justify-center bg-surface-container-low">
                  <ShoppingBag className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="font-body text-sm text-muted-foreground text-center px-4 leading-relaxed">{t('emptyMessage')}</p>
              </div>
            ) : (
              <div className="space-y-8">
                {cart.map((item) => {
                  const product = getProductById(item.id);
                  const displayName = product?.localized[locale].name ?? item.name;
                  return (
                    <div key={item.id} className="flex gap-4 md:gap-5 group box-border animate-in fade-in ltr:slide-in-from-right-2 rtl:slide-in-from-left-2 duration-reveal ease-reveal">
                      <div className="relative w-20 h-28 md:w-24 md:h-32 bg-surface-container-low shrink-0 overflow-hidden border border-border">
                        {item.image && (
                          <Image src={item.image} alt={displayName} fill className="object-cover transition-transform duration-reveal ease-reveal group-hover:scale-[1.03]" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between py-0.5 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <div className="space-y-1 min-w-0">
                            <h4 className="font-headline text-lg leading-snug text-primary line-clamp-2">{displayName}</h4>
                            {item.sku && <p className="font-mono text-[10px] tracking-[0.05em] text-muted-foreground uppercase">{item.sku}</p>}
                            <p className="font-mono text-xs text-muted-foreground tabular-nums">{formatPrice(item.price, locale)}</p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              onClick={() => onInquiry(displayName)}
                              aria-label={t('inquireItem', { name: displayName })}
                              className="text-muted-foreground hover:text-accent transition-colors duration-state p-1"
                              title={t('inquire')}
                            >
                              <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              aria-label={t('removeItem', { name: displayName })}
                              className="text-muted-foreground hover:text-destructive transition-colors duration-state p-1"
                              title={t('remove')}
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-border bg-surface-container-lowest">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label={t('decreaseQty', { name: displayName })}
                              className="p-2 hover:bg-surface-container-low transition-colors duration-state disabled:opacity-30"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </button>
                            <span className="w-9 text-center text-xs font-mono tabular-nums" aria-live="polite">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label={t('increaseQty', { name: displayName })}
                              className="p-2 hover:bg-surface-container-low transition-colors duration-state disabled:opacity-30"
                              disabled={item.quantity >= (product?.stock ?? Infinity)}
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="font-mono text-sm tabular-nums text-primary">{formatPrice(item.price * item.quantity, locale)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          {cart.length > 0 && (
            <div className="p-6 md:p-8 bg-surface-container-lowest border-t border-border space-y-5 box-border">
              <div className="space-y-2">
                <div className="flex justify-between font-mono text-[11px] tracking-[0.05em] text-muted-foreground uppercase">
                  <span>{t('subtotal')}</span>
                  <span className="tabular-nums">{formatPrice(cartTotal, locale)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-border">
                  <span className="font-headline text-xl text-primary">{t('total')}</span>
                  <span className="font-mono text-lg tabular-nums text-primary">{formatPrice(cartTotal, locale)}</span>
                </div>
              </div>

              <Link href="/checkout" className="block w-full" onClick={() => onOpenChange(false)}>
                <Button className="w-full h-12 bg-primary text-primary-foreground rounded-none uppercase tracking-[0.12em] font-semibold hover:bg-accent hover:text-accent-foreground transition-colors duration-state ease-state text-[11px]">
                  {t('checkout')} <ArrowRight className="ms-2 w-4 h-4 rtl:rotate-180" />
                </Button>
              </Link>

              <div className="flex items-center justify-center gap-2 font-mono text-[10px] text-muted-foreground tracking-[0.05em] uppercase">
                <ShieldCheck className="w-3 h-3" /> {t('secureCheckout')}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
