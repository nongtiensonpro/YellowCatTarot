'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { TarotCard as TarotCardType } from '@/lib/cards-data';
import CardBack from './CardBack';

interface TarotCardProps {
  card?: TarotCardType; // Có thể undefined nếu chỉ hiển thị mặt sau (ví dụ: bộ bài chưa chọn)
  isFlipped?: boolean; // true: hiện mặt trước, false: hiện mặt sau
  isReversed?: boolean; // true: quay ngược lá bài 180 độ
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  interactive?: boolean;
  className?: string;
  deckCardBack?: string;
  imageQuality?: number;
  imageSizes?: string;
  priority?: boolean;
}

const sizeClasses = {
  sm: 'w-[100px] h-[173px] sm:w-[120px] sm:h-[208px] rounded-lg',
  md: 'w-[130px] h-[225px] sm:w-[160px] sm:h-[277px] rounded-xl',
  lg: 'w-[170px] h-[295px] sm:w-[220px] sm:h-[381px] rounded-2xl',
  xl: 'w-[210px] h-[364px] sm:w-[280px] sm:h-[485px] rounded-2xl',
};

function TarotCard({
  card,
  isFlipped = false,
  isReversed = false,
  size = 'md',
  onClick,
  interactive = true,
  className = '',
  deckCardBack,
  imageQuality = 90,
  imageSizes = "(max-width: 640px) 240px, (max-width: 1024px) 320px, 440px",
  priority,
}: TarotCardProps) {
  const sizeClass = sizeClasses[size];
  const isClickable = interactive && Boolean(onClick);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isClickable) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <div
      onClick={isClickable ? onClick : undefined}
      onKeyDown={handleKeyDown}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      aria-label={
        isClickable
          ? `${card ? `${card.nameVi} (${card.nameEn})` : 'Lá bài'}${isReversed ? ', chiều ngược' : ''} — nhấn để lật`
          : undefined
      }
      className={`relative ${sizeClass} perspective-1000 select-none ${
        isClickable ? 'cursor-pointer' : ''
      } ${className}`}
      style={{ ['--card-radius' as string]: size === 'sm' ? '8px' : size === 'md' ? '12px' : '16px' }}
    >
      <motion.div
        className="relative h-full w-full transform-style-3d"
        initial={isFlipped ? 'front' : 'back'}
        animate={isFlipped ? 'front' : 'back'}
        variants={{ back: { rotateY: 0 }, front: { rotateY: 180 } }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Mặt sau */}
        <div className="backface-hidden absolute inset-0 z-10 h-full w-full overflow-hidden">
          <CardBack deckCardBack={deckCardBack} />
        </div>

        {/* Mặt trước */}
        <div
          className="backface-hidden absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden border border-line-strong bg-surface shadow-[0_14px_34px_-18px_rgba(0,0,0,0.55)]"
          style={{ transform: 'rotateY(180deg)', borderRadius: 'var(--card-radius, 12px)' }}
        >
          {card ? (
            <div className={`relative h-full w-full overflow-hidden ${isReversed ? 'rotate-180' : ''}`}>
              <Image
                src={card.imagePath}
                alt={`${card.nameVi} (${card.nameEn}) ${isReversed ? '- Chiều Ngược' : '- Chiều Xuôi'}`}
                fill
                quality={imageQuality}
                sizes={imageSizes}
                className="object-cover"
                priority={priority ?? (size === 'lg' || size === 'xl')}
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-raised">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default React.memo(TarotCard);
