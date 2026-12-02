import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Style Atelier',
  description: 'Describe an occasion or share a look, and the Maison Papillon private stylist will cite pieces from the collection.',
};

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
