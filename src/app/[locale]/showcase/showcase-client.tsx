'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Navbar } from '@/components/navbar';
import { PRODUCTS, getLocalizedProduct } from '@/lib/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { generateAccessorySuggestions } from '@/ai/flows/generate-accessory-suggestions';
import { useToast } from '@/hooks/use-toast';
import { Wand2, ShoppingBag, Loader2 } from 'lucide-react';
import { track } from '@/lib/analytics';
import { useCart } from '@/context/cart-context';
import { Link } from '@/i18n/navigation';
import { formatPrice } from '@/lib/format';

export default function ShowcaseClient() {
  const [styleDescription, setStyleDescription] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { addToCart } = useCart();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast({ title: 'Image too large', description: 'Use an image under 4 MB.', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageUri(reader.result as string);
      setStyleDescription('');
    };
    reader.readAsDataURL(file);
  };

  const handleSuggest = async () => {
    if (!imageUri && !styleDescription.trim()) {
      toast({ title: 'Input required', description: 'Describe an occasion or upload an image of a look.', variant: 'destructive' });
      return;
    }
    if (imageUri && styleDescription.trim()) {
      toast({ title: 'Choose one input', description: 'Use either an image or a description, not both.', variant: 'destructive' });
      return;
    }
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await generateAccessorySuggestions(
        imageUri ? { imageUri } : { styleDescription: styleDescription.trim() }
      );
      setSuggestions(result.suggestions || []);
      track('stylist_message', { source: 'style_atelier', count: (result.suggestions || []).length });
      if (!result.suggestions?.length) {
        toast({ title: 'No suggestions', description: 'The stylist could not match pieces to this input. Try a more specific description.' });
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      toast({ title: 'Stylist unavailable', description: msg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedProducts = suggestions
    .map((name) => PRODUCTS.find((p) => p.localized.en.name === name))
    .filter(Boolean) as typeof PRODUCTS;

  const handleAdd = (p: (typeof PRODUCTS)[number]) => {
    const en = getLocalizedProduct(p, 'en');
    if (p.stock === 0) {
      toast({ title: 'Unavailable', description: `${en.name} is currently unavailable.`, variant: 'destructive' });
      return;
    }
    addToCart({ id: p.id, name: en.name, price: p.price, image: p.image, sku: p.sku });
    track('add_to_bag', { productId: p.id, price: p.price, sku: p.sku, source: 'style_atelier' });
    toast({ title: 'Added to selection', description: `${en.name} (${p.sku}) added to your selection.` });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-maison w-full px-4 md:px-8 py-12 md:py-16 flex-1">
        <header className="mb-12 md:mb-16 max-w-3xl">
          <p className="editorial-eyebrow text-accent mb-4">Style Atelier</p>
          <h1 className="font-headline text-4xl md:text-6xl font-normal tracking-[-0.02em] leading-[1.08] text-primary mb-5">
            Grounded Guidance
          </h1>
          <p className="font-body text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl">
            Describe an occasion, material preference, or silhouette — or share a photograph of a look. The private stylist cites exact pieces from the Maison Papillon collection.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <section className="lg:col-span-5 space-y-8">
            <div className="border border-border bg-surface-container-lowest p-6 md:p-8 space-y-8">
              <div className="space-y-3">
                <Label htmlFor="style-desc" className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">Describe the occasion</Label>
                <Textarea
                  id="style-desc"
                  value={styleDescription}
                  onChange={(e) => { setStyleDescription(e.target.value); if (e.target.value) setImageUri(null); }}
                  placeholder="Evening reception in Paris, black silk dress, preference for 18k yellow gold and clean lines…"
                  className="min-h-[140px] rounded-none border-border bg-background font-body text-sm leading-relaxed focus-visible:ring-accent"
                />
              </div>

              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-border" />
                <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-muted-foreground">Or</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="space-y-3">
                <Label htmlFor="style-image" className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">Upload a photograph</Label>
                <div className="relative">
                  <Input
                    id="style-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="rounded-none border-border bg-background file:font-mono file:text-[10px] file:uppercase file:tracking-[0.08em] file:border-0 file:bg-surface-container-low file:text-foreground file:me-4 file:px-3 file:py-1"
                  />
                </div>
                {imageUri && (
                  <div className="relative aspect-[4/3] bg-surface-container-low border border-border overflow-hidden mt-3">
                    <Image src={imageUri} alt="Uploaded look" fill className="object-cover" unoptimized />
                    <button
                      onClick={() => setImageUri(null)}
                      aria-label="Remove uploaded image"
                      className="absolute top-2 end-2 bg-background/95 border border-border px-3 py-1 font-mono text-[10px] tracking-[0.08em] uppercase hover:text-accent transition-colors duration-state"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <Button
                onClick={handleSuggest}
                disabled={isLoading}
                className="w-full h-12 bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase tracking-[0.12em] font-semibold text-[11px] transition-colors duration-state ease-state disabled:opacity-40"
              >
                {isLoading ? <Loader2 className="w-4 h-4 me-2 animate-spin" /> : <Wand2 className="w-4 h-4 me-2" />}
                {isLoading ? 'Consulting the archive…' : 'Request Curation'}
              </Button>

              <p className="font-mono text-[10px] tracking-[0.03em] text-muted-foreground leading-relaxed">
                Suggestions are grounded in the Maison Papillon catalog. AI guidance requires NVIDIA_API_KEY or OPENAI_API_KEY.
              </p>
            </div>
          </section>

          <section className="lg:col-span-7" aria-label="Suggested pieces">
            <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-border">
              <p className="editorial-eyebrow text-primary">Cited Pieces</p>
              {suggestedProducts.length > 0 && (
                <span className="font-mono text-[11px] tracking-[0.05em] text-muted-foreground tabular-nums">{suggestedProducts.length} suggestions</span>
              )}
            </div>

            {isLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-4 border border-border bg-surface-container-low/30">
                <Loader2 className="w-5 h-5 text-accent animate-spin" />
                <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">Reviewing the collection</p>
              </div>
            ) : suggestedProducts.length === 0 ? (
              <div className="py-20 text-center border border-dashed border-border bg-surface-container-low/30 px-6">
                <p className="font-headline text-2xl text-primary mb-2">Awaiting your direction</p>
                <p className="text-sm text-muted-foreground font-body max-w-md mx-auto leading-relaxed">
                  Share an occasion, material preference, or photograph. The stylist will cite exact pieces with catalog references.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10">
                {suggestedProducts.map((product) => {
                  const en = getLocalizedProduct(product, 'en');
                  return (
                    <article key={product.id} className="group flex flex-col">
                      <Link href={`/product/${product.id}`} className="block relative aspect-[3/4] bg-surface-container-low overflow-hidden border border-border">
                        <Image
                          src={product.image}
                          alt={en.name}
                          fill
                          className="object-cover transition-transform duration-reveal ease-reveal group-hover:scale-[1.03]"
                          sizes="(max-width: 640px) 100vw, 33vw"
                        />
                        {product.stock === 0 && (
                          <div className="absolute top-3 start-3 bg-background/95 border border-border px-3 py-1">
                            <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-muted-foreground">Unavailable</span>
                          </div>
                        )}
                      </Link>
                      <div className="pt-4 flex flex-col gap-3 flex-1">
                        <div className="space-y-1.5">
                          <p className="font-mono text-[11px] tracking-[0.05em] text-muted-foreground uppercase">{product.sku}</p>
                          <Link href={`/product/${product.id}`} className="block">
                            <h2 className="font-headline text-xl font-medium leading-snug text-primary group-hover:text-accent transition-colors duration-state">
                              {en.name}
                            </h2>
                          </Link>
                          <p className="font-body text-sm text-muted-foreground line-clamp-2 leading-relaxed">{en.materials}</p>
                        </div>
                        <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-3">
                          <span className="font-mono text-sm tabular-nums text-primary">{formatPrice(product.price, 'en')}</span>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAdd(product)}
                              variant="outline"
                              disabled={product.stock === 0}
                              className="rounded-none border-border hover:bg-primary hover:text-primary-foreground hover:border-primary uppercase text-[10px] tracking-[0.12em] font-semibold h-9 px-3 transition-colors duration-state disabled:opacity-40"
                            >
                              <ShoppingBag className="w-3.5 h-3.5 me-1.5" aria-hidden="true" /> {product.stock === 0 ? 'Unavailable' : 'Pair in Look'}
                            </Button>
                            <Link href={`/product/${product.id}`}>
                              <Button variant="ghost" className="rounded-none uppercase text-[10px] tracking-[0.12em] font-semibold h-9 px-3 text-muted-foreground hover:text-accent">
                                Inspect
                              </Button>
                            </Link>
                          </div>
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
