'use client';

import React from 'react';
import { Eye, Plus } from 'lucide-react';
import { TarotCard as TarotCardType } from '@/lib/cards-data';
import { SpreadType } from '@/lib/spreads';
import TarotCard from './TarotCard';

interface ReadingBoardProps {
  cards: {
    card: TarotCardType;
    isReversed: boolean;
    isFlipped: boolean;
  }[];
  spreadType: SpreadType;
  onCardClick?: (index: number) => void;
  onInspectCard?: (card: TarotCardType) => void;
  onCardHover?: (index: number | null) => void;
  interactive?: boolean;
}

export default function ReadingBoard({
  cards,
  spreadType,
  onCardClick,
  onInspectCard,
  onCardHover,
  interactive = true,
}: ReadingBoardProps) {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6 py-4 sm:gap-8 md:flex-nowrap">
      {spreadType.positions.map((pos, index) => {
        const item = cards[index];
        const isFlipped = item ? item.isFlipped : false;
        const isReversed = item ? item.isReversed : false;

        return (
          <div key={pos.id} className="flex w-full max-w-[200px] flex-col items-center gap-3">
            <div className="flex flex-col items-center text-center">
              <span className="rounded-full border border-gold/30 bg-gold-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-gold">
                {pos.nameVi}
              </span>
              <span className="mt-1 hidden max-w-[160px] font-lora text-xs leading-snug text-ink-secondary opacity-80 sm:inline-block">
                {pos.descriptionVi}
              </span>
            </div>

            <div
              onMouseEnter={() => onCardHover && onCardHover(index)}
              onMouseLeave={() => onCardHover && onCardHover(null)}
              className="relative transition-transform duration-300 hover:-translate-y-1"
            >
              {item ? (
                <TarotCard
                  card={item.card}
                  isFlipped={isFlipped}
                  isReversed={isReversed}
                  size="md"
                  interactive={interactive}
                  onClick={() => onCardClick && onCardClick(index)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => onCardClick && onCardClick(index)}
                  className="flex h-[225px] w-[130px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-line bg-surface/50 p-4 text-center transition-colors hover:border-gold sm:h-[277px] sm:w-[160px]"
                >
                  <span className="font-sans text-xs font-medium text-ink-muted">Chưa rút</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-gold/40 text-gold">
                    <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>

            {item && isFlipped && (
              <div className="flex flex-col items-center gap-1 text-center animate-[fadeIn_0.3s_ease-out]">
                <span className="font-display text-sm font-bold text-ink">{item.card.nameVi}</span>
                <span className={`text-xs font-semibold ${isReversed ? 'text-terracotta' : 'text-forest'}`}>
                  {isReversed ? 'Chiều ngược' : 'Chiều xuôi'}
                </span>
                {onInspectCard && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectCard(item.card);
                    }}
                    className="mt-1 inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                  >
                    <Eye className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    Xem chi tiết
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
