import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Rút một lá bài',
  description: 'Nhận một thông điệp gọn gàng cho câu hỏi nhanh hoặc năng lượng hôm nay.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
