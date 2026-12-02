import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Collection',
  description: 'Fine jewelry, sculpted leather goods, heirloom horology, and eyewear from the Maison Papillon collection.',
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
