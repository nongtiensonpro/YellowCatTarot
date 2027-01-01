'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { TarotCard } from '@/lib/cards-data';
import { getDeck } from '@/lib/deck-registry';
import { cn } from '@/lib/cn';

interface CardInspectorProps {
  card: TarotCard;
  isOpen: boolean;
  onClose: () => void;
  singleCardOnly?: boolean;
  deckId?: string;
}

export default function CardInspector({
  card,
  isOpen,
  onClose,
  singleCardOnly = false,
  deckId = 'rws',
}: CardInspectorProps) {
  const [currentCard, setCurrentCard] = useState<TarotCard>(card);
  const [zoomScale, setZoomScale] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showInfo, setShowInfo] = useState(false);
  const [showDpad, setShowDpad] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect screen size on mount & when isOpen changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setShowInfo(!mobile);
    }
  }, [isOpen]);

  // Toggle body styling & scroll lock when inspector is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('inspector-open');
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.classList.remove('inspector-open');
        document.body.style.overflow = previousOverflow;
      };
    }
    document.body.classList.remove('inspector-open');
  }, [isOpen]);

  // Reset state when card changes
  useEffect(() => {
    setCurrentCard(card);
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
  }, [card]);

  // Move focus into the dialog & restore on close
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => rootRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(timer);
      previous?.focus?.();
    };
  }, [isOpen]);

  const handlePrev = () => {
    if (singleCardOnly) return;
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    const deckProvider = getDeck(deckId);
    const currentIndex = deckProvider.cards.findIndex((c) => c.id === currentCard.id);
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : deckProvider.cards.length - 1;
    setCurrentCard(deckProvider.cards[prevIndex]);
  };

  const handleNext = () => {
    if (singleCardOnly) return;
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    const deckProvider = getDeck(deckId);
    const currentIndex = deckProvider.cards.findIndex((c) => c.id === currentCard.id);
    const nextIndex = currentIndex < deckProvider.cards.length - 1 ? currentIndex + 1 : 0;
    setCurrentCard(deckProvider.cards[nextIndex]);
  };

  // Handle keyboard shortcuts (Escape, Left, Right Arrow, Tab trap)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (!singleCardOnly && e.key === 'ArrowLeft') {
        handlePrev();
      } else if (!singleCardOnly && e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'Tab' && rootRef.current) {
        const nodes = Array.from(
          rootRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => el.offsetParent !== null);
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const getClampedOffset = (x: number, y: number, scale: number) => {
    if (!cardRef.current || !containerRef.current) return { x: 0, y: 0 };
    const cardRect = cardRef.current.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();
    const baseWidth = cardRect.width / scale;
    const baseHeight = cardRect.height / scale;
    const zoomedWidth = baseWidth * scale;
    const zoomedHeight = baseHeight * scale;
    const maxX = zoomedWidth > containerRect.width ? (zoomedWidth - containerRect.width) / 2 : 0;
    const maxY = zoomedHeight > containerRect.height ? (zoomedHeight - containerRect.height) / 2 : 0;
    const limitX = maxX + 50;
    const limitY = maxY + 50;
    return {
      x: Math.max(-limitX, Math.min(limitX, x)),
      y: Math.max(-limitY, Math.min(limitY, y)),
    };
  };

  const updateZoomAndOffset = (newScale: number) => {
    const scale = Math.max(1, Math.min(3, newScale));
    setZoomScale(scale);
    if (scale === 1) {
      setPanOffset({ x: 0, y: 0 });
    } else {
      setPanOffset((prev) => getClampedOffset(prev.x, prev.y, scale));
    }
  };

  const handleResetZoom = () => updateZoomAndOffset(1);
  const handleDoubleClick = () => updateZoomAndOffset(zoomScale > 1 ? 1 : 2);

  const handleWheel = (e: React.WheelEvent) => {
    updateZoomAndOffset(zoomScale + (e.deltaY < 0 ? 0.25 : -0.25));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomScale <= 1) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    e.preventDefault();
    dragStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current || zoomScale <= 1) return;
    e.preventDefault();
    const rawX = e.clientX - dragStartRef.current.x;
    const rawY = e.clientY - dragStartRef.current.y;
    setPanOffset(getClampedOffset(rawX, rawY, zoomScale));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const panStep = 120;
  const panUp = () => setPanOffset((prev) => getClampedOffset(prev.x, prev.y + panStep, zoomScale));
  const panDown = () => setPanOffset((prev) => getClampedOffset(prev.x, prev.y - panStep, zoomScale));
  const panLeft = () => setPanOffset((prev) => getClampedOffset(prev.x + panStep, prev.y, zoomScale));
  const panRight = () => setPanOffset((prev) => getClampedOffset(prev.x - panStep, prev.y, zoomScale));

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (singleCardOnly || zoomScale > 1) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 60) {
      if (diff > 0) handlePrev();
      else handleNext();
    }
  };

  const iconButton =
    'inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/60 text-ink-secondary transition-colors hover:border-gold hover:text-gold disabled:opacity-30 disabled:pointer-events-none';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={rootRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`Ngắm lá bài ${currentCard.nameVi}`}
          data-workspace="candle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[99] flex select-none flex-col overflow-hidden bg-[#0b0806]/95 text-ink outline-none backdrop-blur-md"
          onWheel={handleWheel}
        >
          {/* Top bar */}
          <div className="relative z-40 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-black/40 px-4 sm:px-6">
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-base font-bold text-ink sm:text-lg">{currentCard.nameVi}</h2>
              <p className="truncate text-xs text-ink-secondary">
                {currentCard.nameEn} · {currentCard.arcana === 'major' ? 'Đại bí ẩn' : 'Tiểu bí ẩn'}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button type="button" onClick={() => updateZoomAndOffset(zoomScale - 0.5)} disabled={zoomScale <= 1} className={iconButton} aria-label="Thu nhỏ" title="Thu nhỏ">
                <ZoomOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <span className="w-12 text-center text-xs font-semibold text-gold" aria-live="polite">
                {Math.round(zoomScale * 100)}%
              </span>
              <button type="button" onClick={() => updateZoomAndOffset(zoomScale + 0.5)} disabled={zoomScale >= 3} className={iconButton} aria-label="Phóng to" title="Phóng to">
                <ZoomIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              {zoomScale > 1 && (
                <>
                  <button type="button" onClick={handleResetZoom} className={iconButton} aria-label="Đặt lại tỉ lệ" title="Đặt lại tỉ lệ">
                    <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDpad((v) => !v)}
                    className={cn(iconButton, showDpad && 'border-gold text-gold')}
                    aria-label={showDpad ? 'Ẩn bảng điều hướng' : 'Hiện bảng điều hướng'}
                    title={showDpad ? 'Ẩn bảng điều hướng' : 'Hiện bảng điều hướng'}
                  >
                    <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowInfo((v) => !v)}
                className={cn(iconButton, showInfo && 'border-gold text-gold')}
                aria-label={showInfo ? 'Ẩn thông tin lá bài' : 'Hiện thông tin lá bài'}
                aria-pressed={showInfo}
                title={showInfo ? 'Ẩn thông tin' : 'Hiện thông tin'}
              >
                <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gold px-4 text-sm font-semibold text-bg transition-all hover:brightness-95"
                aria-label="Đóng trình xem lá bài"
              >
                <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span className="hidden sm:inline">Đóng</span>
              </button>
            </div>
          </div>

          {/* Main viewport */}
          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden p-4 md:flex-row md:p-6">
            {!singleCardOnly && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Lá bài trước"
                title="Lá bài trước"
                className="absolute left-2 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-ink backdrop-blur-md transition-colors hover:border-gold hover:text-gold md:left-4"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}

            <div
              ref={containerRef}
              className="relative flex h-full w-full flex-1 items-center justify-center overflow-hidden"
              style={{ cursor: zoomScale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <motion.div
                ref={cardRef}
                key={currentCard.id}
                animate={{ scale: zoomScale, x: panOffset.x, y: panOffset.y }}
                transition={isDragging ? { type: 'tween', duration: 0 } : { type: 'spring', damping: 25, stiffness: 150 }}
                onDoubleClick={handleDoubleClick}
                className="relative aspect-[1501/2553] h-[64vh] max-h-[70vh] select-none overflow-hidden rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.65)] md:h-[80vh] md:max-h-[82vh] md:rounded-3xl"
              >
                <Image
                  src={currentCard.imagePath}
                  alt={currentCard.nameVi}
                  fill
                  unoptimized
                  sizes="100vw"
                  className="object-fill pointer-events-none"
                  priority
                />
              </motion.div>

              {/* Pan controls when zoomed */}
              <AnimatePresence>
                {zoomScale > 1 && showDpad && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    className={cn(
                      'absolute z-40 flex flex-col items-center',
                      isMobile ? 'bottom-6 left-4' : 'bottom-6 left-6',
                    )}
                  >
                    <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-gold/30 bg-black/70 shadow-2xl backdrop-blur-md">
                      <div className="pointer-events-none absolute inset-2 rounded-full border border-dashed border-gold/20" />
                      <button type="button" onClick={panUp} className="absolute left-1/2 top-1.5 inline-flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full text-ink hover:text-gold" aria-label="Di chuyển lên" title="Di chuyển lên">
                        <ArrowUp className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={panDown} className="absolute bottom-1.5 left-1/2 inline-flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full text-ink hover:text-gold" aria-label="Di chuyển xuống" title="Di chuyển xuống">
                        <ArrowDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={panLeft} className="absolute left-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink hover:text-gold" aria-label="Di chuyển sang trái" title="Di chuyển sang trái">
                        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={panRight} className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink hover:text-gold" aria-label="Di chuyển sang phải" title="Di chuyển sang phải">
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPanOffset({ x: 0, y: 0 })}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/20 text-gold transition-colors hover:bg-gold hover:text-bg"
                        aria-label="Căn giữa hình ảnh"
                        title="Căn giữa hình ảnh"
                      >
                        <Crosshair className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {!singleCardOnly && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="Lá bài kế tiếp"
                title="Lá bài kế tiếp"
                className="absolute right-2 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/50 text-ink backdrop-blur-md transition-colors hover:border-gold hover:text-gold md:right-4"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}

            {/* Info side panel */}
            <AnimatePresence>
              {showInfo && (
                <motion.aside
                  initial={isMobile ? { y: 300, opacity: 0 } : { x: 300, opacity: 0 }}
                  animate={isMobile ? { y: 0, opacity: 1 } : { x: 0, opacity: 1 }}
                  exit={isMobile ? { y: 300, opacity: 0 } : { x: 300, opacity: 0 }}
                  className="absolute bottom-0 left-0 right-0 z-30 flex max-h-[44vh] w-full flex-col gap-3 overflow-y-auto rounded-t-2xl border border-line bg-surface p-4 text-sm text-ink shadow-2xl md:relative md:bottom-auto md:left-auto md:right-auto md:ml-6 md:h-[80vh] md:max-h-[80vh] md:w-80 md:rounded-3xl md:p-5"
                >
                  {isMobile && (
                    <button
                      type="button"
                      onClick={() => setShowInfo(false)}
                      aria-label="Đóng bảng thông tin"
                      className="mx-auto mb-1 h-1.5 w-12 shrink-0 rounded-full bg-line-strong"
                    />
                  )}

                  <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-ink">{currentCard.nameVi}</h3>
                      <p className="text-xs italic text-ink-secondary">{currentCard.nameEn}</p>
                    </div>
                    <span className="rounded-full border border-gold/30 bg-gold-soft px-2.5 py-0.5 text-xs font-semibold text-gold">
                      #{currentCard.id}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {currentCard.keywordsVi.map((kw, idx) => (
                      <span key={idx} className="rounded-full border border-line bg-bg px-2.5 py-0.5 text-xs text-ink-secondary">
                        {kw}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1 rounded-2xl border border-forest/30 bg-forest/5 p-3.5">
                    <h4 className="font-sans text-xs font-semibold text-forest">Ý nghĩa chiều xuôi</h4>
                    <p className="font-lora text-sm leading-relaxed text-ink">{currentCard.meaningUpright}</p>
                  </div>

                  <div className="flex flex-col gap-1 rounded-2xl border border-terracotta/30 bg-terracotta/5 p-3.5">
                    <h4 className="font-sans text-xs font-semibold text-terracotta">Ý nghĩa chiều ngược</h4>
                    <p className="font-lora text-sm leading-relaxed text-ink">{currentCard.meaningReversed}</p>
                  </div>

                  <p className="mt-auto hidden border-t border-line pt-3 text-center font-lora text-xs italic text-ink-muted md:block">
                    {singleCardOnly
                      ? 'Cuộn chuột hoặc nhấp đúp để phóng to. Khi phóng to, kéo ảnh hoặc dùng bảng điều hướng.'
                      : 'Cuộn chuột hoặc nhấp đúp để phóng to. Kéo ảnh hoặc dùng bảng điều hướng. Vuốt ngang để chuyển lá.'}
                  </p>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile toggle when info hidden */}
          {isMobile && !showInfo && (
            <button
              type="button"
              onClick={() => setShowInfo(true)}
              className="absolute bottom-5 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-gold/40 bg-black/70 px-4 py-2.5 text-sm font-semibold text-gold shadow-lg backdrop-blur-md"
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Xem ý nghĩa
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
