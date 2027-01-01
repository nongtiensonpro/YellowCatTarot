'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, KeyRound, RotateCcw, Sparkles } from 'lucide-react';
import { getRandomCards, TarotCard as TarotCardType } from '@/lib/cards-data';
import { spreadTypes } from '@/lib/spreads';
import { interpretCards, createUserPrompt } from '@/lib/gemini';
import { useApiKey } from '@/components/ApiKeyProvider';
import TarotCard from '@/components/TarotCard';
import CardDeck from '@/components/CardDeck';
import YellowCat, { YellowCatState } from '@/components/YellowCat';
import AIInterpretation from '@/components/AIInterpretation';
import CardInspector from '@/components/CardInspector';
import ReadingStepper from '@/components/reading/ReadingStepper';
import { Button, buttonClasses } from '@/components/ui/Button';

type FlowStep = 'INPUT' | 'SHUFFLING' | 'PICKING' | 'RESULT' | 'INTERPRETING' | 'COMPLETE';

export default function SingleCardReading() {
  const { apiKey, firebaseAiAvailable, shuffleTheme, pickingTheme, reduceMotion, setBackgroundTheme } = useApiKey();
  const spreadType = spreadTypes.single;

  useEffect(() => {
    setBackgroundTheme('enchanted-forest');
  }, [setBackgroundTheme]);

  const [weatherEffect, setWeatherEffect] = useState<'wind' | 'sun' | 'fog' | null>(null);
  const [step, setStep] = useState<FlowStep>('INPUT');
  const [userQuestion, setUserQuestion] = useState('');
  const [deckCount] = useState(78);
  const [shuffledCards, setShuffledCards] = useState<{ card: TarotCardType; isReversed: boolean }[]>([]);
  const [revealedCard, setRevealedCard] = useState<{ card: TarotCardType; isReversed: boolean } | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [userPrompt, setUserPrompt] = useState('');
  const [missingKey, setMissingKey] = useState(false);

  const getCatProps = (): { state: YellowCatState; speech: string } => {
    switch (step) {
      case 'INPUT':
        return {
          state: 'idle',
          speech: 'Hãy nghĩ về điều bạn muốn hỏi. Khi sẵn sàng, mình sẽ xáo bài cùng bạn.',
        };
      case 'SHUFFLING':
        return {
          state: 'shuffle',
          speech: 'Mèo Vàng đang xáo bài, đảo đều những năng lượng quanh câu hỏi của bạn…',
        };
      case 'PICKING':
        return {
          state: 'idle',
          speech: 'Hít một hơi thật sâu và chọn lá bài mà trực giác gọi bạn nhất nhé.',
        };
      case 'RESULT':
        return {
          state: 'happy',
          speech: revealedCard
            ? `Bạn đã rút được ${revealedCard.card.nameVi} (${revealedCard.card.nameEn}), thế ${revealedCard.isReversed ? 'ngược' : 'xuôi'}. Cùng xem lá bài nói gì nhé.`
            : 'Bạn đã chọn được lá bài cho mình.',
        };
      case 'INTERPRETING':
        return {
          state: 'reading',
          speech: 'Mình đang đọc lại câu hỏi và lắng nghe những lá bài một chút…',
        };
      case 'COMPLETE':
        return {
          state: 'happy',
          speech: 'Mong thông điệp này mang lại cho bạn một chút bình yên. Khi cần, mình luôn ở đây.',
        };
      default:
        return { state: 'idle', speech: 'Mèo Vàng luôn đồng hành cùng bạn.' };
    }
  };

  const catProps = getCatProps();

  const handleStartShuffle = () => {
    setMissingKey(false);
    setStep('SHUFFLING');
    setRevealedCard(null);
    setIsFlipped(false);
    setAiInterpretation('');
    setAiError('');
    const randomResults = getRandomCards(1);
    setShuffledCards(randomResults);

    if (shuffleTheme === 'wheel-of-fate') {
      const weathers = ['wind', 'sun', 'fog'] as const;
      const rw = weathers[Math.floor(Math.random() * weathers.length)];
      setWeatherEffect(rw);
    } else {
      setWeatherEffect(null);
    }

    const finishShuffle = () => setStep('PICKING');
    if (shuffleTheme !== 'soot-sprite') {
      setTimeout(finishShuffle, reduceMotion ? 100 : 1800);
    } else {
      (window as any).finishSingleShuffle = finishShuffle;
    }
  };

  const handleSelectCard = (index: number) => {
    if (step !== 'PICKING' || shuffledCards.length === 0) return;
    setRevealedCard(shuffledCards[0]);
    setStep('RESULT');
    setTimeout(() => setIsFlipped(true), 150);
  };

  const handleGetInterpretation = async () => {
    if (!revealedCard) return;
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
      const cardsReading = [
        {
          slug: revealedCard.card.slug,
          nameVi: revealedCard.card.nameVi,
          nameEn: revealedCard.card.nameEn,
          isReversed: revealedCard.isReversed,
          position: 'Lá Bài Duy Nhất',
          arcana: revealedCard.card.arcana,
          suit: revealedCard.card.suit,
          number: revealedCard.card.number,
          keywordsVi: revealedCard.card.keywordsVi,
          meaningUpright: revealedCard.card.meaningUpright,
          meaningReversed: revealedCard.card.meaningReversed,
        },
      ];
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
    setRevealedCard(null);
    setIsFlipped(false);
    setAiInterpretation('');
    setAiError('');
    setUserPrompt('');
    setMissingKey(false);
  };

  const currentStep: 1 | 2 | 3 =
    step === 'INPUT' ? 1 : step === 'SHUFFLING' || step === 'PICKING' ? 2 : 3;

  const meaningText = revealedCard
    ? revealedCard.isReversed
      ? revealedCard.card.meaningReversed
      : revealedCard.card.meaningUpright
    : '';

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
              Rút một lá bài
            </h1>
            <p className="mt-1 text-[15px] text-ink-secondary">
              Một thông điệp gọn gàng cho câu hỏi nhanh hoặc năng lượng của hôm nay.
            </p>
          </div>
          <ReadingStepper current={currentStep} />
        </div>

        {/* Core */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Cat sidebar */}
          <aside className="order-2 flex flex-col items-center rounded-3xl border border-line bg-surface/70 p-4 lg:order-1 lg:sticky lg:top-24">
            <YellowCat
              state={catProps.state}
              size="md"
              speechBubble={catProps.speech}
              drawnCardsCount={revealedCard ? 1 : 0}
              currentCard={
                revealedCard
                  ? {
                      slug: revealedCard.card.slug,
                      arcana: revealedCard.card.arcana,
                      suit: revealedCard.card.suit,
                      isReversed: revealedCard.isReversed,
                    }
                  : undefined
              }
              spreadContext="single"
            />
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
                      Bạn muốn hỏi vũ trụ điều gì?
                    </h2>
                    <p className="mt-1 text-sm text-ink-secondary">
                      Không bắt buộc — nhưng một câu hỏi rõ ràng sẽ giúp lời luận giải sát với bạn hơn.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="single-question" className="text-sm font-medium text-ink">
                      Câu hỏi của bạn
                    </label>
                    <textarea
                      id="single-question"
                      value={userQuestion}
                      onChange={(e) => setUserQuestion(e.target.value)}
                      placeholder="Ví dụ: Công việc sắp tới của tôi có suôn sẻ không? Hoặc năng lượng hôm nay của tôi là gì?"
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
                      Chọn một lá bài theo trực giác của bạn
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
                      if ((window as any).finishSingleShuffle) (window as any).finishSingleShuffle();
                    }}
                  />
                </motion.div>
              )}

              {(step === 'RESULT' || step === 'INTERPRETING' || step === 'COMPLETE') && revealedCard && (
                <motion.div
                  key="step-result"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col gap-5"
                >
                  {/* Card + meaning */}
                  <div className="flex flex-col items-center gap-6 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] sm:flex-row sm:items-start sm:p-8">
                    <div className="flex shrink-0 flex-col items-center gap-3">
                      <TarotCard
                        card={revealedCard.card}
                        isFlipped={isFlipped}
                        isReversed={revealedCard.isReversed}
                        size="lg"
                        interactive={false}
                      />
                      <Button variant="secondary" size="sm" onClick={() => setIsInspectorOpen(true)} className="w-full">
                        Ngắm lá bài cỡ lớn
                      </Button>
                    </div>

                    <div className="flex flex-1 flex-col gap-4 text-center sm:text-left">
                      <div className="border-b border-line pb-3">
                        <span className="eyebrow">Lá bài của bạn</span>
                        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink">
                          {revealedCard.card.nameVi}
                        </h2>
                        <p className="mt-0.5 text-sm text-ink-secondary">
                          {revealedCard.card.nameEn}
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className={revealedCard.isReversed ? 'font-semibold text-terracotta' : 'font-semibold text-forest'}>
                            {revealedCard.isReversed ? 'Chiều ngược' : 'Chiều xuôi'}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                        {revealedCard.card.keywordsVi.map((keyword, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border border-line bg-bg px-3 py-1 text-xs font-medium text-ink-secondary"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>

                      <p className="border-l-2 border-gold/50 pl-4 font-lora text-[16px] italic leading-relaxed text-ink">
                        {meaningText}
                      </p>

                      {step === 'RESULT' && (
                        <>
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
                                (góc trên bên phải) để Mèo Vàng luận giải. Bạn vẫn có thể xem ý nghĩa lá bài ở trên.
                              </span>
                            </div>
                          )}
                          <Button size="lg" onClick={handleGetInterpretation} className="w-full sm:w-auto">
                            <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            Nhận luận giải từ Mèo Vàng
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* AI interpretation */}
                  {(step === 'INTERPRETING' || step === 'COMPLETE') && (
                    <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] sm:p-8">
                      <AIInterpretation
                        interpretation={aiInterpretation}
                        loading={aiLoading}
                        error={aiError}
                        onRetry={handleGetInterpretation}
                        spreadInfo={`Lá bài duy nhất: ${revealedCard.card.nameVi} (${
                          revealedCard.isReversed ? 'Ngược' : 'Xuôi'
                        }) ${userQuestion ? `| Câu hỏi: "${userQuestion}"` : ''}`}
                        userPrompt={userPrompt}
                      />
                    </div>
                  )}

                  {/* Actions */}
                  {(step === 'COMPLETE' || step === 'RESULT') && (
                    <div className="flex flex-wrap justify-center gap-3 sm:justify-end">
                      <Button variant="secondary" size="md" onClick={handleReset}>
                        <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        Rút lá khác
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

      {revealedCard && (
        <CardInspector
          card={revealedCard.card}
          isOpen={isInspectorOpen}
          onClose={() => setIsInspectorOpen(false)}
          singleCardOnly
        />
      )}
    </div>
  );
}
