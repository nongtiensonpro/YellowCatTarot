'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, KeyRound, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import YellowCat, { YellowCatState } from '@/components/YellowCat';
import { useApiKey } from '@/components/ApiKeyProvider';
import { TarotCard as TarotCardType, getCardById } from '@/lib/cards-data';
import { spreadTypes } from '@/lib/spreads';
import { interpretCards, CardReading, createUserPrompt } from '@/lib/gemini';
import CardDeck from '@/components/CardDeck';
import CelticCrossBoard from '@/components/CelticCrossBoard';
import AIInterpretation from '@/components/AIInterpretation';
import CardInspector from '@/components/CardInspector';
import ReadingStepper from '@/components/reading/ReadingStepper';
import { Button, buttonClasses } from '@/components/ui/Button';
import {
  hyperShuffle,
  createNewDeck,
  prepareFaceDownCards,
  userPicksFromFaceDown,
  DeckState,
  FaceDownPosition,
  clearDeck,
} from '@/lib/tarot-deck';
import { useEntropyCollector } from '@/hooks/useEntropyCollector';

type FlowStep = 'INPUT' | 'SHUFFLING' | 'PICKING' | 'RESULT' | 'INTERPRETING' | 'COMPLETE';

export default function CelticCrossReading() {
  const { apiKey, firebaseAiAvailable, shuffleTheme, pickingTheme, reduceMotion, setBackgroundTheme } = useApiKey();
  const spreadType = spreadTypes['celtic-cross'];

  useEffect(() => {
    setBackgroundTheme('enchanted-forest');
  }, [setBackgroundTheme]);

  const [weatherEffect, setWeatherEffect] = useState<'wind' | 'sun' | 'fog' | null>(null);
  const [step, setStep] = useState<FlowStep>('INPUT');
  const [userQuestion, setUserQuestion] = useState('');
  const [deckState, setDeckState] = useState<DeckState | null>(null);
  const [faceDownCards, setFaceDownCards] = useState<FaceDownPosition[]>([]);
  const [drawnCards, setDrawnCards] = useState<{
    card: TarotCardType;
    isReversed: boolean;
    isFlipped: boolean;
  }[]>([]);
  const { startCollecting, stopCollecting, onMouseMove, onTouchMove } = useEntropyCollector();
  const [selectedInspectCard, setSelectedInspectCard] = useState<TarotCardType | null>(null);
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [userPrompt, setUserPrompt] = useState('');
  const [missingKey, setMissingKey] = useState(false);
  const [flowError, setFlowError] = useState('');

  useEffect(() => {
    clearDeck();
  }, []);

  const getCatProps = (): { state: YellowCatState; speech: string } => {
    switch (step) {
      case 'INPUT':
        return {
          state: 'idle',
          speech: 'Celtic Cross mười lá cho một cái nhìn thật rộng và sâu. Nhập câu hỏi rồi mình cùng xáo bài nhé.',
        };
      case 'SHUFFLING':
        return {
          state: 'shuffle',
          speech:
            drawnCards.length === 0
              ? 'Mình đang thu nhận chuyển động tay của bạn để xáo bài…'
              : 'Mình xáo tiếp cho lá kế tiếp nhé…',
        };
      case 'PICKING': {
        const drawnCount = drawnCards.length;
        if (drawnCount === 0) return { state: 'idle', speech: 'Đầu tiên, hãy rút lá bài cho TÌNH HUỐNG HIỆN TẠI.' };
        if (drawnCount === 1) return { state: 'idle', speech: 'Tiếp theo là THÁCH THỨC đang đè lên tình huống này.' };
        if (drawnCount === 9) return { state: 'idle', speech: 'Lá cuối cùng — KẾT QUẢ CUỐI CÙNG.' };
        return {
          state: 'idle',
          speech: `Tiếp tục rút lá số ${drawnCount + 1}: ${spreadType.positions[drawnCount].nameVi}.`,
        };
      }
      case 'RESULT': {
        const isAnyUnflipped = drawnCards.some((c) => !c.isFlipped);
        if (isAnyUnflipped) {
          return { state: 'happy', speech: 'Mười lá đã úp trên bàn. Lật mở chúng để xem nhé.' };
        }
        return { state: 'happy', speech: 'Mười lá đã lật mở. Bạn sẵn sàng nghe Mèo Vàng luận giải chưa?' };
      }
      case 'INTERPRETING':
        return { state: 'reading', speech: 'Mình đang đọc toàn bộ sơ đồ Celtic Cross…' };
      case 'COMPLETE':
        return { state: 'happy', speech: 'Bản đồ đã được dệt xong. Cùng ngẫm lại từng góc độ nhé.' };
      default:
        return { state: 'idle', speech: 'Mèo Vàng luôn đồng hành cùng bạn.' };
    }
  };

  const latestFlippedCard = useMemo(() => {
    const flipped = drawnCards.filter((c) => c.isFlipped);
    if (flipped.length === 0) return undefined;
    const latest = flipped[flipped.length - 1];
    return {
      slug: latest.card.slug,
      arcana: latest.card.arcana,
      suit: latest.card.suit,
      isReversed: latest.isReversed,
      positionIndex: drawnCards.indexOf(latest),
    };
  }, [drawnCards]);

  const catProps = getCatProps();

  const handleStartShuffle = () => {
    setFlowError('');
    setMissingKey(false);
    setStep('SHUFFLING');
    setDrawnCards([]);
    setAiInterpretation('');
    setAiError('');
    startCollecting();

    if (shuffleTheme === 'wheel-of-fate') {
      const weathers = ['wind', 'sun', 'fog'] as const;
      setWeatherEffect(weathers[Math.floor(Math.random() * weathers.length)]);
    } else {
      setWeatherEffect(null);
    }

    const finishShuffle = async () => {
      try {
        const { events, timings } = stopCollecting();
        const shuffledOrder = await hyperShuffle(events, timings);
        const newDeck = createNewDeck(shuffledOrder);
        const initialFaceDown = prepareFaceDownCards(newDeck, 78);
        setDeckState(newDeck);
        setFaceDownCards(initialFaceDown);
        setStep('PICKING');
      } catch (err) {
        console.error(err);
        setStep('INPUT');
        setFlowError('Không thể thu thập năng lượng xáo bài. Hãy thử lại nhé.');
      }
    };

    if (shuffleTheme !== 'soot-sprite') {
      setTimeout(finishShuffle, reduceMotion ? 100 : 1800);
    } else {
      (window as any).finishCelticShuffle = finishShuffle;
    }
  };

  const handleSelectCard = (index: number) => {
    if (step !== 'PICKING' || !deckState || faceDownCards.length === 0) return;
    const currentDrawnCount = drawnCards.length;
    if (currentDrawnCount >= 10) return;

    try {
      const drawn = userPicksFromFaceDown(deckState, faceDownCards, index);
      const cardDetail = getCardById(drawn.cardId);
      if (!cardDetail) throw new Error(`Card not found for ID: ${drawn.cardId}`);

      const newDrawn = [
        ...drawnCards,
        { card: cardDetail, isReversed: drawn.isReversed, isFlipped: false },
      ];
      setDrawnCards(newDrawn);

      if (newDrawn.length === 10) {
        setStep('RESULT');
      } else {
        const nextFaceDown = prepareFaceDownCards(deckState, 78 - newDrawn.length);
        setFaceDownCards(nextFaceDown);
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
          (window as any).finishCelticShuffle = finishShuffle;
        }
      }
    } catch (err) {
      console.error(err);
      setFlowError('Không thể chọn lá bài này. Hãy thử lại hoặc xáo lại bài nhé.');
    }
  };

  const handleRevealAll = () => {
    if (drawnCards.length < 10) return;
    setDrawnCards((prev) => prev.map((c) => ({ ...c, isFlipped: false })));
    drawnCards.forEach((_, idx) => {
      setTimeout(() => {
        setDrawnCards((prev) => prev.map((c, i) => (i === idx ? { ...c, isFlipped: true } : c)));
      }, (idx + 1) * 350);
    });
  };

  const handleAutoDraw = () => {
    if (step !== 'PICKING' || !deckState || faceDownCards.length === 0) return;
    try {
      const results: typeof drawnCards = [];
      const tempDeck = { ...deckState };
      for (let i = 0; i < 10; i++) {
        const batch = prepareFaceDownCards(tempDeck, 78 - results.length);
        const drawn = userPicksFromFaceDown(tempDeck, batch, 0);
        const cardDetail = getCardById(drawn.cardId);
        if (cardDetail) {
          results.push({ card: cardDetail, isReversed: drawn.isReversed, isFlipped: false });
        }
      }
      setDrawnCards(results);
      setDeckState(tempDeck);
      setStep('RESULT');
      results.forEach((_, idx) => {
        setTimeout(() => {
          setDrawnCards((prev) => prev.map((c, i) => (i === idx ? { ...c, isFlipped: true } : c)));
        }, (idx + 1) * 350);
      });
    } catch (err) {
      console.error(err);
      setFlowError('Tự động rút bài chưa thành công. Hãy thử lại nhé.');
    }
  };

  const handleReset = () => {
    clearDeck();
    setDeckState(null);
    setDrawnCards([]);
    setFaceDownCards([]);
    setStep('INPUT');
    setAiInterpretation('');
    setAiError('');
    setUserPrompt('');
    setMissingKey(false);
    setFlowError('');
  };

  const handleGetInterpretation = async () => {
    if (drawnCards.length < 10) return;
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
      setAiError(err.message || 'Kết nối tới Gemini bị gián đoạn. Thử lại nhé!');
      setStep('RESULT');
    } finally {
      setAiLoading(false);
    }
  };

  const currentStep: 1 | 2 | 3 =
    step === 'INPUT' ? 1 : step === 'SHUFFLING' || step === 'PICKING' ? 2 : 3;
  const drawnCount = drawnCards.filter((c) => c.isFlipped).length;

  return (
    <div
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove as any}
      className="flex w-full flex-1 flex-col items-center px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex w-full max-w-[1200px] flex-col gap-6">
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
              Celtic Cross
            </h1>
            <p className="mt-1 max-w-2xl text-[15px] text-ink-secondary">
              Mười lá bài kinh điển: từ tình huống hiện tại, những rào cản, nền tảng tiềm thức cho tới kết quả lâu dài.
            </p>
          </div>
          <ReadingStepper current={currentStep} />
        </div>

        {flowError && (
          <div role="alert" className="rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
            {flowError}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Cat sidebar */}
          <aside className="order-2 flex flex-col items-center gap-3 rounded-3xl border border-line bg-surface/70 p-4 lg:order-1 lg:sticky lg:top-24">
            {step === 'PICKING' && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold animate-[fadeIn_0.3s_ease-out]">
                Đã rút {drawnCards.length} / 10 lá
              </div>
            )}
            <YellowCat
              state={catProps.state}
              size="md"
              speechBubble={catProps.speech}
              drawnCardsCount={drawnCount}
              currentCard={latestFlippedCard}
              spreadContext="celtic-cross"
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
                      Câu hỏi cho sơ đồ mười lá
                    </h2>
                    <p className="mt-1 text-sm text-ink-secondary">
                      Một câu hỏi rõ ràng sẽ giúp mười vị trí cùng soi chiếu một vấn đề.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="celtic-question" className="text-sm font-medium text-ink">
                      Chủ đề hoặc câu hỏi của bạn (không bắt buộc)
                    </label>
                    <textarea
                      id="celtic-question"
                      value={userQuestion}
                      onChange={(e) => setUserQuestion(e.target.value)}
                      placeholder="Ví dụ: Tôi nên hiểu thế nào về mối quan hệ công việc hiện tại của mình?"
                      className="h-28 w-full resize-none rounded-2xl border border-line bg-bg p-4 font-lora text-[15px] leading-relaxed text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    />
                  </div>
                  <Button size="lg" onClick={handleStartShuffle} className="w-full">
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Khởi tạo năng lượng &amp; xáo bài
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
                  data-workspace="candle"
                  className="relative flex min-h-[420px] flex-col items-center overflow-hidden rounded-3xl border border-line bg-surface p-4 text-ink shadow-[var(--shadow-warm)] sm:p-6"
                >
                  {step === 'PICKING' && (
                    <p className="mb-2 text-center text-sm font-medium text-ink-secondary">
                      {spreadType.positions[drawnCards.length]?.nameVi
                        ? `Lá ${drawnCards.length + 1}/10 — ${spreadType.positions[drawnCards.length].nameVi}`
                        : 'Chọn lá bài theo trực giác của bạn'}
                    </p>
                  )}
                  <CardDeck
                    cardsCount={faceDownCards.length}
                    onSelectCard={handleSelectCard}
                    isShuffling={step === 'SHUFFLING'}
                    isDeckSpread={step === 'PICKING'}
                    shuffleTheme={shuffleTheme}
                    pickingTheme={pickingTheme}
                    weatherEffect={weatherEffect}
                    reduceMotion={reduceMotion}
                    onStopShuffle={() => {
                      if ((window as any).finishCelticShuffle) (window as any).finishCelticShuffle();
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
                  {/* Dark table board */}
                  <div
                    data-workspace="candle"
                    className="relative flex flex-col items-center gap-3 overflow-hidden rounded-3xl border border-line bg-surface p-4 text-ink shadow-[var(--shadow-warm)] md:p-6"
                  >
                    <div className="flex w-full items-center justify-between gap-3 border-b border-line pb-3">
                      <span className="eyebrow">Sơ đồ Celtic Cross</span>
                      <Button variant="secondary" size="sm" onClick={handleRevealAll}>
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        Lật mở sơ đồ
                      </Button>
                    </div>

                    <div className="w-full overflow-x-auto">
                      <CelticCrossBoard
                        cards={drawnCards}
                        interactive={false}
                        onInspectCard={(card) => setSelectedInspectCard(card)}
                      />
                    </div>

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
                              để Mèo Vàng luận giải trải bài này.
                            </span>
                          </div>
                        )}
                        {drawnCards.some((c) => !c.isFlipped) && (
                          <p className="text-center text-sm text-ink-secondary">
                            Hãy lật mở đủ 10 lá trước khi xin luận giải nhé.
                          </p>
                        )}
                        <Button
                          size="lg"
                          onClick={handleGetInterpretation}
                          disabled={aiLoading || drawnCards.some((c) => !c.isFlipped)}
                          className="w-full"
                        >
                          <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          Luận giải Celtic Cross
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
                        spreadInfo={`Trải bài Celtic Cross 10 lá: (1. Hiện tại: ${drawnCards[0].card.nameVi} | 2. Thách thức: ${drawnCards[1].card.nameVi} | 3. Ý thức: ${drawnCards[2].card.nameVi} | 4. Tiềm thức: ${drawnCards[3].card.nameVi} | 5. Quá khứ: ${drawnCards[4].card.nameVi} | 6. Tương lai gần: ${drawnCards[5].card.nameVi} | 7. Bản thân: ${drawnCards[6].card.nameVi} | 8. Môi trường: ${drawnCards[7].card.nameVi} | 9. Hy vọng/Sợ: ${drawnCards[8].card.nameVi} | 10. Kết quả: ${drawnCards[9].card.nameVi}) ${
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
