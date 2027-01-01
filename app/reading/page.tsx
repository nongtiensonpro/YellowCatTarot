import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { ArrowRight, KeyRound, MessageCircle, Sparkles, Star } from 'lucide-react';
import SpreadDiagram, { type SpreadDiagramVariant } from '@/components/SpreadDiagram';
import AppFooter from '@/components/layout/AppFooter';

export const metadata: Metadata = {
  title: 'Trải bài Tarot',
  description:
    'Chọn kiểu trải bài phù hợp: Một lá, Ba lá, Celtic Cross, Đối thoại cùng Mèo Vàng, Bàn trải tự do hoặc Reader Studio.',
};

interface ReadingMode {
  href: string;
  title: string;
  desc: string;
  meta: string;
  diagram: SpreadDiagramVariant;
  badge?: string;
  accent?: boolean;
}

const MODES: ReadingMode[] = [
  {
    href: '/reading/single',
    title: 'Một lá',
    desc: 'Một thông điệp cô đọng cho câu hỏi nhanh hoặc năng lượng của ngày hôm nay.',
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
    href: '/reading/celtic-cross',
    title: 'Celtic Cross',
    desc: 'Mười lá bài kinh điển để bóc tách toàn diện một vấn đề phức tạp.',
    meta: '~8 phút',
    diagram: 'celtic',
  },
  {
    href: '/reading/interactive',
    title: 'Đối thoại cùng Mèo Vàng',
    desc: 'Vừa trò chuyện vừa nhặt thêm bài, rẽ nhánh tới 20 lá để gỡ từng nút thắt.',
    meta: 'Chuyên sâu',
    diagram: 'chat',
    badge: 'Mới',
    accent: true,
  },
  {
    href: '/reading/free',
    title: 'Bàn trải tự do',
    desc: 'Tự nhặt bài, kéo thả, xoay, khóa và ghi chú từng lá theo cách của bạn.',
    meta: 'Tự luận giải',
    diagram: 'free',
  },
  {
    href: '/reading/reader-studio',
    title: 'Reader Studio',
    desc: 'Hóa thân thành người đọc bài bên bàn gỗ, ánh nến và sổ ghi chép Grimoire.',
    meta: 'Trải nghiệm',
    diagram: 'studio',
    badge: 'Mới',
  },
];

export default function ReadingHub() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Không gian trải bài</span>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Hôm nay, bạn muốn hỏi điều gì?
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-secondary">
              Chọn cách trải bài hợp với câu hỏi và thời gian của bạn. Mỗi kiểu đều có thể rút bài ngay, xem nghĩa
              từng lá và nhận luận giải từ Mèo Vàng.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs text-ink-secondary">
            <KeyRound className="h-3.5 w-3.5 text-gold" strokeWidth={1.75} aria-hidden="true" />
            Luận giải AI dùng API key trong Cài đặt
          </div>
        </div>

        {/* Mode grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((mode) => (
            <Link
              key={mode.href}
              href={mode.href}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-surface p-6 shadow-[var(--shadow-warm)] transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[var(--shadow-lift)] ${
                mode.accent ? 'border-gold/50' : 'border-line'
              }`}
            >
              {mode.accent && (
                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gold-soft blur-2xl" aria-hidden="true" />
              )}
              <div className="relative">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <SpreadDiagram variant={mode.diagram} className="h-28 w-44 -ml-2 text-gold" />
                  {mode.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">
                      {mode.badge === 'Phổ biến' ? (
                        <Star className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                      )}
                      {mode.badge}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-ink group-hover:text-gold">
                  {mode.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{mode.desc}</p>
              </div>
              <div className="relative mt-6 flex items-center justify-between text-sm">
                <span className="text-ink-muted">{mode.meta}</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-secondary transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-bg">
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Guide tip */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-surface/60 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold">
              <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="text-sm leading-relaxed text-ink-secondary">
              <span className="font-semibold text-ink">Chưa biết bắt đầu từ đâu?</span> Một lá là đủ cho câu hỏi
              nhanh. Ba lá hợp với những câu chuyện đang chuyển động. Còn khi lòng còn nhiều nút thắt, hãy thử
              Đối thoại cùng Mèo Vàng.
            </p>
          </div>
          <Link
            href="/reading/three-card"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-ink"
          >
            Bắt đầu với Ba lá
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <AppFooter />
    </div>
  );
}
