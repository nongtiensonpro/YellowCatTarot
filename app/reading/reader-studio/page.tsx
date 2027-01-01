'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Layers, LoaderCircle, X } from 'lucide-react';
import { getDeck } from '@/lib/deck-registry';
import { useEntropyCollector } from '@/hooks/useEntropyCollector';
import {
  createNewDeck,
  prepareFaceDownCards,
  userPicksFromFaceDown,
  hyperShuffle,
  DeckState,
  FaceDownPosition,
} from '@/lib/tarot-deck';
import { SPREAD_PRESETS, SpreadLayoutType, calculateRoundCardLayout } from '@/lib/tarot-layouts';
import ReaderStudioDesk from '@/components/ReaderStudioDesk';
import ReaderFanDeck from '@/components/ReaderFanDeck';
import ReaderGrimoire, { StudioDealtCard } from '@/components/ReaderGrimoire';
import { readerAudio } from '@/lib/reader-audio';

type StudioStep = 'SETUP' | 'SHUFFLING' | 'READING';

const SESSION_KEY = 'tarot_reader_studio_session';
const readerStudioDeck = getDeck('standard-78');

export interface StudioDeskSession {
  id: string;
  deskName: string;
  selectedPresetId: SpreadLayoutType;
  questionText: string;
  dealtCards: StudioDealtCard[];
  generalNotes: string;
}

