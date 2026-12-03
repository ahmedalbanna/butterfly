type OrganizationJsonLdProps = {
  locale?: string;
  description?: string;
};

export function OrganizationJsonLd({
  locale = 'en',
  description = 'Fine jewelry, sculpted leather goods, and heirloom horology & eyewear for discerning collectors.',
}: OrganizationJsonLdProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Maison Papillon',
    url: 'https://maisonpapillon.example.com',
    description,
    logo: 'https://maisonpapillon.example.com/favicon.ico',
    inLanguage: locale,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

type ProductJsonLdProduct = {
  name: string;
  description: string;
  image: string;
  price: number;
  sku: string;
  category: string;
  id: string;
  stock?: number;
};

export function ProductJsonLd({
  product,
  locale = 'en',
}: {
  product: ProductJsonLdProduct;
  locale?: string;
}) {
  const availability = product.stock === 0
    ? 'https://schema.org/OutOfStock'
    : 'https://schema.org/InStock';
  const prefix = locale === 'ar' ? '' : `/${locale}`;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    sku: product.sku,
    category: product.category,
    inLanguage: locale,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability,
      url: `https://maisonpapillon.example.com${prefix}/product/${product.id}`,
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
