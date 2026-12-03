import { PlaceHolderImages } from './placeholder-images';

export type ProductCategory = 'Jewelry' | 'Leather' | 'Horology' | 'Eyewear';

export type LocalizedProductText = {
  name: string;
  description: string;
  materials: string;
  care: string;
};

export type Product = {
  id: string;
  sku: string;
  category: ProductCategory;
  price: number;
  stock: number;
  image: string;
  images: string[];
  featured?: boolean;
  localized: Record<'en' | 'ar', LocalizedProductText>;
};

export type LocalizedProduct = Product & LocalizedProductText;

export const CATEGORY_LABELS: Record<ProductCategory, Record<'en' | 'ar', string>> = {
  Jewelry: { en: 'Jewelry', ar: 'مجوهرات' },
  Leather: { en: 'Leather', ar: 'جلديات' },
  Horology: { en: 'Horology', ar: 'الساعات' },
  Eyewear: { en: 'Eyewear', ar: 'النظارات' },
};

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    sku: 'MP-JWL-001',
    category: 'Jewelry',
    price: 2450,
    stock: 4,
    image: PlaceHolderImages.find((img) => img.id === 'jewelry-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find((img) => img.id === 'jewelry-1')?.imageUrl || '',
      PlaceHolderImages.find((img) => img.id === 'jewelry-1-alt')?.imageUrl || '',
      'https://picsum.photos/seed/mp-jwl001/800/800',
    ],
    featured: true,
    localized: {
      en: {
        name: 'Éclat Diamond Pendant',
        description:
          'A round brilliant-cut diamond suspended on a fine 18k recycled yellow gold chain. The setting holds the stone at 7 mm above the collarbone, catching light without weight.',
        materials: '18k recycled yellow gold, 0.40ct brilliant-cut diamond (VS1, G)',
        care: 'Clean with a soft lint-free cloth. Remove before applying fragrance or cosmetics.',
      },
      ar: {
        name: 'قلادة إكلا الماسية',
        description:
          'ماسة دائرية brilliant-cut معلّقة على سلسلة رفيعة من ذهب أصفر معاد تدويره عيار 18k. يثبّت الإعداد الحجر على ارتفاع 7 mm فوق عظم الترقوة، ليلتقط الضوء دون ثقل.',
        materials: 'ذهب أصفر معاد تدويره عيار 18k، ماسة brilliant-cut بوزن 0.40ct (نقاء VS1، لون G)',
        care: 'نظّفيها بقطعة قماش ناعمة خالية من الوبر. انزعيها قبل وضع العطر أو مستحضرات التجميل.',
      },
    },
  },
  {
    id: 'p2',
    sku: 'MP-JWL-014',
    category: 'Jewelry',
    price: 680,
    stock: 9,
    image: PlaceHolderImages.find((img) => img.id === 'jewelry-2')?.imageUrl || '',
    images: [
      PlaceHolderImages.find((img) => img.id === 'jewelry-2')?.imageUrl || '',
      PlaceHolderImages.find((img) => img.id === 'jewelry-2-alt')?.imageUrl || '',
    ],
    localized: {
      en: {
        name: 'Filament Gold Band',
        description:
          'A 2 mm band in 18k recycled yellow gold with a satin interior and polished exterior. Worn alone or stacked, the profile sits flush against adjacent rings.',
        materials: '18k recycled yellow gold, 2 mm round profile',
        care: 'Store separately to preserve the satin finish. Polish with a jeweler cloth as needed.',
      },
      ar: {
        name: 'خاتم فيلامنت الذهبي',
        description:
          'خاتم بعرض 2 mm من ذهب أصفر معاد تدويره عيار 18k، بسطح داخلي ساتان وخارجي مصقول. يُرتدى منفردًا أو متراصًا، ويستقر بملاءمة تامة بجانب الخواتم المجاورة.',
        materials: 'ذهب أصفر معاد تدويره عيار 18k، مقطع دائري بعرض 2 mm',
        care: 'احفظيه منفصلًا للحفاظ على اللمسة الساتانية. لمّعيه بقطعة قماش المجوهرات عند الحاجة.',
      },
    },
  },
  {
    id: 'p3',
    sku: 'MP-LTH-003',
    category: 'Leather',
    price: 1280,
    stock: 6,
    image: PlaceHolderImages.find((img) => img.id === 'bag-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find((img) => img.id === 'bag-1')?.imageUrl || '',
      'https://picsum.photos/seed/mp-lth003/800/800',
    ],
    featured: true,
    localized: {
      en: {
        name: 'Atelier Box Calfskin Clutch',
        description:
          'A structured clutch cut from box calfskin, sized at 24 × 17 cm for evening essentials. The hidden magnetic closure keeps the silhouette uninterrupted.',
        materials: 'Box calfskin, suede lining, palladium-finish hardware',
        care: 'Store in the dust bag with tissue to maintain structure. Condition leather twice yearly.',
      },
      ar: {
        name: 'كلاتش الأتيليه من جلد العجل الصندوقي',
        description:
          'كلاتش مُهيكل مُقصوص من جلد العجل الصندوقي، بمقاس 24 × 17 cm لأساسيات الأمسية. يُبقي الإغلاق المغناطيسي المخفي الخط الخارجي نقيًا بلا انقطاع.',
        materials: 'جلد عجل صندوقي، بطانة شمواه، معدنيات بلمسة بالاديوم',
        care: 'احفظيه في كيس الغبار مع ورق حشو للحفاظ على شكله. عالجي الجلد مرتين سنويًا.',
      },
    },
  },
  {
    id: 'p4',
    sku: 'MP-LTH-007',
    category: 'Leather',
    price: 1850,
    stock: 3,
    image:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      'https://picsum.photos/seed/mp-lth007/800/800',
    ],
    localized: {
      en: {
        name: 'Heritage Saddle Tote',
        description:
          'A full-grain saddle leather tote with hand-stitched handles and solid brass hardware. The open interior accommodates a 13-inch document folio.',
        materials: 'Full-grain saddle leather, solid brass hardware, cotton twill lining',
        care: 'Avoid prolonged moisture exposure. Apply neutral leather balm to maintain suppleness.',
      },
      ar: {
        name: 'حقيبة هيريتاج السرجية',
        description:
          'حقيبة توت من جلد السرج كامل الحبيبات، بمقابض مخيطة يدويًا ومعدنيات من النحاس الأصفر المصمت. تستوعب المساحة الداخلية المفتوحة حافظة مستندات مقاس 13 بوصة.',
        materials: 'جلد سرج كامل الحبيبات، معدنيات نحاس أصفر مصمت، بطانة قطن تويل',
        care: 'تجنبي التعرض الطويل للرطوبة. استخدمي بلسم جلد محايد للحفاظ على الليونة.',
      },
    },
  },
  {
    id: 'p5',
    sku: 'MP-HRL-002',
    category: 'Horology',
    price: 3200,
    stock: 5,
    image: PlaceHolderImages.find((img) => img.id === 'watch-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find((img) => img.id === 'watch-1')?.imageUrl || '',
      'https://picsum.photos/seed/mp-hrl002/800/800',
    ],
    featured: true,
    localized: {
      en: {
        name: 'Meridian Automatic 38mm',
        description:
          'A 38 mm automatic with a hand-beveled sapphire crystal and brushed 316L steel case. The Swiss movement is visible through an exhibition caseback.',
        materials: '316L stainless steel, hand-beveled sapphire crystal, Swiss automatic movement',
        care: 'Water resistant to 50 m. Service every 3–5 years by a certified watchmaker.',
      },
      ar: {
        name: 'ميريديان أوتوماتيك 38mm',
        description:
          'ساعة أوتوماتيك بمقاس 38 mm مع كريستال ياقوت مشطوف يدويًا وعلبة من فولاذ 316L المصقول بالفرشاة. الحركة السويسرية ظاهرة من خلال غطاء خلفي استعراضي.',
        materials: 'فولاذ مقاوم للصدأ 316L، كريستال ياقوت مشطوف يدويًا، حركة سويسرية أوتوماتيك',
        care: 'مقاومة للماء حتى 50 m. تُصان كل 3–5 سنوات لدى صانع ساعات معتمد.',
      },
    },
  },
  {
    id: 'p6',
    sku: 'MP-HRL-011',
    category: 'Horology',
    price: 4800,
    stock: 2,
    image:
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    images: [
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      'https://picsum.photos/seed/mp-hrl011/800/800',
    ],
    localized: {
      en: {
        name: 'Heirloom Moonphase 36mm',
        description:
          'A 36 mm moonphase in 18k rose gold with a hand-painted enamel dial and alligator strap. The complication tracks the lunar cycle with a 29.5-day disc.',
        materials: '18k rose gold case, hand-beveled sapphire crystal, alligator strap, Swiss manual movement',
        care: 'Wind gently at the same hour daily. Keep away from magnetic fields and moisture.',
      },
      ar: {
        name: 'هيرلوم مونفيس 36mm',
        description:
          'ساعة أطوار القمر بمقاس 36 mm من ذهب وردي عيار 18k، مع ميناء مينا مرسوم يدويًا وسوار من جلد التمساح. تتعقب الإضافة دورة القمر عبر قرص مدته 29.5 يومًا.',
        materials: 'علبة ذهب وردي عيار 18k، كريستال ياقوت مشطوف يدويًا، سوار جلد تمساح، حركة سويسرية يدوية',
        care: 'املئيها برفق في الساعة نفسها يوميًا. أبعديها عن المجالات المغناطيسية والرطوبة.',
      },
    },
  },
  {
    id: 'p7',
    sku: 'MP-EYE-005',
    category: 'Eyewear',
    price: 420,
    stock: 11,
    image: PlaceHolderImages.find((img) => img.id === 'sunglasses-1')?.imageUrl || '',
    images: [
      PlaceHolderImages.find((img) => img.id === 'sunglasses-1')?.imageUrl || '',
      'https://picsum.photos/seed/mp-eye005/800/800',
    ],
    localized: {
      en: {
        name: 'Arche Acetate Frame',
        description:
          'A rectangular frame hand-polished from Japanese acetate with CR-39 lenses. The 48 mm lens width balances structure with a light temple profile.',
        materials: 'Japanese acetate, CR-39 lenses, barrel hinges',
        care: 'Clean lenses with the provided microfiber cloth. Store in the hard case when not worn.',
      },
      ar: {
        name: 'إطار آرك من الأسيتات',
        description:
          'إطار مستطيل مصقول يدويًا من الأسيتات الياباني مع عدسات CR-39. يوازن عرض العدسة 48 mm بين البنية وخفة الذراعين.',
        materials: 'أسيتات ياباني، عدسات CR-39، مفصلات أسطوانية',
        care: 'نظفي العدسات بقطعة المايكروفايبر المرفقة. احفظيها في العلبة الصلبة عند عدم ارتدائها.',
      },
    },
  },
  {
    id: 'p8',
    sku: 'MP-EYE-009',
    category: 'Eyewear',
    price: 560,
    stock: 7,
    image:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    images: [
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      'https://picsum.photos/seed/mp-eye009/800/800',
    ],
    localized: {
      en: {
        name: 'Lumière Titanium Aviator',
        description:
          'A titanium aviator with gradient mineral lenses and adjustable nose pads. At 18 g, the frame rests without pressure across extended wear.',
        materials: 'Grade 5 titanium, gradient mineral lenses, silicone nose pads',
        care: 'Rinse with lukewarm water after exposure to salt or sunscreen. Dry with a microfiber cloth.',
      },
      ar: {
        name: 'نظارة لوميير أفياتور من التيتانيوم',
        description:
          'إطار أفياتور من التيتانيوم بعدسات معدنية متدرجة ودعامات أنف قابلة للتعديل. بوزن 18 g، يستقر الإطار دون ضغط خلال الارتداء الطويل.',
        materials: 'تيتانيوم Grade 5، عدسات معدنية متدرجة، دعامات أنف سيليكون',
        care: 'اشطفيها بماء فاتر بعد التعرض للملح أو واقي الشمس. جففيها بقطعة قماش مايكروفايبر.',
      },
    },
  },
];

export const CATEGORIES = ['All', 'Jewelry', 'Leather', 'Horology', 'Eyewear'] as const;
export type CategoryFilter = (typeof CATEGORIES)[number];

export function getProductById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function getLocalizedProduct(product: Product, locale: 'en' | 'ar'): LocalizedProduct {
  return { ...product, ...product.localized[locale] };
}

export const MAX_PRODUCT_PRICE = Math.max(...PRODUCTS.map((p) => p.price));
export const MIN_PRODUCT_PRICE = Math.min(...PRODUCTS.map((p) => p.price));
