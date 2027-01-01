import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hồ sơ Mèo Vàng',
  description: 'Tính cách, giao thức chữa lành, cẩm nang đối thoại và căn gác Ghibli của Mèo Vàng — người giữ bàn bài Tarot.',
};

export default function MeoVangLayout({ children }: { children: React.ReactNode }) {
  return children;
}
