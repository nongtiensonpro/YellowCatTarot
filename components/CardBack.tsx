'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useApiKey } from './ApiKeyProvider';
import { CARD_BACK_FILES, DEFAULT_CARD_BACK_FILE, resolveCardBackFile } from '@/lib/card-backs';

interface CardBackProps {
  className?: string;
  deckCardBack?: string;
}

const SESSION_RANDOM_BACK =
  CARD_BACK_FILES[Math.floor(Math.random() * CARD_BACK_FILES.length)] ?? DEFAULT_CARD_BACK_FILE;

export default function CardBack({ className = '', deckCardBack }: CardBackProps) {
  const [mounted, setMounted] = useState(false);

  let preferredCardBack = 'default';
  try {
    const context = useApiKey();
    preferredCardBack = context?.preferredCardBack || 'default';
  } catch {
    // Kháng lỗi khi render trong context cô lập (tests, storybook, ...)
  }

  useEffect(() => {
    setMounted(true);
  }, []);
  const randomBackFile = SESSION_RANDOM_BACK;

  // 0. Mặt sau riêng của bộ bài được ưu tiên (trừ khi người dùng chọn Ghibli SVG)
  if (deckCardBack && preferredCardBack !== 'ghibli-svg') {
    return (
      <div
        className={`relative h-full w-full select-none overflow-hidden rounded-[var(--card-radius,14px)] border border-line-strong bg-surface shadow-[0_10px_28px_-16px_rgba(0,0,0,0.55)] ${className}`}
      >
        <Image
          src={deckCardBack}
          alt="Mặt sau lá bài Tarot"
          fill
          sizes="(max-width: 640px) 150px, 300px"
          className="object-cover"
          priority
        />
        <div className="pointer-events-none absolute inset-1.5 rounded-[10px] border border-white/20" />
      </div>
    );
  }

  // 1. Mặt sau SVG Ghibli
  if (preferredCardBack === 'ghibli-svg') {
    return (
      <div
        className={`relative flex h-full w-full select-none items-center justify-center overflow-hidden rounded-[var(--card-radius,14px)] border border-line-strong bg-gradient-to-br from-[#1d3236] via-[#17292c] to-[#0f1b1e] p-3 ${className}`}
      >
        <div className="pointer-events-none absolute inset-1.5 rounded-[10px] border border-gold/25" />
        <div className="pointer-events-none absolute inset-0 bg-ghibli-stars opacity-30" />

        <div className="relative z-10 flex scale-95 flex-col items-center justify-center">
          <div className="absolute h-24 w-24 rounded-full border border-gold/20" />
          <div className="absolute h-[86px] w-[86px] rounded-full border border-dashed border-gold/15" />

          <svg
            width="80"
            height="80"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative"
            aria-hidden="true"
          >
            <path
              d="M58 20C48 20 38 27 34 37C30 47 32 58 39 66C46 74 57 76 66 72C56 78 43 76 34 68C25 60 22 47 27 36C32 25 44 18 58 20Z"
              fill="#E0B45C"
            />
            <path d="M25 22L26.5 24.5L29 25L26.5 25.5L25 28L23.5 25.5L21 25L23.5 24.5L25 22Z" fill="#F2D28E" />
            <path d="M72 30L73 31.5L74.5 32L73 32.5L72 34L71 32.5L69.5 32L71 31.5L72 30Z" fill="#F2D28E" />
            <path
              d="M52 46C49.5 46 47 48.5 47 51C47 53.5 48.5 56 46 58.5C44.5 60 41 60 39.5 61.5C38 63 39 65 39.5 66C40 67 41.5 68 44 68C48 68 50.5 65.5 52 64C53 65 54 66 55.5 66C57 66 58.5 65.5 59.5 64.5C60 65.5 61 66 62.5 66C64 66 66.5 63 65.5 61C65 60 62 58.5 61.5 57C61 55.5 60.5 53 60.5 51C60.5 48 59 46 57 46C55.5 46 54.5 47 53.5 47C52.5 47 52.5 46 52 46Z"
              fill="#0F1B1E"
            />
          </svg>

          <div className="absolute -top-10 h-2 w-2 rotate-45 bg-gold/40" />
          <div className="absolute -bottom-10 h-2 w-2 rotate-45 bg-gold/40" />
        </div>
      </div>
    );
  }

  // 2. Ảnh mặt sau đã chọn (mặc định ngẫu nhiên)
  const isDefault = preferredCardBack === 'default';
  const imgFileName = resolveCardBackFile(
    isDefault ? (mounted ? randomBackFile : DEFAULT_CARD_BACK_FILE) : preferredCardBack,
  );
  const isOriginalRWS = imgFileName === DEFAULT_CARD_BACK_FILE;

  return (
    <div
      className={`relative flex h-full w-full select-none items-center justify-center overflow-hidden rounded-[var(--card-radius,14px)] border border-line-strong bg-surface shadow-[0_10px_28px_-16px_rgba(0,0,0,0.55)] ${className}`}
    >
      <Image
        src={`/cards/Backofthecard/${imgFileName}`}
        alt="Mặt sau lá bài Tarot"
        fill
        sizes="(max-width: 640px) 150px, 300px"
        className={`object-cover ${isOriginalRWS ? 'opacity-95' : ''}`}
        priority
      />
      <div className="pointer-events-none absolute inset-1.5 rounded-[10px] border border-white/20" />
    </div>
  );
}
