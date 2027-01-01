import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bàn trải tự do',
  description: 'Tự nhặt bài, kéo thả, xoay, khóa và ghi chú từng lá trên bàn trải bài 2D.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
