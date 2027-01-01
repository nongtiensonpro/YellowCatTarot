'use client';

import React from 'react';
import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { TarotCard as TarotCardType } from '@/lib/cards-data';
import TarotCard from './TarotCard';
import { Button } from './ui/Button';

interface CardGridProps {
  cards: TarotCardType[];
  deckId?: string;
  onReset?: () => void;
}

export default function CardGrid({ cards, deckId, onReset }: CardGridProps) {
  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold">
          <SearchX className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-xl font-bold text-ink">Không tìm thấy lá bài phù hợp</p>
          <p className="mt-1 text-sm text-ink-secondary">
            Thử một từ khóa khác hoặc xóa bộ lọc để xem toàn bộ bộ bài.
          </p>
        </div>
        {onReset && (
          <Button variant="secondary" size="sm" onClick={onReset}>
            Xóa bộ lọc
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {cards.map((card) => {
        const query = deckId && deckId !== 'rws' ? `?deck=${deckId}` : '';
        const href = `/cards/${card.slug}${query}`;
        return (
          <article key={`${deckId || 'rws'}-${card.id}`} className="group flex flex-col items-center">
            <Link
              href={href}
              className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
              aria-label={`Xem chi tiết ${card.nameVi}`}
            >
              <div className="relative transition-transform duration-300 group-hover:-translate-y-1.5">
                <TarotCard
                  card={card}
                  isFlipped={true}
                  interactive={false}
                  size="md"
                  className="pointer-events-none"
                  imageSizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 200px"
                />
              </div>
            </Link>

            <div className="mt-3 flex max-w-full flex-col items-center text-center">
              <span className="mb-1 text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">
                {card.arcana === 'major'
                  ? `Đại bí ẩn #${card.number}`
                  : card.suit === 'pentacles'
                    ? deckId === 'thoth'
                      ? 'disks'
                      : deckId === 'marseille'
                        ? 'deniers'
                        : 'pentacles'
                    : card.suit}
              </span>
              <Link
                href={href}
                className="font-display text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-gold"
              >
                {card.nameVi}
              </Link>
              <span className="mt-0.5 font-lora text-[13px] italic text-ink-secondary">{card.nameEn}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
