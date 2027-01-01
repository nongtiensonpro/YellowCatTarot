'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, RotateCcw, Send, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useApiKey } from '@/components/ApiKeyProvider';
import { useEntropyCollector } from '@/hooks/useEntropyCollector';
import { TarotCard as TarotCardType, tarotCards, getCardById } from '@/lib/cards-data';
import { continueTarotChat, ChatMessage, InteractiveCard } from '@/lib/gemini-interactive';
import {
  createNewDeck,
  prepareFaceDownCards,
  userPicksFromFaceDown,
  hyperShuffle,
  DeckState,
  FaceDownPosition,
} from '@/lib/tarot-deck';
import CardDeck from '@/components/CardDeck';
import InteractiveTarotBoard from '@/components/InteractiveTarotBoard';
import type { YellowCatState } from '@/components/YellowCat';
import CardInspector from '@/components/CardInspector';
import Markdown from '@/components/Markdown';
import { Button } from '@/components/ui/Button';

type FlowStep =
  | 'INPUT'
  | 'INITIAL_SHUFFLE'
  | 'INITIAL_PICK'
  | 'CHAT_ACTIVE'
  | 'CHAT_SHUFFLING'
  | 'CHAT_PICKING';

export default function InteractiveReadingPage() {
  const { apiKey, firebaseAiAvailable, shuffleTheme, pickingTheme, reduceMotion, setBackgroundTheme } = useApiKey();

  useEffect(() => {
    setBackgroundTheme('enchanted-forest');
  }, [setBackgroundTheme]);

  const { startCollecting, stopCollecting, onMouseMove, onTouchMove } = useEntropyCollector();
  const [weatherEffect, setWeatherEffect] = useState<'wind' | 'sun' | 'fog' | null>(null);

  // Step state
  const [step, setStep] = useState<FlowStep>('INPUT');
  const [initialMode, setInitialMode] = useState<'single' | 'three-card'>('single');
  const [userQuestion, setUserQuestion] = useState('');

  // Tarot Deck States
  const [deckState, setDeckState] = useState<DeckState | null>(null);
  const [faceDownPositions, setFaceDownPositions] = useState<FaceDownPosition[]>([]);
  const [drawnCards, setDrawnCards] = useState<InteractiveCard[]>([]);
  const [currentPickCount, setCurrentPickCount] = useState(0);

  // Chat & AI States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typedReply, setTypedReply] = useState('');

  // Support Card Mid-chat State
  const [selectedParentSlug, setSelectedParentSlug] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<
    'clarifier' | 'branch-a' | 'branch-b' | 'directional' | 'advice'
  >('clarifier');
  const [customPositionName, setCustomPositionName] = useState('');

  // Detailed card inspector states
  const [inspectorCard, setInspectorCard] = useState<TarotCardType | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, typedReply, isTyping]);

  // Sync selected parent card slug when drawnCards changes
  useEffect(() => {
    if (drawnCards.length > 0) {
      const parentStillExists = drawnCards.some((c) => c.card.slug === selectedParentSlug);
      if (!selectedParentSlug || !parentStillExists) {
        setSelectedParentSlug(drawnCards[drawnCards.length - 1].card.slug);
      }
    } else {
      setSelectedParentSlug('');
    }
  }, [drawnCards, selectedParentSlug]);

  // Handle Mèo Vàng voice & state bubbles
  const getCatProps = (): { state: YellowCatState; speech: string } => {
    const totalCards = drawnCards.length;

    // Sweet/thảo mai overload limit (20 cards)
    if (totalCards >= 20) {
      return {
        state: 'sleeping',
        speech:
          'Ngáp... Ôi chu choa, miêu miêu nhỏ bé này đã xáo bài và giải nghĩa mỏi cả mắt rồi ạ... Bàn gỗ Tarot của chúng ta đã chất tới 20 lá bài rồi, năng lượng bắt đầu đè lên nhau lộn xộn hết cả lên, và Mèo Vàng buồn ngủ dí cả hai mắt lại rồi đây này. Mèo Vàng không thể ghi nhớ nổi gì thêm nữa đâu ạ... Hay quý nhân thương em thì chúng ta tạm nghỉ ngơi, cùng ngẫm nghĩ lại những thông điệp trộm vía siêu đẹp siêu sâu sắc nãy giờ nha! Zzz... ',
      };
    }

    switch (step) {
      case 'INPUT':
        return {
          state: 'idle',
          speech:
            'Chào quý nhân của lòng em! Hôm nay quý nhân có điều gì băn khoăn muốn mở lòng đối thoại cùng Mèo Vàng không ạ? Hãy chọn hình thức khởi đầu và gửi câu hỏi nhé! ',
        };
      case 'INITIAL_SHUFFLE':
        return {
          state: 'shuffle',
          speech:
            'Miêu miêu đang xáo bài cẩn thận, dồn hết linh khí hoàng hôn gác mái để trộn năng lượng cho quý nhân đây... ',
        };
      case 'INITIAL_PICK':
        const remaining = (initialMode === 'single' ? 1 : 3) - currentPickCount;
        return {
          state: 'idle',
          speech: `Xong rồi trộm vía bài siêu mướt! Quý nhân hãy hít một hơi thật sâu và chọn ${remaining} lá bài cốt lõi để chúng ta làm nền móng nhé! `,
        };
      case 'CHAT_SHUFFLING':
        return {
          state: 'shuffle',
          speech: 'Mèo Vàng đang xào bài thật kỹ để quý nhân nhặt lá bài bổ trợ mới đây ạ... ',
        };
      case 'CHAT_PICKING':
        return {
          state: 'idle',
          speech:
            'Linh khí đang hội tụ! Xin mời quý nhân chạm nhẹ chọn lá bài bổ trợ tiếp theo trên bàn cờ Tarot đối thoại này nhé! ',
        };
      case 'CHAT_ACTIVE':
        if (aiLoading) {
          return {
            state: 'reading',
            speech:
              'Mèo Vàng đang nhìn sâu vào mắt nhân vật trên lá bài, lắng nghe tiếng thì thầm của vũ trụ để giải nghĩa cho quý nhân đây... ',
          };
        }
        return {
          state: 'happy',
          speech:
            'Mèo Vàng vẫn đang ngồi ngay ngắn trên tấm nhung ấm cúng. Quý nhân muốn hỏi sâu hơn về lá bài nào, hay muốn rút thêm bài bổ trợ/rẽ nhánh thì bảo miêu miêu nhé! ',
        };
      default:
        return { state: 'idle', speech: 'Mèo Vàng luôn sẵn sàng lắng nghe quý nhân!' };
    }
  };

  const catProps = getCatProps();
  const [setupError, setSetupError] = useState('');

  // START SHUFFLE
  const handleStartShuffle = async () => {
    if (!apiKey && !firebaseAiAvailable) {
      setSetupError(
        'Bạn cần thêm API key Gemini trong Cài đặt (góc trên bên phải) để bắt đầu cuộc đối thoại cùng Mèo Vàng.',
      );
      return;
    }
    setSetupError('');

    setStep('INITIAL_SHUFFLE');
    setDrawnCards([]);
    setCurrentPickCount(0);
    startCollecting();

    if (shuffleTheme === 'wheel-of-fate') {
      const weathers = ['wind', 'sun', 'fog'] as const;
      const rw = weathers[Math.floor(Math.random() * weathers.length)];
      setWeatherEffect(rw);
    } else {
      setWeatherEffect(null);
    }

    const finishShuffle = async () => {
      const entropy = stopCollecting();
      const shuffledOrder = await hyperShuffle(entropy.events, entropy.timings);
      const newDeck = createNewDeck(shuffledOrder);
      const faceDowns = prepareFaceDownCards(newDeck, 78);

      setDeckState(newDeck);
      setFaceDownPositions(faceDowns);
      setStep('INITIAL_PICK');
    };

    if (shuffleTheme !== 'soot-sprite') {
      setTimeout(finishShuffle, reduceMotion ? 100 : 1800);
    } else {
      (window as any).finishInteractiveInitialShuffle = finishShuffle;
    }
  };

  // INITIAL PICK CARDS (1 or 3)
  const handleSelectInitialCard = (displayIdx: number) => {
    if (step !== 'INITIAL_PICK' || !deckState) return;

    try {
      const drawn = userPicksFromFaceDown(deckState, faceDownPositions, displayIdx);
      const cardType = getCardById(drawn.cardId);

      if (!cardType) return;

      const newPickCount = currentPickCount + 1;
      setCurrentPickCount(newPickCount);

      const targetPicks = initialMode === 'single' ? 1 : 3;

      let positionName = 'Lá Bài Cốt Lõi';
      if (initialMode === 'three-card') {
        const positions = ['Quá Khứ', 'Hiện Tại', 'Tương Lai'];
        positionName = positions[newPickCount - 1];
      }

      const newInteractiveCard: InteractiveCard = {
        id: `card-${Date.now()}-${drawn.cardId}`,
        card: cardType,
        isReversed: drawn.isReversed,
        role: 'core',
        customPositionName: positionName,
      };

      const updatedDrawn = [...drawnCards, newInteractiveCard];
      setDrawnCards(updatedDrawn);

      if (newPickCount >= targetPicks) {
        // Complete initial picks -> Trigger initial AI interpretation
        handleInitialInterpretation(updatedDrawn);
      } else {
        // Prepare next round of face down cards
        const faceDowns = prepareFaceDownCards(deckState, 78 - updatedDrawn.length);
        setFaceDownPositions(faceDowns);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // INITIAL INTERPRETATION CALL
  const handleInitialInterpretation = async (currentCards: InteractiveCard[]) => {
    setStep('CHAT_ACTIVE');
    setAiLoading(true);
    setAiError('');

    // Prepopulate starting messages
    const questionText = userQuestion.trim()
      ? `Quý nhân đã gửi trực giác vào câu hỏi: "${userQuestion}"\n`
      : 'Quý nhân xin thông điệp chữa lành chung từ vũ trụ.\n';

    const cardDetails = currentCards
      .map(
        (c, idx) =>
          `${idx + 1}. Lá **${c.card.nameVi} (${c.card.nameEn})** (${c.isReversed ? 'Ngược ↩' : 'Xuôi '}) - Vai trò: **${c.customPositionName}**`,
      )
      .join('\n');

    const welcomeMsg: ChatMessage = {
      role: 'model',
      content: `*Mèo Vàng nhẹ nhàng nâng tách trà hoa cúc tỏa khói nghi ngút, chậm rãi chùi kính gọng tròn rồi hướng đôi mắt to lấp lánh về phía quý nhân...*\n\nChào quý nhân thương yêu! Mèo Vàng đã bày biện bộ bài Rider-Waite-Smith lên mặt bàn gỗ sồi cổ kính. \n\n${questionText}Sơ đồ bài cốt lõi đầu tiên trộm vía đã lên đầy đủ:\n${cardDetails}\n\nHãy đợi em một chút để em ngẫm nghĩ và luận giải sâu sắc tiến trình năng lượng này gửi tới quý nhân nhé! `,
    };

    setChatHistory([welcomeMsg]);

    try {
      // Build first prompt content
      let promptText = '';
      if (initialMode === 'single') {
        promptText = `Chào Mèo Vàng, đây là bắt đầu Chế độ Đối thoại Nâng cao. Quý nhân đã rút ra lá bài cốt lõi đầu tiên:\n- Lá bài: ${currentCards[0].card.nameVi} (${currentCards[0].isReversed ? 'Ngược' : 'Xuôi'}). Câu hỏi: "${userQuestion}"\nMèo Vàng hãy chia sẻ ấn tượng đầu tiên cực kỳ ngắn gọn (đúng giới hạn 120-180 từ), tuyệt đối tránh đoán mò và kết thúc bằng câu hỏi cụ thể để khơi gợi trò chuyện nhé!`;
      } else {
        promptText = `Chào Mèo Vàng, đây là bắt đầu Chế độ Đối thoại Nâng cao. Quý nhân đã trải 3 lá bài cốt lõi (Quá khứ, Hiện tại, Tương lai):\n${currentCards.map((c) => `- Vị trí ${c.customPositionName}: ${c.card.nameVi} (${c.isReversed ? 'Ngược' : 'Xuôi'})`).join('\n')}. Câu hỏi: "${userQuestion}"\nMèo Vàng hãy chia sẻ ấn tượng đầu tiên cực kỳ ngắn gọn (đúng giới hạn 200-300 từ), kết nối 3 lá và kết thúc bằng câu hỏi cụ thể để bắt đầu cuộc trò chuyện nhé!`;
      }

      const response = await continueTarotChat(apiKey, [], promptText, undefined, currentCards);

      // Typewriter Effect
      animateTypewriter(response.reply);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Lỗi kết nối vũ trụ. Xin quý nhân vui lòng nhấp gửi lại tin nhắn nhé!');
      setAiLoading(false);
    }
  };

  // SEND CHAT MESSAGE IN DIALOGUE
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || aiLoading || isTyping) return;
    if (drawnCards.length >= 20) {
      setAiError('Bàn bài đã đủ 20 lá. Hãy tạm dừng rút thêm để Mèo Vàng không bị quá tải nhé.');
      return;
    }

    const userText = chatInput.trim();
    setChatInput('');

    const userMsg: ChatMessage = { role: 'user', content: userText };
    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);

    setAiLoading(true);
    setAiError('');

    try {
      const response = await continueTarotChat(apiKey, updatedHistory, userText, undefined, drawnCards);
      animateTypewriter(response.reply);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Lỗi kết nối vũ trụ. Vui lòng gửi lại câu hỏi nha quý nhân!');
      setAiLoading(false);
    }
  };

  // Hiển thị phản hồi ngay (không bắt người dùng chờ typewriter)
  const animateTypewriter = (text: string) => {
    setChatHistory((prev) => [...prev, { role: 'model', content: text }]);
    setAiLoading(false);
  };

  // TRIGGER SUPPORT CARD PICKING
  const handleTriggerSupportCard = (
    role: 'clarifier' | 'branch-a' | 'branch-b' | 'directional' | 'advice',
    customName?: string,
  ) => {
    if (!deckState) return;
    if (drawnCards.length >= 20) {
      setAiError('Bàn bài đã đủ 20 lá. Hãy tạm dừng rút thêm để Mèo Vàng không bị quá tải nhé.');
      return;
    }

    // Default to the last drawn card as parent if not set
    const lastCard = drawnCards[drawnCards.length - 1];
    setSelectedParentSlug(lastCard?.card.slug || '');
    setSelectedRole(role);
    setCustomPositionName(customName || '');

    setStep('CHAT_SHUFFLING');
    startCollecting();

    if (shuffleTheme === 'wheel-of-fate') {
      const weathers = ['wind', 'sun', 'fog'] as const;
      const rw = weathers[Math.floor(Math.random() * weathers.length)];
      setWeatherEffect(rw);
    } else {
      setWeatherEffect(null);
    }

    const finishShuffle = () => {
      const entropy = stopCollecting();
      const faceDowns = prepareFaceDownCards(deckState, 78 - drawnCards.length);
      setFaceDownPositions(faceDowns);
      setStep('CHAT_PICKING');
    };

    if (shuffleTheme !== 'soot-sprite') {
      setTimeout(finishShuffle, reduceMotion ? 100 : 1500);
    } else {
      (window as any).finishInteractiveSupportShuffle = finishShuffle;
    }
  };

  // PICK MID-CHAT SUPPORT CARD
  const handleSelectSupportCard = async (displayIdx: number) => {
    if (step !== 'CHAT_PICKING' || !deckState) return;

    try {
      const drawn = userPicksFromFaceDown(deckState, faceDownPositions, displayIdx);
      const cardType = getCardById(drawn.cardId);

      if (!cardType) return;

      const parentCard = drawnCards.find((c) => c.card.slug === selectedParentSlug);

      const newInteractiveCard: InteractiveCard = {
        id: `card-${Date.now()}-${drawn.cardId}`,
        card: cardType,
        isReversed: drawn.isReversed,
        role: selectedRole,
        parentSlug: selectedParentSlug || undefined,
        parentNameVi: parentCard?.card.nameVi || undefined,
        customPositionName: customPositionName || undefined,
      };

      const updatedDrawn = [...drawnCards, newInteractiveCard];
      setDrawnCards(updatedDrawn);
      setStep('CHAT_ACTIVE');
      setAiLoading(true);

      // Construct a system message explaining the new drawn card
      const parentNameText = parentCard ? `lá bài gốc "${parentCard.card.nameVi}"` : 'sơ đồ bài';
      const roleText =
        customPositionName ||
        (selectedRole === 'clarifier'
          ? 'Lá bài làm rõ (Clarifier)'
          : selectedRole === 'branch-a'
            ? 'Nhánh lựa chọn A'
            : selectedRole === 'branch-b'
              ? 'Nhánh lựa chọn B'
              : selectedRole === 'directional'
                ? 'Lá bài theo hướng nhìn nhân vật'
                : 'Lời khuyên');

      const systemNotificationText = `[Hệ thống]: Quý nhân đã rút thêm lá bài **${cardType.nameVi} (${cardType.nameEn})** - Chiều **${drawn.isReversed ? 'Ngược ↩' : 'Xuôi '}** làm vai trò **${roleText}** cho ${parentNameText}.`;

      // Display in chat visual
      const systemVisualMsg: ChatMessage = {
        role: 'model',
        content: `*Mèo Vàng tròn xoe mắt, rút thêm một quân bài bổ trợ từ bộ bài phẳng đặt nhẹ nhàng cạnh bên...*\n\n${systemNotificationText}\n\nHãy chờ miêu miêu liên kết lá bài bổ trợ mới này vào câu chuyện và giải thích tường tận cho quý nhân nhé! `,
      };

      const updatedHistory = [...chatHistory, systemVisualMsg];
      setChatHistory(updatedHistory);

      // Call Gemini for interactive updates
      const aiQuery = `Hệ thống cập nhật: Tôi vừa rút thêm lá bài bổ trợ ${cardType.nameVi} (${drawn.isReversed ? 'Ngược' : 'Xuôi'}) làm vai trò ${roleText} cho lá "${parentCard?.card.nameVi || 'gốc'}". Mèo Vàng hãy chia sẻ ấn tượng nhanh về lá bổ trợ này, giải thích ngắn gọn (tối đa 150 từ) về mối liên kết chữa lành của nó với lá bài gốc, rồi hỏi tôi 1-2 câu hỏi tiếp theo để chúng ta tiếp tục cuộc trò chuyện nhé!`;

      const response = await continueTarotChat(apiKey, updatedHistory, aiQuery, undefined, updatedDrawn);
      animateTypewriter(response.reply);
    } catch (err: any) {
      console.error(err);
      setAiError(
        err.message || 'Lỗi kết nối vũ trụ khi phân tích lá bài bổ trợ. Quý nhân vui lòng thử lại nhé!',
      );
      setAiLoading(false);
      setStep('CHAT_ACTIVE');
    }
  };

  const handleReset = () => {
    setStep('INPUT');
    setUserQuestion('');
    setDrawnCards([]);
    setChatHistory([]);
    setChatInput('');
    setCurrentPickCount(0);
    setDeckState(null);
  };

  return (
    <div className="flex w-full flex-1 flex-col items-center px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex w-full max-w-[1200px] flex-col items-stretch gap-6">
        {/* Page Title */}
        <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/reading"
              className="inline-flex items-center gap-1.5 text-sm text-ink-secondary transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Các kiểu trải bài
            </Link>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Đối thoại cùng Mèo Vàng
            </h1>
            <p className="mt-1 text-[15px] text-ink-secondary">
              Vừa trò chuyện, vừa nhặt thêm bài bổ trợ để gỡ từng nút thắt — tối đa 20 lá.
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-gold/30 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold">
            <Sparkles className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            Beta
          </span>
        </div>

        {/* CORE INTERACTION AREA */}
        <div className="w-full flex flex-col gap-6 mt-2 relative z-10">
          {/* STEP 1: INITIAL CHOOSE AND QUESTION INPUT */}
          {step === 'INPUT' && (
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-warm)] flex flex-col gap-5 max-w-2xl mx-auto w-full animate-[fadeIn_0.3s_ease-out]">
              <div>
                <span className="eyebrow">Bước 1</span>
                <h2 className="mt-2 font-display text-2xl font-bold text-ink">Bắt đầu cuộc trò chuyện</h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Chọn số lá nền móng và câu hỏi bạn muốn cùng Mèo Vàng gỡ rối.
                </p>
              </div>

              {/* Mode Select */}
              <div className="flex flex-col gap-2 font-lora">
                <span className="font-sans text-sm font-medium text-ink">Sơ đồ bài nền móng</span>
                <div className="grid grid-cols-2 gap-3" role="group" aria-label="Chọn sơ đồ nền móng">
                  <button
                    type="button"
                    aria-pressed={initialMode === 'single'}
                    onClick={() => setInitialMode('single')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-4 py-4 text-center transition-all ${
                      initialMode === 'single'
                        ? 'border-gold bg-gold-soft text-ink'
                        : 'border-line bg-bg text-ink-secondary hover:border-gold/60'
                    }`}
                  >
                    <span className="font-sans text-sm font-semibold">Một lá cốt lõi</span>
                    <span className="text-xs text-ink-muted">Nhanh, tập trung</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={initialMode === 'three-card'}
                    onClick={() => setInitialMode('three-card')}
                    className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-4 py-4 text-center transition-all ${
                      initialMode === 'three-card'
                        ? 'border-gold bg-gold-soft text-ink'
                        : 'border-line bg-bg text-ink-secondary hover:border-gold/60'
                    }`}
                  >
                    <span className="font-sans text-sm font-semibold">Ba lá khởi đầu</span>
                    <span className="text-xs text-ink-muted">Quá khứ · Hiện tại · Tương lai</span>
                  </button>
                </div>
              </div>

              {/* Question Textarea */}
              <div className="flex flex-col gap-2">
                <label htmlFor="interactive-question" className="text-sm font-medium text-ink">
                  Câu hỏi của bạn (không bắt buộc)
                </label>
                <textarea
                  id="interactive-question"
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  placeholder="Ví dụ: Tôi nên tiếp tục công việc hiện tại hay rẽ hướng kinh doanh riêng?"
                  className="h-28 w-full resize-none rounded-2xl border border-line bg-bg p-4 font-lora text-[15px] leading-relaxed text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                />
              </div>

              {setupError && (
                <div
                  role="alert"
                  className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
                >
                  {setupError}
                </div>
              )}

              <Button size="lg" onClick={handleStartShuffle} className="w-full">
                <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Bắt đầu xáo bài
              </Button>
            </div>
          )}

          {/* STEP 2 & 3: SHUFFLING OR INITIAL PICKING TABLE */}
          {(step === 'INITIAL_SHUFFLE' || step === 'INITIAL_PICK') && (
            <div
              data-workspace="candle"
              className="relative flex min-h-[380px] w-full max-w-4xl flex-col items-center overflow-visible rounded-3xl border border-line bg-surface p-4 text-ink shadow-[var(--shadow-warm)] animate-[fadeIn_0.3s_ease-out] md:min-h-[440px]"
            >
              {/* Mystic circle bg */}
              <div className="absolute w-[300px] h-[300px] rounded-full border border-gold-primary/5 -z-10 animate-[spin_60s_linear_infinite] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

              {step === 'INITIAL_PICK' && (
                <span className="text-xs md:text-xs font-sans text-gold-light/75 uppercase tracking-widest font-semibold text-center mt-2 animate-pulse">
                  Quý nhân hãy rút lần lượt {(initialMode === 'single' ? 1 : 3) - currentPickCount} lá bài cốt
                  lõi
                </span>
              )}

              <CardDeck
                cardsCount={78 - drawnCards.length}
                onSelectCard={handleSelectInitialCard}
                isShuffling={step === 'INITIAL_SHUFFLE'}
                isDeckSpread={step === 'INITIAL_PICK'}
                shuffleTheme={shuffleTheme}
                pickingTheme={pickingTheme}
                weatherEffect={weatherEffect}
                reduceMotion={reduceMotion}
                onStopShuffle={() => {
                  if ((window as any).finishInteractiveInitialShuffle) {
                    (window as any).finishInteractiveInitialShuffle();
                  }
                }}
              />
            </div>
          )}

          {/* MID-CHAT SHUFFLING & PICKING ACTION CARD */}
          {(step === 'CHAT_SHUFFLING' || step === 'CHAT_PICKING') && (
            <div
              data-workspace="candle"
              className="relative z-30 flex min-h-[380px] w-full max-w-4xl flex-col items-center overflow-visible rounded-3xl border border-line bg-surface p-4 text-ink shadow-[var(--shadow-warm)] animate-[fadeIn_0.3s_ease-out] md:min-h-[440px]"
            >
              <div className="absolute w-[200px] h-[200px] rounded-full border border-gold-primary/5 -z-10 animate-[spin_40s_linear_infinite] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

              <div className="text-center mt-2 flex flex-col gap-1 z-10">
                <span className="text-xs font-sans text-text-secondary uppercase tracking-widest leading-none font-bold">
                  Đang Nhặt Lá Bài Bổ Trợ:
                </span>
                <span className="text-xs font-cinzel text-gold-light font-bold uppercase tracking-wider animate-pulse">
                  {customPositionName ||
                    (selectedRole === 'clarifier'
                      ? 'Làm rõ lá bài'
                      : selectedRole === 'branch-a'
                        ? 'Nhánh lựa chọn A'
                        : selectedRole === 'branch-b'
                          ? 'Nhánh lựa chọn B'
                          : selectedRole === 'directional'
                            ? 'Theo hướng nhìn nhân vật'
                            : 'Lời khuyên từ Mèo')}
                </span>
              </div>

              <CardDeck
                cardsCount={78 - drawnCards.length}
                onSelectCard={handleSelectSupportCard}
                isShuffling={step === 'CHAT_SHUFFLING'}
                isDeckSpread={step === 'CHAT_PICKING'}
                shuffleTheme={shuffleTheme}
                pickingTheme={pickingTheme}
                weatherEffect={weatherEffect}
                reduceMotion={reduceMotion}
                onStopShuffle={() => {
                  if ((window as any).finishInteractiveSupportShuffle) {
                    (window as any).finishInteractiveSupportShuffle();
                  }
                }}
              />
            </div>
          )}

          {/* STEP 4: MAIN INTERACTIVE DIALOGUE SCREEN */}
          {(step === 'CHAT_ACTIVE' || step === 'CHAT_SHUFFLING' || step === 'CHAT_PICKING') &&
            drawnCards.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-[fadeIn_0.3s_ease-out] w-full max-w-full">
                {/* LEFT: Dynamic Tarot Board Canvas (7/12 cols, 8/12 on xl screens) */}
                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-3 min-h-[500px]">
                  <h3 className="font-cinzel text-xs font-bold text-gold-light uppercase tracking-wider pl-1.5 flex items-center gap-1.5">
                    Bàn bài đối thoại ({drawnCards.length}/20 lá)
                  </h3>
                  <InteractiveTarotBoard
                    cards={drawnCards}
                    selectedParentSlug={selectedParentSlug}
                    onSelectParent={(slug) => setSelectedParentSlug(slug)}
                    onUpdateCard={(cardId, updates) => {
                      setDrawnCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, ...updates } : c)));
                    }}
                    onInspectCard={(card) => {
                      setInspectorCard(card);
                      setIsInspectorOpen(true);
                    }}
                  />
                </div>

                {/* RIGHT: Converse Chat Frame (5/12 cols, 4/12 on xl screens) */}
                <div className="lg:col-span-5 xl:col-span-4 flex flex-col border border-line bg-surface p-4 md:p-5 shadow-[var(--shadow-warm)] rounded-3xl h-[75vh] md:h-[82vh] overflow-hidden relative">
                  {/* Chat Header */}
                  <div className="flex items-center justify-between border-b border-line pb-3 flex-shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-success" />
                      <div>
                        <h4 className="font-display text-base font-bold text-ink tracking-tight">
                          Đối thoại cùng Mèo Vàng
                        </h4>
                        <p className="text-xs text-ink-muted font-sans">Đang sử dụng Gemini</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                    >
                      <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      Bắt đầu lại
                    </button>
                  </div>

                  {/* Chat Messages Log */}
                  <div className="flex-1 overflow-y-auto py-4 px-2 space-y-4 scrollbar-thin flex flex-col">
                    {chatHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col max-w-[85%] ${
                          msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'
                        }`}
                      >
                        {/* Message Bubble */}
                        <div
                          className={`rounded-2xl px-4 py-3 text-xs md:text-sm leading-relaxed font-lora border ${
                            msg.role === 'user'
                              ? 'bg-gold-soft border-gold/30 text-ink rounded-tr-none'
                              : 'bg-bg border-line text-ink rounded-tl-none'
                          }`}
                        >
                          {msg.role === 'user' ? (
                            <div className="whitespace-pre-line font-lora">{msg.content}</div>
                          ) : (
                            <Markdown content={msg.content} className="font-lora" />
                          )}
                        </div>

                        {/* Msg footer timestamp */}
                        <span className="text-xs text-text-secondary/40 font-sans mt-1 px-1">
                          {msg.role === 'user' ? 'Bạn' : 'Mèo Vàng'}
                        </span>
                      </div>
                    ))}

                    {/* Render simulated live typewriter reply */}
                    {isTyping && typedReply && (
                      <div className="flex flex-col max-w-[85%] self-start items-start">
                        <div className="rounded-2xl px-4 py-3 text-xs md:text-sm leading-relaxed font-lora border bg-bg border-line text-ink rounded-tl-none">
                          <div>
                            <Markdown content={typedReply} className="inline-block" />
                            <span className="inline-block w-1.5 h-3.5 ml-1 bg-gold-primary animate-pulse align-middle" />
                          </div>
                        </div>
                        <span className="text-xs text-text-secondary/40 font-sans mt-1 px-1">
                          Mèo Vàng đang viết...
                        </span>
                      </div>
                    )}

                    {/* Loading placeholder */}
                    {aiLoading && !isTyping && (
                      <div className="flex flex-col self-start items-start gap-1">
                        <div className="rounded-2xl px-4 py-3 text-xs md:text-sm border bg-white/[0.01] border-white/[0.03] text-text-secondary/60 flex items-center gap-2">
                          <div
                            className="w-1.5 h-1.5 rounded-full bg-gold-primary animate-bounce"
                            style={{ animationDelay: '0ms' }}
                          />
                          <div
                            className="w-1.5 h-1.5 rounded-full bg-gold-primary animate-bounce"
                            style={{ animationDelay: '150ms' }}
                          />
                          <div
                            className="w-1.5 h-1.5 rounded-full bg-gold-primary animate-bounce"
                            style={{ animationDelay: '300ms' }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Error Box */}
                    {aiError && (
                      <div className="rounded-xl border border-danger/30 bg-danger-soft p-3 text-xs text-danger font-lora self-stretch">
                        {aiError}
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* Selected Parent Card Info Bar */}
                  {drawnCards.length < 20 && !aiLoading && !isTyping && (
                    <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-1.5 bg-white/[0.02] border border-gold-primary/10 rounded-xl mb-1 text-xs text-text-secondary/70">
                      <div className="flex items-center gap-1.5">
                        <span className="text-gold-light">Lá bài gốc được chọn:</span>
                        {(() => {
                          const parentCard = drawnCards.find((c) => c.card.slug === selectedParentSlug);
                          if (!parentCard)
                            return <span className="italic text-text-secondary/40">Chưa chọn</span>;
                          const roleLabel =
                            parentCard.customPositionName ||
                            (parentCard.role === 'core'
                              ? 'Cốt Lõi'
                              : parentCard.role === 'clarifier'
                                ? 'Làm Rõ'
                                : parentCard.role === 'branch-a'
                                  ? 'Lựa Chọn A'
                                  : parentCard.role === 'branch-b'
                                    ? 'Lựa Chọn B'
                                    : parentCard.role === 'directional'
                                      ? 'Hướng Nhìn'
                                      : 'Lời Khuyên');
                          return (
                            <strong className="text-gold-light font-bold">
                              [{roleLabel}] {parentCard.card.nameVi}
                            </strong>
                          );
                        })()}
                      </div>
                      <span className="text-xs italic text-text-secondary/40 font-lora">
                        Chọn một lá bài trên bàn để đổi lá gốc cần bổ trợ
                      </span>
                    </div>
                  )}

                  {/* Interactive Supporting Card Drawing Drawer (Dynamic Chips) */}
                  {drawnCards.length < 20 && !aiLoading && !isTyping && (
                    <div className="border-t border-gold-primary/10 pt-3 pb-2 flex-shrink-0 flex flex-wrap gap-2 justify-start items-center">
                      <span className="text-xs font-sans font-bold text-gold-light uppercase tracking-wider mr-1">
                        Nhặt bài bổ trợ:
                      </span>

                      {/* Advice Card */}
                      <button
                        type="button"
                        onClick={() => handleTriggerSupportCard('advice', 'Lời Khuyên của Mèo')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                      >
                        Lời khuyên
                      </button>

                      {/* Clarifier Card */}
                      <button
                        type="button"
                        onClick={() => handleTriggerSupportCard('clarifier', 'Lá Bài Làm Rõ')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                      >
                        Lá làm rõ
                      </button>

                      {/* Branch A Card */}
                      <button
                        type="button"
                        onClick={() => handleTriggerSupportCard('branch-a', 'Lựa Chọn A')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                      >
                        Nhánh A
                      </button>

                      {/* Branch B Card */}
                      <button
                        type="button"
                        onClick={() => handleTriggerSupportCard('branch-b', 'Lựa Chọn B')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-gold hover:text-gold"
                      >
                        Nhánh B
                      </button>
                    </div>
                  )}

                  {/* Dialog Chat Input Field */}
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 border-t border-gold-primary/10 pt-3 flex-shrink-0"
                  >
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      disabled={aiLoading || isTyping || drawnCards.length >= 20}
                      placeholder={
                        drawnCards.length >= 20
                          ? 'Mèo Vàng đã đi ngủ Zzz...'
                          : 'Gửi phản hồi của bạn đến Mèo Vàng...'
                      }
                      className="flex-1 h-11 flex-1 rounded-full border border-line bg-bg px-4 text-sm font-lora text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-40"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || aiLoading || isTyping || drawnCards.length >= 20}
                      aria-label="Gửi tin nhắn"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold text-bg transition-all hover:brightness-95 disabled:pointer-events-none disabled:opacity-40 active:scale-95"
                    >
                      <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </form>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Detailed Card Inspector */}
      {inspectorCard && (
        <CardInspector
          card={inspectorCard}
          isOpen={isInspectorOpen}
          onClose={() => setIsInspectorOpen(false)}
        />
      )}
    </div>
  );
}
