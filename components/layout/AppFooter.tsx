import React from 'react';
import Link from 'next/link';
import { Cat, Heart } from 'lucide-react';

export default function AppFooter() {
  return (
    <footer className="relative z-10 mt-auto w-full border-t border-line bg-surface/40">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-4 py-10 text-sm text-ink-secondary sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold-soft text-gold">
            <Cat className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-base font-bold text-ink">Tarot Mèo Vàng</p>
            <p className="mt-0.5 max-w-xl text-[13px] leading-relaxed text-ink-secondary">
              Một góc nhỏ để lắng lại và tự hỏi mình những câu hỏi thật lòng. Hình ảnh Rider-Waite-Smith (1909)
              thuộc phạm vi công cộng; các bộ bài khác thuộc tác giả tương ứng.
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 lg:items-end">
          <nav aria-label="Liên kết chân trang" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] font-medium">
            <Link href="/reading" className="transition-colors hover:text-gold">Trải bài</Link>
            <Link href="/cards" className="transition-colors hover:text-gold">Thư viện</Link>
            <Link href="/meo-vang" className="transition-colors hover:text-gold">Mèo Vàng</Link>
          </nav>
          <p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
            © {new Date().getFullYear()} Tarot Mèo Vàng · Vạn dặm bình an
            <Heart className="h-3 w-3 text-terracotta" strokeWidth={2} aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
