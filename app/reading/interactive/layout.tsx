import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Đối thoại cùng Mèo Vàng',
  description: 'Vừa trò chuyện vừa nhặt thêm bài bổ trợ, rẽ nhánh tối đa 20 lá để gỡ từng nút thắt.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
