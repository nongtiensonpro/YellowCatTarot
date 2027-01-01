import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reader Studio',
  description: 'Hóa thân thành người đọc bài bên bàn gỗ, ánh nến và sổ ghi chép Grimoire.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
