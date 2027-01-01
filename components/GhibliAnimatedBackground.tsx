'use client';

import React from 'react';
import { useApiKey } from './ApiKeyProvider';

interface Props {
  theme?: 'mystic-night' | 'enchanted-forest' | 'celestial-dawn';
}

/**
 * Nền Ghibli nhẹ: giấy kem (Giờ Vàng) hoặc bầu trời xanh thông (Đêm Sao).
 * Không dùng blur lớn / hàng chục DOM particle như phiên bản cũ.
 */
export default function GhibliAnimatedBackground({ theme: propTheme }: Props) {
  const { backgroundTheme, reduceMotion } = useApiKey();
  const theme = propTheme || backgroundTheme;

  const tint =
    theme === 'enchanted-forest'
      ? 'from-[#3f6b55]/20 via-transparent to-[#2d6a4f]/10'
      : theme === 'celestial-dawn'
        ? 'from-[#c0664a]/15 via-transparent to-[#664565]/10'
        : 'from-[var(--gold-soft)] via-transparent to-transparent';

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-50 overflow-hidden bg-bg transition-colors duration-300"
      aria-hidden="true"
    >
      {/* Soft tinted glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${tint} opacity-70`} />

      {/* Sun / moon */}
      <div className="absolute right-[8%] top-[7%] h-24 w-24 rounded-full bg-gold-soft opacity-70 sm:h-32 sm:w-32" />
      <div className="absolute right-[calc(8%+14px)] top-[calc(7%+14px)] h-[72px] w-[72px] rounded-full border border-gold/30 opacity-60 sm:h-24 sm:w-24" />

      {/* Sparse stars (only visible in dark theme by CSS opacity) */}
      <svg
        className="absolute inset-0 h-full w-full text-[var(--star)] opacity-0 transition-opacity duration-500 dark:opacity-50"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 1200 800"
      >
        {[
          [120, 90, 1.4],
          [260, 180, 1],
          [430, 70, 1.2],
          [610, 140, 0.9],
          [790, 60, 1.3],
          [980, 210, 1],
          [1120, 120, 1.1],
          [70, 330, 0.9],
          [340, 380, 1],
          [930, 360, 1.2],
          [520, 250, 0.8],
          [1140, 420, 0.9],
          [190, 540, 1],
          [700, 520, 0.8],
          [880, 620, 1],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="currentColor"
            className={!reduceMotion && i % 4 === 0 ? 'animate-[starTwinkle_7s_ease-in-out_infinite]' : undefined}
            style={!reduceMotion && i % 4 === 0 ? { animationDelay: `${i * 0.7}s` } : undefined}
          />
        ))}
      </svg>

      {/* Layered hills at the bottom */}
      <svg
        className="absolute bottom-0 left-0 h-[26vh] min-h-[140px] w-full opacity-60 dark:opacity-45"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 250 C 220 160 360 210 520 240 C 720 278 840 150 1040 190 C 1220 226 1330 200 1440 170 L1440 320 L0 320 Z"
          fill="var(--bg-sunken)"
        />
        <path
          d="M0 292 C 260 220 480 276 700 282 C 940 288 1120 220 1440 252 L1440 320 L0 320 Z"
          fill="var(--surface)"
          opacity="0.75"
        />
      </svg>

      {/* Paper grain */}
      <div className="paper-grain absolute inset-0 opacity-[0.035] mix-blend-multiply dark:opacity-[0.05] dark:mix-blend-screen" />
    </div>
  );
}
