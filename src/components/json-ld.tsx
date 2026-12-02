export function OrganizationJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Maison Papillon',
    url: 'https://maisonpapillon.example.com',
    description: 'Fine jewelry, sculpted leather goods, and heirloom horology & eyewear for discerning collectors.',
    logo: 'https://maisonpapillon.example.com/favicon.ico',
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function ProductJsonLd({ product }: { product: { name: string; description: string; image: string; price: number; sku: string; category: string; id: string; stock?: number } }) {
  const availability = product.stock === 0
    ? 'https://schema.org/OutOfStock'
    : 'https://schema.org/InStock';
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    sku: product.sku,
    category: product.category,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability,
      url: 'https://maisonpapillon.example.com/product/' + product.id,
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
