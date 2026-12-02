"use client"

import { useState } from 'react';
import { useCart } from '@/context/cart-context';
import { useVoiceCall } from '@/context/voice-call-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, ShieldCheck, Phone, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { saveOrder, createOrderFromCart } from '@/lib/orders';
import { track } from '@/lib/analytics';
import { OsmMap, type MapLocation } from '@/components/map';
import { reverseGeocode } from '@/lib/geocode';

const checkoutSchema = z.object({
  email: z.string().email('Valid email required'),
  fullName: z.string().min(2, 'Full name required').max(60),
  address: z.string().min(5, 'Address required'),
  city: z.string().min(2, 'City required'),
  postalCode: z.string().min(3, 'Postal code required'),
  country: z.string().min(2, 'Country required'),
  cardNumber: z.string().regex(/^\d{16}$/, '16-digit card number'),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'MM/YY'),
  cvc: z.string().regex(/^\d{3,4}$/, '3-4 digit CVC'),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart, isHydrated } = useCart();
  const { isCalling, startCall } = useVoiceCall();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const DEFAULT_CHECKOUT_CENTER: MapLocation = { lat: 15.3694, lng: 44.1910, label: 'Sanaa, Yemen' };
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const handleMapPick = async (location: MapLocation) => {
    setSelectedLocation(location);
    setIsGeocoding(true);
    const result = await reverseGeocode(location.lat, location.lng);
    setIsGeocoding(false);
    if (!result) return;
    if (result.address) form.setValue('address', result.address, { shouldDirty: true, shouldValidate: true });
    if (result.city) form.setValue('city', result.city, { shouldDirty: true, shouldValidate: true });
    if (result.postalCode) form.setValue('postalCode', result.postalCode, { shouldDirty: true, shouldValidate: true });
    if (result.country) form.setValue('country', result.country, { shouldDirty: true, shouldValidate: true });
  };

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: '',
      fullName: '',
      address: '',
      city: '',
      postalCode: '',
      country: '',
      cardNumber: '',
      expiry: '',
      cvc: '',
    },
  });

  const shipping = 0;
  const taxRate = 0.0;
  const tax = Math.round(cartTotal * taxRate);
  const total = cartTotal + shipping + tax;

  const onSubmit = (values: CheckoutValues) => {
    if (cart.length === 0) {
      toast({ title: "Selection empty", description: "Add pieces to your selection before checkout.", variant: "destructive" });
      return;
    }
    const order = createOrderFromCart({ email: values.email, items: cart, subtotal: cartTotal });
    saveOrder(order);
    track('purchase', { total: order.total, count: cart.length, orderId: order.id });
    setOrderId(order.id);
    setIsSuccess(true);
    toast({
      title: "Order confirmed",
      description: `Order ${order.id} confirmed. A confirmation has been prepared for ${values.email}.`,
    });
    clearCart();
  };

  if (!isHydrated) {
    return <div className="min-h-screen bg-background text-foreground flex items-center justify-center font-mono text-xs tracking-[0.08em] uppercase text-muted-foreground">Loading selection…</div>;
  }

  if (isSuccess && orderId) {
    return (
      <div className="min-h-screen bg-background text-foreground p-6 md:p-12 lg:p-24 flex items-center justify-center">
        <div className="max-w-lg w-full text-center space-y-8 border border-border bg-surface-container-lowest p-10 md:p-14">
          <div className="w-14 h-14 mx-auto border border-accent/40 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-accent" />
          </div>
          <div className="space-y-2">
            <p className="editorial-eyebrow text-accent">Maison Papillon</p>
            <h1 className="text-3xl md:text-4xl font-headline font-medium tracking-tight text-primary">Order Confirmed</h1>
            <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">Reference {orderId}</p>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed font-body max-w-sm mx-auto">
            A confirmation has been prepared. Your selected pieces are being curated for insured delivery.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/shop">
              <Button className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
                Continue Browsing
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="border-border text-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
                Return Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fieldClass = "bg-background border-border text-foreground rounded-none h-11 font-body focus-visible:ring-accent focus-visible:border-accent";
  const labelClass = "text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-maison px-4 md:px-8 py-10 md:py-14">
        <header className="flex flex-col md:flex-row justify-between gap-6 items-start md:items-end mb-12 pb-8 border-b border-border">
          <div className="space-y-3">
            <Link href="/cart" className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground hover:text-accent transition-colors duration-state">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Selection
            </Link>
            <p className="editorial-eyebrow text-accent">Secure Checkout</p>
            <h1 className="text-4xl md:text-5xl font-headline font-normal tracking-[-0.02em] text-primary">Checkout</h1>
          </div>
          <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-accent" /> Encrypted transaction
          </p>
        </header>

        {cart.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border bg-surface-container-low/30">
            <p className="font-headline text-3xl text-primary mb-3">Your selection is empty</p>
            <p className="text-muted-foreground font-body mb-8">Discover pieces from the collection.</p>
            <Link href="/shop">
              <Button className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] h-11 px-6">
                Browse Collection
              </Button>
            </Link>
          </div>
        ) : (
          <main className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Form */}
            <section className="lg:col-span-7 space-y-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                  <div className="border border-border bg-surface-container-lowest p-6 md:p-8 space-y-6">
                    <h2 className="editorial-eyebrow text-primary pb-4 border-b border-border">Contact &amp; Delivery</h2>
                    <div className="grid gap-5">
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem><FormLabel className={labelClass}>Email</FormLabel><FormControl><Input type="email" autoComplete="email" placeholder="you@example.com" className={fieldClass} {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="fullName" render={({ field }) => (
                        <FormItem><FormLabel className={labelClass}>Full Name</FormLabel><FormControl><Input autoComplete="name" placeholder="Alexandra Moreau" className={fieldClass} {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="address" render={({ field }) => (
                        <FormItem><FormLabel className={labelClass}>Address</FormLabel><FormControl><Input autoComplete="address-line1" placeholder="12 Rue du Faubourg" className={fieldClass} {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="city" render={({ field }) => (
                          <FormItem><FormLabel className={labelClass}>City</FormLabel><FormControl><Input autoComplete="address-level2" placeholder="Paris" className={fieldClass} {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="postalCode" render={({ field }) => (
                          <FormItem><FormLabel className={labelClass}>Postal Code</FormLabel><FormControl><Input autoComplete="postal-code" placeholder="75008" className={fieldClass} {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <FormField control={form.control} name="country" render={({ field }) => (
                        <FormItem><FormLabel className={labelClass}>Country</FormLabel><FormControl><Input autoComplete="country-name" placeholder="France" className={fieldClass} {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="space-y-3 pt-2">
                        <p className={labelClass}>Delivery Location (Optional)</p>
                        <p className="text-xs text-muted-foreground font-body leading-relaxed">Click the map to drop a pin. Address fields update when available; you can edit them before placing the order.</p>
                        <OsmMap
                          center={selectedLocation ?? DEFAULT_CHECKOUT_CENTER}
                          marker={selectedLocation}
                          zoom={selectedLocation ? 15 : 12}
                          interactive
                          onPick={handleMapPick}
                          className="h-[280px] md:h-[320px]"
                        />
                        {isGeocoding && <p className="font-mono text-[10px] tracking-[0.05em] uppercase text-muted-foreground">Resolving address…</p>}
                      </div>
                    </div>
                  </div>

                  <div className="border border-border bg-surface-container-lowest p-6 md:p-8 space-y-6">
                    <h2 className="editorial-eyebrow text-primary pb-4 border-b border-border">Payment</h2>
                    <div className="grid gap-5">
                      <FormField control={form.control} name="cardNumber" render={({ field }) => (
                        <FormItem><FormLabel className={labelClass}>Card Number</FormLabel><FormControl><Input autoComplete="cc-number" inputMode="numeric" placeholder="4242424242424242" maxLength={16} className={`${fieldClass} font-mono tracking-[0.05em]`} {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="expiry" render={({ field }) => (
                          <FormItem><FormLabel className={labelClass}>Expiry (MM/YY)</FormLabel><FormControl><Input autoComplete="cc-exp" inputMode="numeric" placeholder="12/28" className={`${fieldClass} font-mono`} {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="cvc" render={({ field }) => (
                          <FormItem><FormLabel className={labelClass}>CVC</FormLabel><FormControl><Input autoComplete="cc-csc" inputMode="numeric" placeholder="123" className={`${fieldClass} font-mono`} {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.05em] text-muted-foreground flex items-center gap-2 uppercase">
                        <ShieldCheck className="w-3 h-3 text-accent" /> Demo checkout — no real charge. Use test card 4242…
                      </p>
                    </div>
                  </div>

                  <Button type="submit" className="w-full h-13 md:h-14 bg-primary hover:bg-accent hover:text-accent-foreground text-primary-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-state ease-state">
                    Complete Order — ${total.toLocaleString()}
                  </Button>
                </form>
              </Form>
            </section>

            {/* Summary */}
            <section className="lg:col-span-5">
              <div className="bg-surface-container-lowest border border-border p-6 md:p-8 space-y-6 lg:sticky lg:top-10">
                <h2 className="editorial-eyebrow text-primary pb-4 border-b border-border">Order Summary</h2>
                <div className="space-y-5 max-h-[40vh] overflow-auto pr-1">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-4 items-start">
                      <div className="relative w-16 h-20 bg-surface-container-low overflow-hidden border border-border shrink-0">
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                        <span className="absolute -top-1.5 -right-1.5 bg-accent text-accent-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-mono">{item.quantity}</span>
                      </div>
                      <div className="flex-1 min-w-0 pt-1">
                        <h3 className="font-headline text-base text-primary truncate">{item.name}</h3>
                        {item.sku && <p className="font-mono text-[10px] tracking-[0.05em] text-muted-foreground uppercase mt-0.5">{item.sku}</p>}
                        <p className="font-mono text-[11px] text-muted-foreground tabular-nums mt-1">Qty {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-3 pt-4 border-t border-border font-body text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span><span className="font-mono tabular-nums">${cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span><span className="font-mono text-[11px] tracking-[0.05em] uppercase text-accent">Complimentary</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax</span><span className="font-mono tabular-nums">${tax.toLocaleString()}</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between items-baseline text-primary">
                    <span className="font-headline text-xl">Total</span>
                    <span className="font-mono text-lg tabular-nums">${total.toLocaleString()}</span>
                  </div>
                </div>
                {!isCalling && cart[0] && (
                  <Button
                    variant="outline"
                    onClick={() => startCall({ name: cart[0].name, materials: "selected pieces" })}
                    className="w-full h-11 border-border text-foreground hover:bg-surface-container-low rounded-none uppercase tracking-[0.12em] font-semibold text-[11px]"
                  >
                    <Phone className="w-4 h-4 mr-2" /> Consult Stylist
                  </Button>
                )}
                <div className="flex items-center justify-center gap-2 font-mono text-[10px] text-muted-foreground tracking-[0.05em] uppercase">
                  <ShieldCheck className="w-3 h-3" /> Secure checkout
                </div>
              </div>
            </section>
          </main>
        )}
      </div>
    </div>
  );
}