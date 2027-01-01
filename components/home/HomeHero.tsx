'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, KeyRound } from 'lucide-react';
import YellowCat from '@/components/YellowCat';
import { buttonClasses } from '@/components/ui/Button';
import { useApiKey } from '@/components/ApiKeyProvider';

const CAT_LINES = [
  'Chào bạn! Hôm nay bạn muốn hỏi vũ trụ điều gì? Mình đã pha sẵn trà và xếp bài chờ bạn rồi.',
  'Nếu chỉ có một phút, hãy thử rút Một lá. Nếu câu chuyện còn dài, Ba lá sẽ kể tiếp cho bạn nghe.',
  'Bạn không cần tin vào định mệnh. Chỉ cần một câu hỏi thật lòng — phần còn lại để những lá bài làm việc.',
  'Mình thích nhất Đối thoại: bạn hỏi, mình nhặt bài, rồi cả hai cùng ngồi ngẫm lại.',
];

export default function HomeHero() {
  const { setBackgroundTheme } = useApiKey();
  const [lineIndex, setLineIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setBackgroundTheme('mystic-night');
  }, [setBackgroundTheme]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % CAT_LINES.length);
    }, 12000);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <section className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 px-4 pb-12 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:pb-20 lg:pt-16">
      {/* Left: editorial copy */}
      <div className="flex flex-col items-start gap-6 animate-[fadeIn_0.6s_ease-out]">
        <span className="eyebrow">Tarot &amp; chiêm nghiệm</span>
        <h1 className="font-display text-[42px] font-extrabold leading-[1.04] tracking-tight text-ink sm:text-5xl lg:text-[64px]">
          Tarot Mèo Vàng
          <span className="mt-3 block font-display text-[0.58em] font-medium italic leading-snug text-gold">
            Một khoảng lặng nhỏ, trước khi bạn hỏi vũ trụ.
          </span>
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-ink-secondary sm:text-[17px]">
          Rút bài theo bộ Rider-Waite-Smith kinh điển — hoặc bất kỳ bộ bài nào bạn yêu thích, rồi trò chuyện cùng
          Mèo Vàng để nghe một lời luận giải ấm áp, rõ ràng và dành riêng cho câu hỏi của bạn.
        </p>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Link href="/reading" className={buttonClasses('primary', 'lg', 'w-full sm:w-auto')}>
            Rút bài ngay
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link href="/cards" className={buttonClasses('secondary', 'lg', 'w-full sm:w-auto')}>
            <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Khám phá thư viện
          </Link>
        </div>

        <dl className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-secondary">
          <div className="flex items-center gap-2">
            <dt className="font-semibold text-ink">9</dt>
            <dd>bộ bài</dd>
          </div>
          <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
          <div className="flex items-center gap-2">
            <dt className="font-semibold text-ink">6</dt>
            <dd>kiểu trải bài</dd>
          </div>
          <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
          <div className="flex items-center gap-2">
            <KeyRound className="h-3.5 w-3.5 text-gold" strokeWidth={1.75} aria-hidden="true" />
            <dd>luận giải bằng Gemini AI</dd>
          </div>
        </dl>
      </div>

      {/* Right: cat + cards */}
      <div
        className="relative mx-auto flex w-full max-w-md flex-col items-center justify-center animate-[fadeIn_0.8s_ease-out]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {/* soft arch backdrop */}
        <div
          className="relative flex w-full flex-col items-center justify-end overflow-hidden rounded-t-[999px] rounded-b-[32px] border border-line bg-surface/70 px-6 pb-6 pt-12 shadow-[var(--shadow-warm)] backdrop-blur-sm"
          style={{ minHeight: 400 }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-gold-soft/70 to-transparent" />
          <div className="pointer-events-none absolute right-10 top-10 h-16 w-16 rounded-full bg-gold/20" />

          {/* Fanned face-down mini cards */}
          <div className="pointer-events-none absolute left-1/2 top-[150px] z-0 -translate-x-1/2" aria-hidden="true">
            <div className="absolute h-[132px] w-[84px] -translate-x-[74px] -translate-y-[10px] -rotate-[15deg] rounded-xl border border-line-strong bg-surface shadow-[var(--shadow-warm)]">
              <div className="absolute inset-1.5 rounded-lg border border-gold/30" />
            </div>
            <div className="absolute h-[132px] w-[84px] translate-x-[74px] -translate-y-[10px] rotate-[15deg] rounded-xl border border-line-strong bg-surface shadow-[var(--shadow-warm)]">
              <div className="absolute inset-1.5 rounded-lg border border-gold/30" />
            </div>
            <div className="absolute h-[136px] w-[86px] -translate-x-[43px] translate-y-[20px] rounded-xl border border-line-strong bg-surface shadow-[var(--shadow-lift)]">
              <div className="absolute inset-1.5 flex items-center justify-center rounded-lg border border-gold/30 bg-gradient-to-br from-gold-soft to-transparent">
                <span className="font-display text-2xl font-bold text-gold">✦</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-14">
            <YellowCat
              state="idle"
              size="hero"
              speechBubble={CAT_LINES[lineIndex]}
            />
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            {paused ? 'Lời Mèo Vàng · đang tạm dừng' : 'Lời Mèo Vàng · tự đổi sau ít giây'}
          </p>
        </div>
      </div>
    </section>
  );
}
