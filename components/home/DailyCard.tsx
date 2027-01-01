'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { getDailyCard, type TarotCard as TarotCardType } from '@/lib/cards-data';
import TarotCard from '@/components/TarotCard';

export default function DailyCard() {
  const [daily, setDaily] = useState<{ card: TarotCardType; isReversed: boolean } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [today, setToday] = useState('');

  useEffect(() => {
    setDaily(getDailyCard());
    setToday(
      new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()),
    );
  }, []);

  return (
    <section className="relative mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="overflow-hidden rounded-[32px] border border-line bg-surface shadow-[var(--shadow-warm)]">
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left: card stage */}
          <div className="relative flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-gold-soft/70 via-surface to-surface px-6 py-10">
            <span className="eyebrow">Lá bài của ngày</span>
            {daily ? (
              <>
                <button
                  type="button"
                  onClick={() => setFlipped((v) => !v)}
                  className="group relative rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                  aria-label={flipped ? 'Úp lá bài của ngày' : 'Lật lá bài của ngày'}
                >
                  <TarotCard
                    card={daily.card}
                    isFlipped={flipped}
                    isReversed={daily.isReversed}
                    size="md"
                    interactive={false}
                    className="transition-transform duration-300 group-hover:-translate-y-1.5"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {flipped ? 'Úp bài lại' : 'Lật bài'}
                </button>
              </>
            ) : (
              <div className="h-[225px] w-[130px] animate-pulse rounded-xl bg-gold-soft sm:h-[277px] sm:w-[160px]" />
            )}
          </div>

          {/* Right: reading */}
          <div className="flex flex-col justify-center gap-5 px-6 py-10 sm:px-10">
            <p className="text-sm text-ink-muted">{today || 'Hôm nay'}</p>
            {daily && flipped ? (
              <div className="flex flex-col gap-4 animate-[fadeIn_0.35s_ease-out]">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                    {daily.card.nameVi}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
                    <span>{daily.card.nameEn}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-terracotta">
                      {daily.isReversed ? 'Chiều ngược' : 'Chiều xuôi'}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {daily.card.keywordsVi.slice(0, 5).map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium text-ink-secondary"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
                <p className="border-l-2 border-gold/50 pl-4 font-lora text-[17px] italic leading-relaxed text-ink">
                  {daily.isReversed ? daily.card.meaningReversed : daily.card.meaningUpright}
                </p>
                <Link
                  href={`/cards/${daily.card.slug}`}
                  className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-ink"
                >
                  Tìm hiểu sâu về lá bài này
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Một món quà nhỏ đang chờ bạn.
                </h2>
                <p className="max-w-md text-[15px] leading-relaxed text-ink-secondary">
                  Mỗi ngày vũ trụ gửi đến một lá bài riêng. Hãy lật lá bài bên cạnh để xem hôm nay điều gì đang
                  chờ bạn chiêm nghiệm.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
