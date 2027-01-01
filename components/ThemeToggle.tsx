'use client';

import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from './ThemeProvider';
import { cn } from '@/lib/cn';

const LABELS: Record<ThemePreference, string> = {
  system: 'Theo hệ thống',
  light: 'Giờ Vàng (sáng)',
  dark: 'Đêm Sao (tối)',
};

const NEXT_LABELS: Record<ThemePreference, string> = {
  system: 'chuyển sang Giờ Vàng',
  light: 'chuyển sang Đêm Sao',
  dark: 'chuyển sang theo hệ thống',
};

export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, cycleTheme } = useTheme();
  const Icon = theme === 'system' ? Monitor : theme === 'light' ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`Giao diện: ${LABELS[theme]}. Bấm để ${NEXT_LABELS[theme]}.`}
      title={`${LABELS[theme]} · Bấm để ${NEXT_LABELS[theme]}`}
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/70 text-ink-secondary transition-colors hover:border-gold hover:text-gold',
        className,
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
