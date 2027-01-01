'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Home,
  Maximize2,
  Moon,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sun,
} from 'lucide-react';
import { getDeck } from '@/lib/deck-registry';
import { getCardDetailBySlug } from '@/lib/cards-details';
import TarotCard from '@/components/TarotCard';
import { useApiKey } from '@/components/ApiKeyProvider';
import { interpretCards } from '@/lib/gemini';
import AIInterpretation from '@/components/AIInterpretation';
import CardInspector from '@/components/CardInspector';
import { Button, buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

const DEEP_DETAIL_DECKS = ['rws', 'lightseer', 'modernwitch', 'yolo', 'kittycorn', 'moonlightsenshi'];

interface CardDetailClientProps {
  slug: string;
  deckId: string;
}

type DetailTab = 'overview' | 'upright' | 'reversed' | 'advice';

const TABS: Array<{ id: DetailTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = [
  { id: 'overview', label: 'Tổng quan', icon: Eye },
  { id: 'upright', label: 'Chiều xuôi', icon: Sun },
  { id: 'reversed', label: 'Chiều ngược', icon: Moon },
  { id: 'advice', label: 'Lời khuyên', icon: Heart },
];

export default function CardDetailClient({ slug, deckId: initialDeckId }: CardDetailClientProps) {
  const deckId = initialDeckId;
  const deckProvider = useMemo(() => getDeck(deckId), [deckId]);
  const card = useMemo(() => deckProvider.getBySlug(slug) || deckProvider.getById(Number(slug)) || undefined, [deckProvider, slug]);

  const deepDetail = useMemo(() => {
    if (DEEP_DETAIL_DECKS.includes(deckId)) {
      return getCardDetailBySlug(slug);
    }
    return null;
  }, [deckId, slug]);

  const { apiKey, firebaseAiAvailable } = useApiKey();
  const [isReversed, setIsReversed] = useState(false);
  const [isFlipped, setIsFlipped] = useState(true);
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');

  if (!card) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Không tìm thấy lá bài này</h1>
        <p className="text-ink-secondary">
          Có thể đường dẫn chưa đúng hoặc bộ bài chưa có lá này. Hãy quay lại thư viện để chọn lá khác nhé.
        </p>
        <Link href="/cards" className={buttonClasses('primary', 'md')}>
          Về thư viện bài
        </Link>
      </div>
    );
  }

  const currentIndex = deckProvider.cards.findIndex((c) => c.id === card.id);
  const prevCard = currentIndex > 0 ? deckProvider.cards[currentIndex - 1] : null;
  const nextCard = currentIndex < deckProvider.cards.length - 1 ? deckProvider.cards[currentIndex + 1] : null;
  const deckQuery = deckId === 'rws' ? '' : `?deck=${deckId}`;

  const handleAskMeoVang = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey && !firebaseAiAvailable) {
      setIsAskingAi(true);
      setAiError('Bạn cần thêm API key Gemini trong Cài đặt hoặc bật AI miễn phí để Mèo Vàng luận giải nhé.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setAiInterpretation('');
    setIsAskingAi(true);

    try {
      const promptQuestion = aiQuestion.trim()
        ? `Lá bài ${card.nameVi} (${card.nameEn}) ở trạng thái ${isReversed ? 'NGƯỢC' : 'XUÔI'}. Câu hỏi đặc biệt của người dùng: "${aiQuestion.trim()}"`
        : `Hãy cho tôi biết thêm bài học thông thái chuyên sâu từ lá bài ${card.nameVi} (${card.nameEn}) ở trạng thái ${isReversed ? 'NGƯỢC' : 'XUÔI'}.`;

      const response = await interpretCards(
        apiKey,
        [
          {
            slug: card.slug,
            nameVi: card.nameVi,
            nameEn: card.nameEn,
            isReversed,
            position: 'Lá Bài Nghiên Cứu',
            arcana: card.arcana,
            suit: card.suit,
            number: card.number,
            keywordsVi: card.keywordsVi,
            meaningUpright: card.meaningUpright,
            meaningReversed: card.meaningReversed,
          },
        ],
        {
          type: 'single',
          nameVi: 'Tra Cứu Chi Tiết',
          descriptionVi: 'Tra cứu chi tiết lá bài đơn lẻ',
          positions: [{ id: 1, nameVi: 'Lá Bài Nghiên Cứu', descriptionVi: '' }],
        },
        promptQuestion,
      );

      setAiInterpretation(response.interpretation);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Có lỗi xảy ra khi truyền tin tới Gemini AI. Thử lại sau nhé!');
    } finally {
      setAiLoading(false);
    }
  };

  const suitLabel =
    card.suit === 'wands'
      ? deckId === 'marseille'
        ? 'Gậy (Bâtons)'
        : 'Quyền trượng (Wands)'
      : card.suit === 'cups'
        ? deckId === 'marseille'
          ? 'Chén (Coupes)'
          : 'Thánh bôi (Cups)'
        : card.suit === 'swords'
          ? 'Kiếm (Swords)'
          : card.suit === 'pentacles'
            ? deckId === 'thoth'
              ? 'Đĩa tròn (Disks)'
              : deckId === 'marseille'
                ? 'Đồng tiền (Deniers)'
                : 'Tiền vàng (Pentacles)'
            : '';

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Breadcrumb + prev/next */}
        <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink-secondary">
            <Link href="/" className="inline-flex items-center gap-1 transition-colors hover:text-gold">
              <Home className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Trang chủ
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/cards${deckQuery}`} className="transition-colors hover:text-gold">
              {deckProvider.info.nameVi}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-ink">{card.nameVi}</span>
          </nav>
          <div className="flex items-center gap-2">
            {prevCard ? (
              <Link
                href={`/cards/${prevCard.slug}${deckQuery}`}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                {prevCard.nameVi}
              </Link>
            ) : (
              <span />
            )}
            {nextCard && (
              <Link
                href={`/cards/${nextCard.slug}${deckQuery}`}
                className="inline-flex h-9 items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold"
              >
                {nextCard.nameVi}
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[340px_minmax(0,1fr)] xl:gap-14">
          {/* Left: card art */}
          <aside className="flex flex-col items-center gap-5 lg:sticky lg:top-24">
            <div className="rounded-[28px] border border-line bg-surface p-5 shadow-[var(--shadow-warm)]">
              <TarotCard
                card={card}
                isFlipped={isFlipped}
                isReversed={isReversed}
                size="lg"
                interactive={true}
                onClick={() => setIsFlipped(!isFlipped)}
                deckCardBack={deckProvider.info.cardBackPath}
              />
            </div>

            <div className="flex w-full max-w-[240px] flex-col gap-2.5">
              <Button variant="secondary" size="sm" onClick={() => setIsFlipped(!isFlipped)} className="w-full">
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {isFlipped ? 'Úp lá bài' : 'Lật lá bài'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsReversed(!isReversed)}
                disabled={!isFlipped}
                className="w-full"
              >
                <RotateCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                {isReversed ? 'Xoay xuôi' : 'Xoay ngược'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsInspectorOpen(true)}
                disabled={!isFlipped}
                className="w-full"
              >
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                Ngắm chi tiết
              </Button>
            </div>

            <div className="flex w-full max-w-[240px] flex-wrap justify-center gap-2 text-xs text-ink-secondary">
              <span className="rounded-full border border-line bg-surface px-3 py-1">
                {deckProvider.info.nameVi}
              </span>
              <span className="rounded-full border border-line bg-surface px-3 py-1">
                {card.arcana === 'major' ? 'Đại bí ẩn' : 'Tiểu bí ẩn'}
              </span>
              {suitLabel && (
                <span className="rounded-full border border-line bg-surface px-3 py-1">{suitLabel}</span>
              )}
              <span className="rounded-full border border-line bg-surface px-3 py-1">#{card.number}</span>
            </div>
          </aside>

          {/* Right: content */}
          <div className="flex min-w-0 flex-col gap-7">
            <header className="flex flex-col gap-3">
              <div>
                <span className="eyebrow">{deckProvider.info.nameVi}</span>
                <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                  {card.nameVi}
                </h1>
                <p className="mt-1 font-lora text-lg italic text-ink-secondary">{card.nameEn}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {card.keywordsVi.map((keyword, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-gold/25 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </header>

            {deepDetail ? (
              <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-warm)] sm:p-7">
                <div className="flex gap-1 overflow-x-auto border-b border-line pb-3" role="tablist" aria-label="Nội dung lá bài">
                  {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = detailTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setDetailTab(tab.id)}
                        className={cn(
                          'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold transition-colors',
                          active ? 'bg-gold-soft text-gold' : 'text-ink-secondary hover:bg-gold-soft/60 hover:text-ink',
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-5 font-lora text-[15px] leading-relaxed text-ink">
                  {detailTab === 'overview' && (
                    <div className="flex flex-col gap-5 animate-[fadeIn_0.2s_ease-out]">
                      <div>
                        <h2 className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                          Ý nghĩa tổng quan
                        </h2>
                        <p className="whitespace-pre-wrap">{deepDetail.generalOverview}</p>
                      </div>
                      <div className="border-t border-line pt-5">
                        <h2 className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                          Giải mã hình ảnh
                        </h2>
                        <p className="whitespace-pre-wrap">{deepDetail.symbolism}</p>
                      </div>
                    </div>
                  )}

                  {detailTab === 'upright' && (
                    <div className="flex flex-col gap-4 animate-[fadeIn_0.2s_ease-out]">
                      <div className="rounded-2xl border border-forest/30 bg-forest/5 p-4">
                        <h2 className="mb-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                          Thông điệp chung
                        </h2>
                        <p>{deepDetail.upright.general}</p>
                      </div>
                      {[
                        ['Công việc & tài chính', deepDetail.upright.career],
                        ['Tình cảm & mối quan hệ', deepDetail.upright.love],
                        ['Sức khỏe & tinh thần', deepDetail.upright.health],
                      ].map(([label, text]) => (
                        <div key={label} className="rounded-2xl border border-line bg-bg p-4">
                          <h3 className="mb-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                            {label}
                          </h3>
                          <p>{text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {detailTab === 'reversed' && (
                    <div className="flex flex-col gap-4 animate-[fadeIn_0.2s_ease-out]">
                      <div className="rounded-2xl border border-terracotta/30 bg-terracotta/5 p-4">
                        <h2 className="mb-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-terracotta">
                          Thông điệp chung
                        </h2>
                        <p>{deepDetail.reversed.general}</p>
                      </div>
                      {[
                        ['Công việc & tài chính', deepDetail.reversed.career],
                        ['Tình cảm & mối quan hệ', deepDetail.reversed.love],
                        ['Sức khỏe & tinh thần', deepDetail.reversed.health],
                      ].map(([label, text]) => (
                        <div key={label} className="rounded-2xl border border-line bg-bg p-4">
                          <h3 className="mb-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                            {label}
                          </h3>
                          <p>{text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {detailTab === 'advice' && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-gold/25 bg-gold-soft/60 p-5 animate-[fadeIn_0.2s_ease-out]">
                      <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                        Lời nhắn từ Mèo Vàng
                      </h2>
                      <p className="whitespace-pre-wrap italic">{deepDetail.advice}</p>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="flex flex-col gap-4">
                <div
                  className={cn(
                    'rounded-2xl border p-5 transition-all',
                    !isReversed ? 'border-forest/35 bg-surface shadow-[var(--shadow-warm)]' : 'border-line bg-surface/60 opacity-75',
                  )}
                >
                  <h2 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold text-forest">
                    <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Chiều xuôi (Upright)
                  </h2>
                  <p className="font-lora text-[15px] leading-relaxed text-ink">{card.meaningUpright}</p>
                </div>
                <div
                  className={cn(
                    'rounded-2xl border p-5 transition-all',
                    isReversed ? 'border-terracotta/35 bg-surface shadow-[var(--shadow-warm)]' : 'border-line bg-surface/60 opacity-75',
                  )}
                >
                  <h2 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold text-terracotta">
                    <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Chiều ngược (Reversed)
                  </h2>
                  <p className="font-lora text-[15px] leading-relaxed text-ink">{card.meaningReversed}</p>
                </div>
                <p className="rounded-2xl border border-line bg-surface/60 px-4 py-3 text-sm text-ink-secondary">
                  Bộ bài này chưa có luận giải chuyên sâu theo từng mục (công việc, tình cảm, sức khỏe). Bạn vẫn có thể
                  hỏi Mèo Vàng ở khung bên dưới để nhận luận giải riêng cho lá bài này.
                </p>
              </section>
            )}

            {/* AI ask panel */}
            <section className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-warm)] sm:p-7">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold">
                  <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Hỏi Mèo Vàng về lá bài này</h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                    Bạn có thắc mắc riêng về lá {card.nameVi} ở thế {isReversed ? 'ngược' : 'xuôi'}? Đặt câu hỏi để nhận
                    luận giải dành cho tình huống của bạn.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAskMeoVang} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <label htmlFor="card-ai-question" className="sr-only">
                  Câu hỏi cho Mèo Vàng về lá bài
                </label>
                <input
                  id="card-ai-question"
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ví dụ: Tình yêu sắp tới với lá bài này sẽ ra sao?"
                  className="h-12 flex-1 rounded-full border border-line bg-bg px-5 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                />
                <Button type="submit" size="md" loading={aiLoading} className="shrink-0">
                  {aiLoading ? 'Đang luận giải…' : 'Gửi câu hỏi'}
                </Button>
              </form>

              {isAskingAi && (
                <div className="mt-5 border-t border-line pt-5 animate-[fadeIn_0.3s_ease-out]">
                  <AIInterpretation
                    interpretation={aiInterpretation}
                    loading={aiLoading}
                    error={aiError}
                    onRetry={() => {
                      const mockEvent = { preventDefault: () => {} } as React.FormEvent;
                      handleAskMeoVang(mockEvent);
                    }}
                  />
                </div>
              )}
            </section>

            {/* Prev / Next bottom */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {prevCard ? (
                <Link
                  href={`/cards/${prevCard.slug}${deckQuery}`}
                  className="group flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-gold"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-gold" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">Lá trước</p>
                    <p className="truncate font-display font-bold text-ink group-hover:text-gold">{prevCard.nameVi}</p>
                  </div>
                </Link>
              ) : (
                <span />
              )}
              {nextCard ? (
                <Link
                  href={`/cards/${nextCard.slug}${deckQuery}`}
                  className="group flex items-center justify-end gap-3 rounded-2xl border border-line bg-surface p-4 text-right transition-colors hover:border-gold"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-ink-muted">Lá tiếp theo</p>
                    <p className="truncate font-display font-bold text-ink group-hover:text-gold">{nextCard.nameVi}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted group-hover:text-gold" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              ) : (
                <span />
              )}
            </div>
          </div>
        </div>

        <CardInspector card={card} isOpen={isInspectorOpen} onClose={() => setIsInspectorOpen(false)} />
      </div>
    </div>
  );
}
