'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';

interface FilterBarProps {
  activeArcana: 'all' | 'major' | 'minor';
  activeSuit: 'all' | 'wands' | 'cups' | 'swords' | 'pentacles';
  searchQuery: string;
  onArcanaChange: (arcana: 'all' | 'major' | 'minor') => void;
  onSuitChange: (suit: 'all' | 'wands' | 'cups' | 'swords' | 'pentacles') => void;
  onSearchChange: (query: string) => void;
  deckId?: string;
}

const ARCANA_OPTIONS: Array<{ value: 'all' | 'major' | 'minor'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'major', label: 'Đại bí ẩn' },
  { value: 'minor', label: 'Tiểu bí ẩn' },
];

function suitLabels(deckId?: string): Array<{ value: 'all' | 'wands' | 'cups' | 'swords' | 'pentacles'; label: string }> {
  return [
    { value: 'all', label: 'Tất cả chất' },
    { value: 'wands', label: deckId === 'marseille' ? 'Gậy (Bâtons)' : 'Quyền trượng (Wands)' },
    { value: 'cups', label: deckId === 'marseille' ? 'Chén (Coupes)' : 'Thánh bôi (Cups)' },
    { value: 'swords', label: deckId === 'marseille' ? 'Kiếm (Épées)' : 'Kiếm (Swords)' },
    {
      value: 'pentacles',
      label:
        deckId === 'thoth'
          ? 'Đĩa tròn (Disks)'
          : deckId === 'marseille'
            ? 'Đồng tiền (Deniers)'
            : 'Tiền vàng (Pentacles)',
    },
  ];
}

export default function FilterBar({
  activeArcana,
  activeSuit,
  searchQuery,
  onArcanaChange,
  onSuitChange,
  onSearchChange,
  deckId,
}: FilterBarProps) {
  const isLenormand = deckId === 'lenormand';

  const searchBox = (
    <div className="relative w-full sm:max-w-sm">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={isLenormand ? 'Tìm lá bài Lenormand…' : 'Tìm tên lá bài tiếng Việt hoặc tiếng Anh…'}
        aria-label="Tìm kiếm lá bài"
        className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => onSearchChange('')}
          aria-label="Xóa tìm kiếm"
          className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-gold-soft hover:text-ink"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );

  if (isLenormand) {
    return <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">{searchBox}</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Arcana segmented */}
        <div
          role="group"
          aria-label="Lọc theo bí ẩn"
          className="inline-flex w-fit rounded-full border border-line bg-bg-sunken/70 p-1"
        >
          {ARCANA_OPTIONS.map((opt) => {
            const active = activeArcana === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onArcanaChange(opt.value)}
                className={cn(
                  'h-9 rounded-full px-4 text-[13px] font-semibold transition-all',
                  active ? 'bg-surface text-gold shadow-sm' : 'text-ink-secondary hover:text-ink',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {searchBox}
      </div>

      {activeArcana !== 'major' && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="mr-1 text-xs font-semibold uppercase tracking-[0.12em] text-ink-muted">Chất bài</span>
          {suitLabels(deckId).map((opt) => {
            const active = activeSuit === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onSuitChange(opt.value)}
                className={cn(
                  'h-8 rounded-full border px-3 text-xs font-medium transition-colors',
                  active
                    ? 'border-gold bg-gold-soft text-gold'
                    : 'border-line bg-surface text-ink-secondary hover:border-gold/60 hover:text-ink',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
