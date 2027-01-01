'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, KeyRound, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { getRandomCards, TarotCard as TarotCardType } from '@/lib/cards-data';
import { spreadTypes } from '@/lib/spreads';
import { interpretCards, CardReading, createUserPrompt } from '@/lib/gemini';
import { useApiKey } from '@/components/ApiKeyProvider';
import ReadingBoard from '@/components/ReadingBoard';
import CardDeck from '@/components/CardDeck';
import YellowCat, { YellowCatState } from '@/components/YellowCat';
import AIInterpretation from '@/components/AIInterpretation';
import CardInspector from '@/components/CardInspector';
import ReadingStepper from '@/components/reading/ReadingStepper';
import { Button, buttonClasses } from '@/components/ui/Button';

type FlowStep = 'INPUT' | 'SHUFFLING' | 'PICKING' | 'RESULT' | 'INTERPRETING' | 'COMPLETE';

export default function ThreeCardReading() {
  const { apiKey, firebaseAiAvailable, shuffleTheme, pickingTheme, reduceMotion, setBackgroundTheme } = useApiKey();
  const spreadType = spreadTypes['three-card'];

  useEffect(() => {
    setBackgroundTheme('enchanted-forest');
  }, [setBackgroundTheme]);

  const [weatherEffect, setWeatherEffect] = useState<'wind' | 'sun' | 'fog' | null>(null);
  const [step, setStep] = useState<FlowStep>('INPUT');
  const [userQuestion, setUserQuestion] = useState('');
  const [deckCount] = useState(78);
  const [drawnCards, setDrawnCards] = useState<{
    card: TarotCardType;
    isReversed: boolean;
    isFlipped: boolean;
  }[]>([]);
  const [preparedCards, setPreparedCards] = useState<{ card: TarotCardType; isReversed: boolean }[]>([]);
  const [selectedInspectCard, setSelectedInspectCard] = useState<TarotCardType | null>(null);
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [userPrompt, setUserPrompt] = useState('');
  const [hoveredCardIdx, setHoveredCardIdx] = useState<number | null>(null);
  const [missingKey, setMissingKey] = useState(false);

  const latestFlippedCard = React.useMemo(() => {
    const flipped = drawnCards.filter((c) => c.isFlipped);
    if (hoveredCardIdx !== null) {
      const cardAtHover = drawnCards[hoveredCardIdx];
      return {
        slug: cardAtHover?.card.slug || '',
        arcana: cardAtHover?.card.arcana || 'major',
        suit: cardAtHover?.card.suit,
        isReversed: cardAtHover?.isReversed,
        positionIndex: hoveredCardIdx,
      };
    }
    if (flipped.length === 0) return undefined;
    const latest = flipped[flipped.length - 1];
    return {
      slug: latest.card.slug,
      arcana: latest.card.arcana,
      suit: latest.card.suit,
      isReversed: latest.isReversed,
      positionIndex: drawnCards.indexOf(latest),
    };
  }, [drawnCards, hoveredCardIdx]);

  const getCatProps = (): { state: YellowCatState; speech: string } => {
    switch (step) {
      case 'INPUT':
        return {
          state: 'idle',
          speech: 'Trải bài ba lá soi rọi Quá khứ, Hiện tại và Tương lai. Hãy nhập câu hỏi rồi mình cùng xáo bài nhé.',
        };
      case 'SHUFFLING':
        return {
          state: 'shuffle',
          speech:
            drawnCards.length === 0
              ? 'Mình đang xáo bài, kết nối dòng chảy thời gian quanh câu hỏi của bạn…'
              : 'Mình xáo tiếp cho lá kế tiếp nhé…',
        };
      case 'PICKING': {
        const drawnCount = drawnCards.filter((c) => c.isFlipped).length;
        if (drawnCount === 0) return { state: 'idle', speech: 'Đầu tiên, hãy rút lá bài đại diện cho QUÁ KHỨ.' };
        if (drawnCount === 1) return { state: 'idle', speech: 'Tiếp theo, hãy rút lá bài cho HIỆN TẠI.' };
        return { state: 'idle', speech: 'Lá cuối cùng — hãy chọn lá bài cho TƯƠNG LAI.' };
      }
      case 'RESULT':
        return {
          state: 'happy',
          speech: 'Cả ba lá bài đã hé lộ. Bạn sẵn sàng nghe Mèo Vàng luận giải chưa?',
        };
      case 'INTERPRETING':
        return {
          state: 'reading',
          speech: 'Ba dòng năng lượng đang giao thoa… Mình đang đọc kỹ từng lá một.',
        };
      case 'COMPLETE':
        return {
          state: 'happy',
          speech: 'Mình đã nối xong câu chuyện của ba lá bài. Cùng ngẫm lại một chút nhé.',
        };
      default:
        return { state: 'idle', speech: 'Mèo Vàng luôn lắng nghe bạn.' };
    }
  };

  const catProps = getCatProps();

  const handleStartShuffle = () => {
    setMissingKey(false);
    setStep('SHUFFLING');
    setDrawnCards([]);
    setAiInterpretation('');
    setAiError('');
    const randomResults = getRandomCards(3);
    setPreparedCards(randomResults);

    if (shuffleTheme === 'wheel-of-fate') {
      const weathers = ['wind', 'sun', 'fog'] as const;
      setWeatherEffect(weathers[Math.floor(Math.random() * weathers.length)]);
    } else {
      setWeatherEffect(null);
    }

    const finishShuffle = () => setStep('PICKING');
    if (shuffleTheme !== 'soot-sprite') {
      setTimeout(finishShuffle, reduceMotion ? 100 : 1800);
    } else {
      (window as any).finishThreeShuffle = finishShuffle;
    }
  };

  const handleSelectCard = (index: number) => {
    if (step !== 'PICKING' || preparedCards.length === 0) return;
    const drawnCount = drawnCards.length;
    if (drawnCount >= 3) return;

    const nextCard = preparedCards[drawnCount];
    const newDrawn = [
      ...drawnCards,
      { card: nextCard.card, isReversed: nextCard.isReversed, isFlipped: true },
    ];
    setDrawnCards(newDrawn);

    if (newDrawn.length === 3) {
      setStep('RESULT');
    } else {
      setStep('SHUFFLING');
      if (shuffleTheme === 'wheel-of-fate') {
        const weathers = ['wind', 'sun', 'fog'] as const;
        setWeatherEffect(weathers[Math.floor(Math.random() * weathers.length)]);
      } else {
        setWeatherEffect(null);
      }
      const finishShuffle = () => setStep('PICKING');
      if (shuffleTheme !== 'soot-sprite') {
        setTimeout(finishShuffle, reduceMotion ? 100 : 1500);
      } else {
        (window as any).finishThreeShuffle = finishShuffle;
      }
    }
  };

  const handleAutoDraw = () => {
    if (step !== 'PICKING' || preparedCards.length === 0) return;
    const tempCards = preparedCards.map((c) => ({
      card: c.card,
      isReversed: c.isReversed,
      isFlipped: false,
    }));
    setDrawnCards(tempCards);
    setStep('RESULT');
    tempCards.forEach((_, idx) => {
      setTimeout(() => {
        setDrawnCards((prev) => prev.map((c, i) => (i === idx ? { ...c, isFlipped: true } : c)));
      }, (idx + 1) * 400);
    });
  };

  const handleGetInterpretation = async () => {
    if (drawnCards.length < 3) return;
    if (!apiKey && !firebaseAiAvailable) {
      setMissingKey(true);
      return;
    }
    setMissingKey(false);
    setStep('INTERPRETING');
    setAiLoading(true);
    setAiError('');
    setAiInterpretation('');

    try {
      const cardsReading: CardReading[] = drawnCards.map((item, idx) => ({
        slug: item.card.slug,
        nameVi: item.card.nameVi,
        nameEn: item.card.nameEn,
        isReversed: item.isReversed,
        position: spreadType.positions[idx].nameVi,
        arcana: item.card.arcana,
        suit: item.card.suit,
        number: item.card.number,
        keywordsVi: item.card.keywordsVi,
        meaningUpright: item.card.meaningUpright,
        meaningReversed: item.card.meaningReversed,
      }));
      const promptText = createUserPrompt(cardsReading, spreadType, userQuestion);
      setUserPrompt(promptText);
      const response = await interpretCards(apiKey, cardsReading, spreadType, userQuestion);
      setAiInterpretation(response.interpretation);
      setStep('COMPLETE');
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Lỗi kết nối vũ trụ. Xin thử lại sau!');
      setStep('RESULT');
    } finally {
      setAiLoading(false);
    }
  };

  const handleReset = () => {
    setStep('INPUT');
    setUserQuestion('');
    setDrawnCards([]);
    setPreparedCards([]);
    setAiInterpretation('');
    setAiError('');
    setUserPrompt('');
    setMissingKey(false);
  };

  const currentStep: 1 | 2 | 3 =
    step === 'INPUT' ? 1 : step === 'SHUFFLING' || step === 'PICKING' ? 2 : 3;
  const drawnCount = drawnCards.filter((c) => c.isFlipped).length;

  return (
    <div className="flex w-full flex-1 flex-col items-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex w-full max-w-[1120px] flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/reading"
              className="inline-flex items-center gap-1.5 text-sm text-ink-secondary transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Các kiểu trải bài
            </Link>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Trải ba lá
            </h1>
            <p className="mt-1 text-[15px] text-ink-secondary">
              Quá khứ · Hiện tại · Tương lai — nhìn trọn dòng chảy của câu chuyện.
            </p>
          </div>
          <ReadingStepper current={currentStep} />
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Cat sidebar */}
          <aside className="order-2 flex flex-col items-center gap-3 rounded-3xl border border-line bg-surface/70 p-4 lg:order-1 lg:sticky lg:top-24">
            {step === 'PICKING' && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold animate-[fadeIn_0.3s_ease-out]">
                Đã rút {drawnCards.length} / 3 lá
              </div>
            )}
            <YellowCat
              state={catProps.state}
              size="md"
              speechBubble={catProps.speech}
              drawnCardsCount={drawnCount}
              currentCard={latestFlippedCard}
              spreadContext="three-card"
            />
            {step === 'PICKING' && (
              <Button variant="secondary" size="sm" onClick={handleAutoDraw} className="w-full animate-[fadeIn_0.3s_ease-out]">
                <Wand2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Mèo Vàng rút nhanh
              </Button>
            )}
          </aside>

          {/* Workboard */}
          <div className="order-1 flex min-w-0 flex-col gap-6 lg:order-2">
            <AnimatePresence mode="wait">
              {step === 'INPUT' && (
                <motion.div
                  key="step-input"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] sm:p-8"
                >
                  <div>
                    <span className="eyebrow">Bước 1</span>
                    <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                      Câu chuyện bạn muốn soi tỏ
                    </h2>
                    <p className="mt-1 text-sm text-ink-secondary">
                      Một chủ đề hoặc câu hỏi giúp ba lá bài nói cùng một ngôn ngữ.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="three-question" className="text-sm font-medium text-ink">
                      Câu hỏi của bạn
                    </label>
                    <textarea
                      id="three-question"
                      value={userQuestion}
                      onChange={(e) => setUserQuestion(e.target.value)}
                      placeholder="Ví dụ: Sự nghiệp năm nay của tôi sẽ chuyển biến thế nào?"
                      className="h-28 w-full resize-none rounded-2xl border border-line bg-bg p-4 font-lora text-[15px] leading-relaxed text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    />
                  </div>
                  <Button size="lg" onClick={handleStartShuffle} className="w-full">
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Bắt đầu xáo bài
                  </Button>
                </motion.div>
              )}

              {(step === 'SHUFFLING' || step === 'PICKING') && (
                <motion.div
                  key="step-picking"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                  className="relative flex min-h-[420px] flex-col items-center overflow-hidden rounded-3xl border border-line bg-surface p-4 shadow-[var(--shadow-warm)] sm:p-6"
                >
                  {step === 'PICKING' && (
                    <p className="mb-2 text-center text-sm font-medium text-ink-secondary">
                      {drawnCount === 0
                        ? 'Chọn lá bài cho QUÁ KHỨ'
                        : drawnCount === 1
                          ? 'Chọn lá bài cho HIỆN TẠI'
                          : 'Chọn lá bài cho TƯƠNG LAI'}
                    </p>
                  )}
                  <CardDeck
                    cardsCount={deckCount}
                    onSelectCard={handleSelectCard}
                    isShuffling={step === 'SHUFFLING'}
                    isDeckSpread={step === 'PICKING'}
                    shuffleTheme={shuffleTheme}
                    pickingTheme={pickingTheme}
                    weatherEffect={weatherEffect}
                    reduceMotion={reduceMotion}
                    onStopShuffle={() => {
                      if ((window as any).finishThreeShuffle) (window as any).finishThreeShuffle();
                    }}
                  />
                </motion.div>
              )}

              {(step === 'RESULT' || step === 'INTERPRETING' || step === 'COMPLETE') && drawnCards.length > 0 && (
                <motion.div
                  key="step-result"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col gap-5"
                >
                  <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-warm)] sm:p-7">
                    <span className="eyebrow">Bàn trải bài của bạn</span>
                    <ReadingBoard
                      cards={drawnCards}
                      spreadType={spreadType}
                      interactive={false}
                      onInspectCard={(card) => setSelectedInspectCard(card)}
                      onCardHover={setHoveredCardIdx}
                    />

                    {step === 'RESULT' && (
                      <div className="flex w-full max-w-lg flex-col gap-3">
                        {aiError && !aiLoading && (
                          <div
                            role="alert"
                            className="flex flex-col gap-2 rounded-2xl border border-danger/30 bg-danger-soft p-3.5 text-left text-sm text-danger"
                          >
                            <p className="font-semibold">Mèo Vàng chưa thể luận giải</p>
                            <p className="break-words text-ink-secondary">{aiError}</p>
                            <Button variant="danger" size="sm" onClick={handleGetInterpretation} className="w-fit">
                              Thử lại
                            </Button>
                          </div>
                        )}
                        {missingKey && (
                          <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-2xl border border-gold/30 bg-gold-soft/70 p-3.5 text-left text-sm text-ink-secondary"
                          >
                            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
                            <span>
                              Bạn cần thêm API key Gemini trong <strong className="font-semibold text-ink">Cài đặt</strong>{' '}
                              (góc trên bên phải) để Mèo Vàng luận giải trải bài này.
                            </span>
                          </div>
                        )}
                        <Button size="lg" onClick={handleGetInterpretation} disabled={aiLoading} className="w-full">
                          <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          Luận giải toàn bộ trải bài
                        </Button>
                      </div>
                    )}
                  </div>

                  {(step === 'INTERPRETING' || step === 'COMPLETE') && (
                    <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] sm:p-8">
                      <AIInterpretation
                        interpretation={aiInterpretation}
                        loading={aiLoading}
                        error={aiError}
                        onRetry={handleGetInterpretation}
                        spreadInfo={`Trải bài 3 lá (Quá Khứ: ${drawnCards[0].card.nameVi} | Hiện Tại: ${drawnCards[1].card.nameVi} | Tương Lai: ${drawnCards[2].card.nameVi}) ${
                          userQuestion ? `| Câu hỏi: "${userQuestion}"` : ''
                        }`}
                        userPrompt={userPrompt}
                      />
                    </div>
                  )}

                  {(step === 'COMPLETE' || step === 'RESULT') && (
                    <div className="flex flex-wrap justify-center gap-3 sm:justify-end">
                      <Button variant="secondary" size="md" onClick={handleReset}>
                        <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        Trải bài khác
                      </Button>
                      <Link href="/reading" className={buttonClasses('ghost', 'md')}>
                        Về không gian trải bài
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {selectedInspectCard && (
        <CardInspector
          card={selectedInspectCard}
          isOpen={!!selectedInspectCard}
          onClose={() => setSelectedInspectCard(null)}
          singleCardOnly
        />
      )}
    </div>
  );
}
