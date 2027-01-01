import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Thư viện bài',
  description:
    'Tra cứu 9 bộ bài Tarot và Oracle: Rider-Waite-Smith, Thoth, Marseille, Lenormand, Light Seer’s, Modern Witch, YOLO, Kittycorn và Moonlight Senshi.',
};

export default function CardsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