export default function ReaderStudioPage() {
  const deckProvider = readerStudioDeck;
  const { startCollecting, stopCollecting, onMouseMove } = useEntropyCollector();

  const [step, setStep] = useState<StudioStep>('SETUP');
  const [desks, setDesks] = useState<StudioDeskSession[]>([
    {
      id: 'desk-1',
      deskName: 'Bàn 1',
      selectedPresetId: 'three-card',
      questionText: '',
      dealtCards: [],
      generalNotes: '',
    },
  ]);
  const [activeDeskId, setActiveDeskId] = useState<string>('desk-1');

  const [deckState, setDeckState] = useState<DeckState | null>(null);
  const [faceDownPositions, setFaceDownPositions] = useState<FaceDownPosition[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isGrimoireOpen, setIsGrimoireOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showPresetMenu, setShowPresetMenu] = useState(false);
  const [setupQuestion, setSetupQuestion] = useState('');
  const [setupPresetId, setSetupPresetId] = useState<SpreadLayoutType>('three-card');

  const idCounterRef = useRef(0);
  const firstSaveEffectRef = useRef(true);
  const shuffleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(false);

  const activeDesk = useMemo(
    () => desks.find((d) => d.id === activeDeskId) || desks[0],
    [desks, activeDeskId]
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (shuffleTimerRef.current) {
        clearTimeout(shuffleTimerRef.current);
      }
    };
  }, []);

  // Load session state on mount
  useEffect(() => {
    let hydrateTimer: ReturnType<typeof setTimeout> | null = null;
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          desks?: StudioDeskSession[];
          activeDeskId?: string;
        };
        if (Array.isArray(parsed.desks) && parsed.desks.length > 0) {
          const savedDesks = parsed.desks;
          const savedActiveDeskId = parsed.activeDeskId || savedDesks[0].id;
          idCounterRef.current = parsed.desks.reduce((max, desk) => {
            const match = desk.id.match(/(\d+)$/);
            return Math.max(max, match ? Number(match[1]) : 0);
          }, 0);
          hydrateTimer = setTimeout(() => {
            setDesks(savedDesks);
            setActiveDeskId(savedActiveDeskId);
            setStep('READING');
          }, 0);
        }
      }
    } catch {
      // Fallback
    }

    return () => {
      if (hydrateTimer) clearTimeout(hydrateTimer);
    };
  }, []);

  // Debounce persistence so typing and frequent interactions never block the desk.
  useEffect(() => {
    if (firstSaveEffectRef.current) {
      firstSaveEffectRef.current = false;
      return;
    }

    const saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            desks,
            activeDeskId,
          })
        );
      } catch {
        // Fallback
      }
    }, 280);

    return () => clearTimeout(saveTimer);
  }, [desks, activeDeskId, step]);

  // Filter out spreads with > 13 cards for Reader Studio mode
  const studioPresets = React.useMemo(() => {
    return SPREAD_PRESETS.filter((p) => p.recommendedCards <= 13);
  }, []);

  // Compute desk target slots based on active preset layout - centered
  const presetInfo = useMemo(
    () => SPREAD_PRESETS.find((p) => p.id === activeDesk.selectedPresetId) || SPREAD_PRESETS[0],
    [activeDesk.selectedPresetId]
  );
  const targetCount = presetInfo.recommendedCards > 0 ? presetInfo.recommendedCards : Math.min(13, activeDesk.dealtCards.length + 1);

  // Check if active desk has drawn all required cards for active preset layout (or reached 13 limit)
  const maxRequiredForPreset = presetInfo.recommendedCards > 0 ? presetInfo.recommendedCards : 13;
  const isTargetSpreadComplete = activeDesk.dealtCards.length >= maxRequiredForPreset;

  const slots = React.useMemo(() => {
    const layout = calculateRoundCardLayout(targetCount, 1, activeDesk.selectedPresetId);
    if (layout.length === 0) return [];

    const CARD_W = 105;
    const CARD_H = 178;
    const BADGE_H = 26; // space for badge below card
    const AREA_W = 920;
    const AREA_H = 520;
    const PAD = 24; // safe padding from visible boundaries

    // Compute bounding box of raw layout (top-left coordinates)
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    layout.forEach((item) => {
      minX = Math.min(minX, item.x);
      maxX = Math.max(maxX, item.x + CARD_W);
      minY = Math.min(minY, item.y);
      maxY = Math.max(maxY, item.y + CARD_H + BADGE_H);
    });

    const layoutW = maxX - minX;
    const layoutH = maxY - minY;

    // Determine scale to fit bounded area perfectly
    const availW = AREA_W - PAD * 2;
    const availH = AREA_H - PAD * 2;
    const scaleX = layoutW > availW ? availW / layoutW : 1;
    const scaleY = layoutH > availH ? availH / layoutH : 1;
    const scale = Math.min(scaleX, scaleY, 1);

    const scaledW = layoutW * scale;
    const scaledH = layoutH * scale;

    // Bounding top-left in area
    const startX = (AREA_W - scaledW) / 2;
    const startY = (AREA_H - scaledH) / 2;

    return layout.map((item, idx) => {
      // Scaled top-left for this card
      const cardLeft = startX + (item.x - minX) * scale;
      const cardTop = startY + (item.y - minY) * scale;

      // Card center position (ReaderStudioDesk uses -translate-x-1/2 -translate-y-1/2)
      const centerX = cardLeft + CARD_W / 2;
      const centerY = cardTop + CARD_H / 2;

      return {
        id: `slot-${idx + 1}`,
        positionName: item.label || `Vị trí #${idx + 1}`,
        x: Math.round(centerX),
        y: Math.round(centerY),
      };
    });
  }, [targetCount, activeDesk.selectedPresetId]);

  // Handle Shuffle & Start Ritual
  const handleStartShuffle = async () => {
    if (step !== 'SETUP') return;

    setDesks((prev) =>
      prev.map((desk) =>
        desk.id === activeDeskId
          ? { ...desk, questionText: setupQuestion, selectedPresetId: setupPresetId }
          : desk
      )
    );
    readerAudio.playFanSpread();
    setStep('SHUFFLING');
    startCollecting();
    const { events, timings } = stopCollecting();
    const shuffledOrder = await hyperShuffle(
      events,
      timings,
      deckProvider.info.totalCards
    );
    if (!isMountedRef.current) return;

    const newDeck = createNewDeck(shuffledOrder);
    setDeckState(newDeck);
    setFaceDownPositions(prepareFaceDownCards(newDeck, deckProvider.info.totalCards));
    shuffleTimerRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setStep('READING');
      }
    }, 1200);
  };

  // Create new desk session
  const handleCreateNewDesk = useCallback((presetId?: SpreadLayoutType) => {
    const newDeskId = `desk-${Date.now()}-${++idCounterRef.current}`;
    const newDeskName = `Bàn ${desks.length + 1}`;
    const newDesk: StudioDeskSession = {
      id: newDeskId,
      deskName: newDeskName,
      selectedPresetId: presetId || activeDesk.selectedPresetId || 'three-card',
      questionText: activeDesk.questionText || '',
      dealtCards: [],
      generalNotes: '',
    };
    setDesks((prev) => [...prev, newDesk]);
    setActiveDeskId(newDeskId);
    setSelectedCardId(null);
  }, [activeDesk, desks.length]);

  // Delete a desk session
  const handleDeleteDesk = useCallback((deskId: string) => {
    if (desks.length <= 1) return;
    const remaining = desks.filter((d) => d.id !== deskId);
    setDesks(remaining);
    if (activeDeskId === deskId) {
      setActiveDeskId(remaining[remaining.length - 1].id);
    }
  }, [desks, activeDeskId]);

  // Pick card from fan deck to active desk (PREVENT DUPLICATE CARDS & SLOT ERRORS)
  const handlePickFromFan = useCallback((displayIdx: number) => {
    if (isTargetSpreadComplete) {
      return; // Stop drawing when required cards for preset are completed
    }

    // Collect all drawn card IDs across ALL desks to guarantee 100% NO DUPLICATES!
    const allDrawnCardIds = new Set<number>();
    desks.forEach((d) => d.dealtCards.forEach((c) => allDrawnCardIds.add(c.card.id)));

    let activeDeck = deckState;
    if (!activeDeck) {
      const order = Array.from({ length: 78 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
      activeDeck = createNewDeck(order);
      setDeckState(activeDeck);
    }

    // Ensure faceDownPositions is valid and matched with undrawn cards
    let currentFaceDowns = faceDownPositions;
    if (!currentFaceDowns || currentFaceDowns.length === 0 || !currentFaceDowns.some(p => p.positionIndex === displayIdx)) {
      const remainingCount = Math.max(1, 78 - allDrawnCardIds.size);
      currentFaceDowns = prepareFaceDownCards(activeDeck, remainingCount);
      setFaceDownPositions(currentFaceDowns);
    }

    let drawnCardId: number | null = null;
    let isReversed = Math.random() < 0.25;

    // Try picking from faceDownPositions safely
    try {
      const pickedSlot = currentFaceDowns.find(p => p.positionIndex === displayIdx) || currentFaceDowns[0];
      if (pickedSlot && !allDrawnCardIds.has(pickedSlot.preAssignedCardId)) {
        const drawn = userPicksFromFaceDown(activeDeck, currentFaceDowns, pickedSlot.positionIndex);
        drawnCardId = drawn.cardId;
        isReversed = drawn.isReversed;
      }
    } catch {
      // Fallback if faceDownPositions had an out-of-sync index
    }

    // Fallback: pick the first available undrawn card from shuffledOrder
    if (!drawnCardId || allDrawnCardIds.has(drawnCardId)) {
      for (const candidateId of activeDeck.shuffledOrder) {
        if (!allDrawnCardIds.has(candidateId)) {
          drawnCardId = candidateId;
          activeDeck.drawnCardIds.add(candidateId);
          break;
        }
      }
    }

    if (!drawnCardId) return; // All 78 cards drawn across desks

    const cardType = deckProvider.getById(drawnCardId);
    if (!cardType) return;

    // Refresh deckState and prepare updated faceDownPositions for next pick
    setDeckState({ ...activeDeck });
    const nextRemaining = 78 - (allDrawnCardIds.size + 1);
    if (nextRemaining > 0) {
      setFaceDownPositions(prepareFaceDownCards(activeDeck, nextRemaining));
    } else {
      setFaceDownPositions([]);
    }

    const pickOrder = activeDesk.dealtCards.length + 1;
    const targetSlot = slots[activeDesk.dealtCards.length] || {
      id: `slot-${pickOrder}`,
      positionName: `Lá thứ #${pickOrder}`,
      x: 100 + ((pickOrder - 1) % 5) * 150,
      y: 120 + Math.floor((pickOrder - 1) / 5) * 200,
    };

    const newDealt: StudioDealtCard = {
      id: `studio-card-${drawnCardId}-${pickOrder}-${++idCounterRef.current}`,
      card: cardType,
      isReversed,
      pickOrder,
      positionName: targetSlot.positionName,
      x: targetSlot.x,
      y: targetSlot.y,
      rotation: (Math.random() - 0.5) * 6,
      isFlipped: false,
      notes: '',
    };

    setDesks((prev) =>
      prev.map((d) =>
        d.id === activeDeskId
          ? { ...d, dealtCards: [...d.dealtCards, newDealt] }
          : d
      )
    );
    setSelectedCardId(newDealt.id);
  }, [activeDesk, activeDeskId, deckProvider, deckState, desks, faceDownPositions, isTargetSpreadComplete, slots]);

  // Card Flip Handler
  const handleFlipCard = useCallback((cardId: string) => {
    readerAudio.playFlip();
    setDesks((prev) =>
      prev.map((d) =>
        d.id === activeDeskId
          ? {
              ...d,
              dealtCards: d.dealtCards.map((c) =>
                c.id === cardId ? { ...c, isFlipped: !c.isFlipped } : c
              ),
            }
          : d
      )
    );
  }, [activeDeskId]);

  // Card Notes Handler
  const handleUpdateNotes = useCallback((cardId: string, notes: string) => {
    setDesks((prev) =>
      prev.map((d) =>
        d.id === activeDeskId
          ? {
              ...d,
              dealtCards: d.dealtCards.map((c) =>
                c.id === cardId ? { ...c, notes } : c
              ),
            }
          : d
      )
    );
  }, [activeDeskId]);

  // General Notes Handler
  const handleUpdateGeneralNotes = useCallback((notes: string) => {
    setDesks((prev) =>
      prev.map((d) => (d.id === activeDeskId ? { ...d, generalNotes: notes } : d))
    );
  }, [activeDeskId]);

  // Card Position Drag Handler
  const handleUpdateCardPosition = useCallback((cardId: string, x: number, y: number) => {
    setDesks((prev) =>
      prev.map((d) =>
        d.id === activeDeskId
          ? {
              ...d,
              dealtCards: d.dealtCards.map((c) =>
                c.id === cardId ? { ...c, x, y } : c
              ),
            }
          : d
      )
    );
  }, [activeDeskId]);

  // Clear Desk
  const handleClearDesk = useCallback(() => {
    readerAudio.playPageTurn();
    setDesks((prev) =>
      prev.map((d) => (d.id === activeDeskId ? { ...d, dealtCards: [] } : d))
    );
    setSelectedCardId(null);
  }, [activeDeskId]);

  const selectedCard = useMemo(
    () => activeDesk.dealtCards.find((c) => c.id === selectedCardId) || null,
    [activeDesk.dealtCards, selectedCardId]
  );

  const handleUpdatePresetId = useCallback((presetId: SpreadLayoutType) => {
    setDesks((prev) =>
      prev.map((d) => (d.id === activeDeskId ? { ...d, selectedPresetId: presetId } : d))
    );
  }, [activeDeskId]);

  const deskTabs = useMemo(
    () => desks.map((desk) => ({
      id: desk.id,
      deskName: desk.deskName,
      cardCount: desk.dealtCards.length,
    })),
    [desks]
  );
  const remainingCardCount = useMemo(
    () => 78 - desks.reduce((sum, desk) => sum + desk.dealtCards.length, 0),
    [desks]
  );
  const handleSelectCard = useCallback((id: string) => {
    readerAudio.playHover();
    setSelectedCardId(id);
  }, []);
  const handleOpenGrimoire = useCallback(() => {
    readerAudio.playPageTurn();
    setIsGrimoireOpen(true);
  }, []);
  const handleCloseGrimoire = useCallback(() => setIsGrimoireOpen(false), []);
  const handleToggleMute = useCallback(() => setIsMuted(readerAudio.toggleMute()), []);
  const handleOpenLayoutMenu = useCallback(() => setShowPresetMenu(true), []);
  const handleCloseLayoutMenu = useCallback(() => setShowPresetMenu(false), []);
  const handleSwitchDesk = useCallback((deskId: string) => {
    setActiveDeskId(deskId);
    setSelectedCardId(null);
  }, []);

  return (
    <div
      onMouseMove={onMouseMove}
      data-workspace="candle"
      className="fixed inset-0 z-50 h-screen w-screen select-none overflow-hidden bg-bg text-ink"
    >
      {/* STEP 1: SETUP */}
      {step === 'SETUP' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl border border-line bg-surface p-6 text-ink shadow-[0_32px_90px_-30px_rgba(0,0,0,0.8)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="eyebrow">Góc nhìn người đọc bài</span>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Reader Studio</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  Bàn gỗ, ánh nến và sổ diễn giải cổ điển — nơi bạn tự mình đọc bài cho một câu hỏi.
                </p>
              </div>
              <Link
                href="/reading"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Thoát
              </Link>
            </div>

            <div className="mt-6 space-y-5">
              {/* Question */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="reader-studio-question" className="text-sm font-medium text-ink">
                  Câu hỏi / chủ đề quẻ bài
                </label>
                <input
                  id="reader-studio-question"
                  type="text"
                  value={setupQuestion}
                  onChange={(e) => setSetupQuestion(e.target.value)}
                  placeholder="Nhập câu hỏi hoặc chủ đề chiêm nghiệm…"
                  className="h-12 w-full rounded-xl border border-line bg-bg px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                />
              </div>

              {/* Preset selector */}
              <div className="flex flex-col gap-2">
                <span className="text-sm font-medium text-ink">Chọn sơ đồ trải bài (tối đa 13 lá/bàn)</span>
                <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {studioPresets.map((p) => {
                    const active = setupPresetId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          readerAudio.playHover();
                          setSetupPresetId(p.id);
                        }}
                        className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                          active
                            ? 'border-gold bg-gold-soft text-ink'
                            : 'border-line bg-bg text-ink-secondary hover:border-gold/60 hover:text-ink'
                        }`}
                      >
                        <Layers className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{p.nameVi}</span>
                          <span className="block text-xs text-ink-muted">
                            {p.recommendedCards > 0 ? `${p.recommendedCards} lá` : 'Tự do (tối đa 13)'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartShuffle}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold text-sm font-semibold text-bg transition-all hover:brightness-95 active:scale-[0.99]"
              >
                <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Trộn bài &amp; mở bàn đọc
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* STEP 2: SHUFFLING */}
      {step === 'SHUFFLING' && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/80 backdrop-blur-sm">
          <LoaderCircle className="h-10 w-10 animate-spin text-gold" strokeWidth={1.5} aria-hidden="true" />
          <h3 className="font-display text-2xl font-bold tracking-tight text-ink">Đang trộn bài…</h3>
          <p className="text-sm text-ink-secondary">Tích tụ năng lượng và xòe bộ bài lên bàn đọc</p>
        </div>
      )}

      {/* STEP 3: MAIN READER STUDIO DESK & FAN DECK */}
      <ReaderStudioDesk
        dealtCards={activeDesk.dealtCards}
        selectedCardId={selectedCardId}
        onSelectCard={handleSelectCard}
        onFlipCard={handleFlipCard}
        slots={slots}
        onOpenGrimoire={handleOpenGrimoire}
        onUpdateCardPosition={handleUpdateCardPosition}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        activePresetName={presetInfo.nameVi}
        onClearDesk={handleClearDesk}
        onOpenLayoutMenu={handleOpenLayoutMenu}
        desks={deskTabs}
        activeDeskId={activeDeskId}
        onSwitchDesk={handleSwitchDesk}
        onCreateNewDesk={handleCreateNewDesk}
        onDeleteDesk={handleDeleteDesk}
      />

      {/* Arc Fan Deck Spread at Screen Bottom (AUTO HIDE WHEN SPREAD OR 13 LIMIT IS REACHED) */}
      {!isTargetSpreadComplete && (
        <ReaderFanDeck
          remainingCount={remainingCardCount}
          onPickCard={handlePickFromFan}
          disabled={isTargetSpreadComplete}
          isMaxLimitReached={activeDesk.dealtCards.length >= 13}
          onCreateNewDesk={handleCreateNewDesk}
        />
      )}

      {/* Grimoire Side Panel */}
      <ReaderGrimoire
        isOpen={isGrimoireOpen}
        onClose={handleCloseGrimoire}
        selectedCard={selectedCard}
        dealtCards={activeDesk.dealtCards}
        onUpdateNotes={handleUpdateNotes}
        generalNotes={activeDesk.generalNotes}
        onUpdateGeneralNotes={handleUpdateGeneralNotes}
        journalKey={activeDeskId}
        onSelectCard={handleSelectCard}
      />

      {/* Change Layout Preset Modal */}
      <AnimatePresence>
        {showPresetMenu && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-md space-y-4 rounded-3xl border border-line bg-surface p-5 text-ink shadow-2xl sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h3 className="font-display text-lg font-bold text-ink">
                  Đổi sơ đồ trải bài
                </h3>
                <button
                  type="button"
                  onClick={handleCloseLayoutMenu}
                  aria-label="Đóng"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-gold-soft hover:text-ink"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              <div className="flex max-h-72 flex-col gap-2 overflow-y-auto font-sans">
                {studioPresets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      readerAudio.playPageTurn();
                      handleUpdatePresetId(p.id);
                      setShowPresetMenu(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                      activeDesk.selectedPresetId === p.id
                        ? 'border-gold bg-gold-soft text-ink'
                        : 'border-line bg-bg text-ink-secondary hover:border-gold/60'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      <Layers className="h-4 w-4 text-gold" strokeWidth={1.75} aria-hidden="true" />
                      {p.nameVi}
                    </span>
                    <span className="text-xs text-ink-muted">{p.recommendedCards > 0 ? `${p.recommendedCards} lá` : 'Tự do (tối đa 13)'}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
