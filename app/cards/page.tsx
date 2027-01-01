'use client';

import React, { Suspense, useState, useMemo, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Layers } from 'lucide-react';
import { getAllDecks, getDeck } from '@/lib/deck-registry';
import FilterBar from '@/components/FilterBar';
import CardGrid from '@/components/CardGrid';
import AppFooter from '@/components/layout/AppFooter';
import { cn } from '@/lib/cn';

const VALID_DECK_IDS = [
  'rws',
  'thoth',
  'marseille',
  'lenormand',
  'lightseer',
  'modernwitch',
  'yolo',
  'kittycorn',
  'moonlightsenshi',
];

export default function CardsGalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24">
          <span className="text-sm text-ink-secondary">Đang tải thư viện bài…</span>
        </div>
      }
    >
      <CardsGallery />
    </Suspense>
  );
}

function CardsGallery() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialDeck = searchParams.get('deck');
  const [selectedDeckId, setSelectedDeckId] = useState<string>(
    initialDeck && VALID_DECK_IDS.includes(initialDeck) ? initialDeck : 'rws',
  );
  const [activeArcana, setActiveArcana] = useState<'all' | 'major' | 'minor'>('all');
  const [activeSuit, setActiveSuit] = useState<'all' | 'wands' | 'cups' | 'swords' | 'pentacles'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const decks = useMemo(() => getAllDecks(), []);
  const deckProvider = useMemo(() => getDeck(selectedDeckId), [selectedDeckId]);

  const handleDeckChange = useCallback(
    (deckId: string) => {
      setSelectedDeckId(deckId);
      setActiveArcana('all');
      setActiveSuit('all');
      setSearchQuery('');
      const newUrl = deckId === 'rws' ? '/cards' : `/cards?deck=${deckId}`;
      router.replace(newUrl, { scroll: false });
    },
    [router],
  );

  const handleArcanaChange = (arcana: 'all' | 'major' | 'minor') => {
    setActiveArcana(arcana);
    if (arcana === 'major') setActiveSuit('all');
  };

  const handleReset = () => {
    setActiveArcana('all');
    setActiveSuit('all');
    setSearchQuery('');
  };

  const filteredCards = useMemo(() => {
    return deckProvider.cards.filter((card) => {
      if (activeArcana !== 'all' && card.arcana !== activeArcana) return false;
      if (activeSuit !== 'all' && card.suit !== activeSuit) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchVi = card.nameVi.toLowerCase().includes(query);
        const matchEn = card.nameEn.toLowerCase().includes(query);
        const matchKeywords = card.keywordsVi.some((k) => k.toLowerCase().includes(query));
        const matchSuit = card.suit?.toLowerCase().includes(query) || false;
        return matchVi || matchEn || matchKeywords || matchSuit;
      }
      return true;
    });
  }, [deckProvider, activeArcana, activeSuit, searchQuery]);

  const isLenormand = selectedDeckId === 'lenormand';

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Thư viện</span>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {deckProvider.info.nameVi}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-secondary">
              {deckProvider.info.descriptionVi}
            </p>
          </div>
          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-secondary shadow-sm">
            <Layers className="h-4 w-4 text-gold" strokeWidth={1.75} aria-hidden="true" />
            {filteredCards.length} / {deckProvider.cards.length} lá
          </div>
        </div>

        {/* Deck switcher */}
        <div className="mt-6" role="group" aria-label="Chọn bộ bài">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 no-scrollbar">
            {decks.map((deck) => {
              const active = deck.id === selectedDeckId;
              return (
                <button
                  key={deck.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleDeckChange(deck.id)}
                  className={cn(
                    'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all',
                    active
                      ? 'border-gold bg-gold text-bg'
                      : 'border-line bg-surface text-ink-secondary hover:border-gold/60 hover:text-ink',
                  )}
                >
                  {deck.nameVi}
                  <span className={cn('text-xs font-medium', active ? 'text-bg/75' : 'text-ink-muted')}>
                    {deck.totalCards}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <div className="sticky top-16 z-30 -mx-4 mt-4 border-y border-line bg-[var(--glass)] px-4 py-4 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
          <FilterBar
            activeArcana={activeArcana}
            activeSuit={activeSuit}
            searchQuery={searchQuery}
            onArcanaChange={handleArcanaChange}
            onSuitChange={setActiveSuit}
            onSearchChange={setSearchQuery}
            deckId={selectedDeckId}
          />
        </div>

        {/* Grid */}
        <div className="mt-8">
          <CardGrid cards={filteredCards} deckId={selectedDeckId} onReset={handleReset} />
        </div>

        {isLenormand && (
          <p className="mt-8 text-center text-sm text-ink-secondary">
            Bộ Lenormand có 36 lá, không chia Đại/Tiểu bí ẩn — chỉ cần tìm kiếm theo tên hoặc từ khóa.
          </p>
        )}
      </div>
      <AppFooter />
    </div>
  );
}
