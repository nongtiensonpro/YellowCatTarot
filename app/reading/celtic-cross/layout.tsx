import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Celtic Cross',
  description: 'Trải bài Celtic Cross mười lá để phân tích toàn diện một vấn đề phức tạp.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
