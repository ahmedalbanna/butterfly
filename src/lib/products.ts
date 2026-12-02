import { PlaceHolderImages } from './placeholder-images';

export type ProductCategory = 'Jewelry' | 'Leather' | 'Horology' | 'Eyewear';

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  description: string;
  materials: string;
  care: string;
  image: string;
  images: string[];
  featured?: boolean;
};

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    sku: 'MP-JWL-001',
    name: 'Éclat Diamond Pendant',
    category: 'Jewelry',
    price: 2450,
    stock: 4,
    description: 'A round brilliant-cut diamond suspended on a fine 18k recycled yellow gold chain. The setting holds the stone at 7 mm above the collarbone, catching light without weight.',
    materials: '18k recycled yellow gold, 0.40ct brilliant-cut diamond (VS1, G)',
    care: 'Clean with a soft lint-free cloth. Remove before applying fragrance or cosmetics.',
    image: PlaceHolderImages.find(img => img.id === 'jewelry-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find(img => img.id === 'jewelry-1')?.imageUrl || '',
      PlaceHolderImages.find(img => img.id === 'jewelry-1-alt')?.imageUrl || '',
      'https://picsum.photos/seed/mp-jwl001/800/800',
    ],
    featured: true,
  },
  {
    id: 'p2',
    sku: 'MP-JWL-014',
    name: 'Filament Gold Band',
    category: 'Jewelry',
    price: 680,
    stock: 9,
    description: 'A 2 mm band in 18k recycled yellow gold with a satin interior and polished exterior. Worn alone or stacked, the profile sits flush against adjacent rings.',
    materials: '18k recycled yellow gold, 2 mm round profile',
    care: 'Store separately to preserve the satin finish. Polish with a jeweler cloth as needed.',
    image: PlaceHolderImages.find(img => img.id === 'jewelry-2')?.imageUrl || '',
    images: [
      PlaceHolderImages.find(img => img.id === 'jewelry-2')?.imageUrl || '',
      PlaceHolderImages.find(img => img.id === 'jewelry-2-alt')?.imageUrl || '',
    ],
  },
  {
    id: 'p3',
    sku: 'MP-LTH-003',
    name: 'Atelier Box Calfskin Clutch',
    category: 'Leather',
    price: 1280,
    stock: 6,
    description: 'A structured clutch cut from box calfskin, sized at 24 × 17 cm for evening essentials. The hidden magnetic closure keeps the silhouette uninterrupted.',
    materials: 'Box calfskin, suede lining, palladium-finish hardware',
    care: 'Store in the dust bag with tissue to maintain structure. Condition leather twice yearly.',
    image: PlaceHolderImages.find(img => img.id === 'bag-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find(img => img.id === 'bag-1')?.imageUrl || '',
      'https://picsum.photos/seed/mp-lth003/800/800',
    ],
    featured: true,
  },
  {
    id: 'p4',
    sku: 'MP-LTH-007',
    name: 'Heritage Saddle Tote',
    category: 'Leather',
    price: 1850,
    stock: 3,
    description: 'A full-grain saddle leather tote with hand-stitched handles and solid brass hardware. The open interior accommodates a 13-inch document folio.',
    materials: 'Full-grain saddle leather, solid brass hardware, cotton twill lining',
    care: 'Avoid prolonged moisture exposure. Apply neutral leather balm to maintain suppleness.',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      'https://picsum.photos/seed/mp-lth007/800/800',
    ],
  },
  {
    id: 'p5',
    sku: 'MP-HRL-002',
    name: 'Meridian Automatic 38mm',
    category: 'Horology',
    price: 3200,
    stock: 5,
    description: 'A 38 mm automatic with a hand-beveled sapphire crystal and brushed 316L steel case. The Swiss movement is visible through an exhibition caseback.',
    materials: '316L stainless steel, hand-beveled sapphire crystal, Swiss automatic movement',
    care: 'Water resistant to 50 m. Service every 3–5 years by a certified watchmaker.',
    image: PlaceHolderImages.find(img => img.id === 'watch-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find(img => img.id === 'watch-1')?.imageUrl || '',
      'https://picsum.photos/seed/mp-hrl002/800/800',
    ],
    featured: true,
  },
  {
    id: 'p6',
    sku: 'MP-HRL-011',
    name: 'Heirloom Moonphase 36mm',
    category: 'Horology',
    price: 4800,
    stock: 2,
    description: 'A 36 mm moonphase in 18k rose gold with a hand-painted enamel dial and alligator strap. The complication tracks the lunar cycle with a 29.5-day disc.',
    materials: '18k rose gold case, hand-beveled sapphire crystal, alligator strap, Swiss manual movement',
    care: 'Wind gently at the same hour daily. Keep away from magnetic fields and moisture.',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      'https://picsum.photos/seed/mp-hrl011/800/800',
    ],
  },
  {
    id: 'p7',
    sku: 'MP-EYE-005',
    name: 'Arche Acetate Frame',
    category: 'Eyewear',
    price: 420,
    stock: 11,
    description: 'A rectangular frame hand-polished from Japanese acetate with CR-39 lenses. The 48 mm lens width balances structure with a light temple profile.',
    materials: 'Japanese acetate, CR-39 lenses, barrel hinges',
    care: 'Clean lenses with the provided microfiber cloth. Store in the hard case when not worn.',
    image: PlaceHolderImages.find(img => img.id === 'sunglasses-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find(img => img.id === 'sunglasses-1')?.imageUrl || '',
      'https://picsum.photos/seed/mp-eye005/800/800',
    ],
  },
  {
    id: 'p8',
    sku: 'MP-EYE-009',
    name: 'Lumière Titanium Aviator',
    category: 'Eyewear',
    price: 560,
    stock: 7,
    description: 'A titanium aviator with gradient mineral lenses and adjustable nose pads. At 18 g, the frame rests without pressure across extended wear.',
    materials: 'Grade 5 titanium, gradient mineral lenses, silicone nose pads',
    care: 'Rinse with lukewarm water after exposure to salt or sunscreen. Dry with a microfiber cloth.',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      'https://picsum.photos/seed/mp-eye009/800/800',
    ],
  },
];

export const CATEGORIES = ['All', 'Jewelry', 'Leather', 'Horology', 'Eyewear'] as const;
export type CategoryFilter = typeof CATEGORIES[number];

export function getProductById(id: string) {
  return PRODUCTS.find(p => p.id === id);
}

export const MAX_PRODUCT_PRICE = Math.max(...PRODUCTS.map(p => p.price));
export const MIN_PRODUCT_PRICE = Math.min(...PRODUCTS.map(p => p.price));