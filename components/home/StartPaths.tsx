import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SpreadDiagram, { type SpreadDiagramVariant } from '@/components/SpreadDiagram';

const START_PATHS: Array<{
  href: string;
  title: string;
  desc: string;
  meta: string;
  diagram: SpreadDiagramVariant;
  badge?: string;
}> = [
  {
    href: '/reading/single',
    title: 'Một lá',
    desc: 'Một thông điệp gọn gàng cho câu hỏi nhanh hoặc năng lượng hôm nay.',
    meta: '~1 phút',
    diagram: 'single',
  },
  {
    href: '/reading/three-card',
    title: 'Ba lá',
    desc: 'Quá khứ — Hiện tại — Tương lai, nhìn trọn dòng chảy của câu chuyện.',
    meta: '~3 phút',
    diagram: 'three',
    badge: 'Phổ biến',
  },
  {
    href: '/reading/interactive',
    title: 'Đối thoại cùng Mèo Vàng',
    desc: 'Trò chuyện sâu, nhặt thêm bài khi cần và cùng gỡ từng nút thắt.',
    meta: 'Chuyên sâu',
    diagram: 'chat',
    badge: 'Mới',
  },
];

const MORE_PATHS: Array<{
  href: string;
  title: string;
  desc: string;
  diagram: SpreadDiagramVariant;
}> = [
  {
    href: '/reading/celtic-cross',
    title: 'Celtic Cross',
    desc: '10 lá — phân tích toàn diện vấn đề phức tạp.',
    diagram: 'celtic',
  },
  {
    href: '/reading/free',
    title: 'Bàn trải tự do',
    desc: 'Kéo thả, xoay, ghi chú và tự sắp bàn theo cách của bạn.',
    diagram: 'free',
  },
  {
    href: '/reading/reader-studio',
    title: 'Reader Studio',
    desc: 'Góc nhìn người đọc bài: bàn gỗ, ánh nến, sổ ghi chép.',
    diagram: 'studio',
  },
];

export default function StartPaths() {
  return (
    <section className="relative mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Bắt đầu</span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Hôm nay bạn muốn hỏi điều gì?
          </h2>
        </div>
        <Link
          href="/reading"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-ink"
        >
          Xem tất cả kiểu trải bài
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {START_PATHS.map((path) => (
          <Link
            key={path.href}
            href={path.href}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[var(--shadow-lift)]"
          >
            <div>
              <div className="mb-4 flex items-start justify-between gap-3">
                <SpreadDiagram variant={path.diagram} className="h-28 w-44 -ml-2 text-gold" />
                {path.badge && (
                  <span className="rounded-full border border-gold/30 bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">
                    {path.badge}
                  </span>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold text-ink group-hover:text-gold">
                {path.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{path.desc}</p>
            </div>
            <div className="mt-6 flex items-center justify-between text-sm">
              <span className="text-ink-muted">{path.meta}</span>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-secondary transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-bg">
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {MORE_PATHS.map((path) => (
          <Link
            key={path.href}
            href={path.href}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-surface/60 p-4 transition-colors hover:border-gold hover:bg-surface"
          >
            <SpreadDiagram variant={path.diagram} className="h-16 w-20 shrink-0 text-gold" />
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold text-ink group-hover:text-gold">{path.title}</h3>
              <p className="mt-0.5 text-[13px] leading-snug text-ink-secondary">{path.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
