import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Your Selection',
  description: 'Your Maison Papillon selection — fine jewelry, sculpted leather, heirloom horology, and eyewear.',
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
