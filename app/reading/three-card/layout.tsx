import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Trải ba lá',
  description: 'Quá khứ — Hiện tại — Tương lai: nhìn trọn dòng chảy câu chuyện qua ba lá bài.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
