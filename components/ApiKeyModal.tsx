'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Check,
  CircleAlert,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Monitor,
  Moon,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApiKey } from './ApiKeyProvider';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getFirebaseAiStatus, testFirebaseAiConnection } from '@/lib/firebase-ai';
import { resolveCardBackFile } from '@/lib/card-backs';
import Dialog from './ui/Dialog';
import { Button } from './ui/Button';
import { useTheme, type ThemePreference } from './ThemeProvider';
import { cn } from '@/lib/cn';

const CARD_BACKS = [
  { id: 'default', name: 'Ngẫu nhiên Ghibli', filename: 'Backofthecard4.jpeg' },
  { id: 'Waite–Smith_Tarot_Roses_and_Lilies_cropped.jpg', name: 'Rider-Waite gốc', filename: 'Waite–Smith_Tarot_Roses_and_Lilies_cropped.jpg' },
  { id: 'ghibli-svg', name: 'Ghibli hoạt họa', filename: '', isSvg: true },
  { id: 'Backofthecard1.jpeg', name: 'Hoàng hôn Ghibli', filename: 'Backofthecard1.jpeg' },
  { id: 'Backofthecard2.jpeg', name: 'Ban mai yên bình', filename: 'Backofthecard2.jpeg' },
  { id: 'Backofthecard3.jpeg', name: 'Đêm sao lấp lánh', filename: 'Backofthecard3.jpeg' },
  { id: 'Backofthecard4.jpeg', name: 'Mèo con du hí', filename: 'Backofthecard4.jpeg' },
  { id: 'Backofthecard5.jpeg', name: 'Khu vườn bí mật', filename: 'Backofthecard5.jpeg' },
  { id: 'Backofthecard7.jpeg', name: 'Hành tinh kỳ ảo', filename: 'Backofthecard7.jpeg' },
  { id: 'Backofthecard8.jpeg', name: 'Bình minh đảo hoang', filename: 'Backofthecard8.jpeg' },
  { id: 'Backofthecard9.jpeg', name: 'Dưới bóng anh đào', filename: 'Backofthecard9.jpeg' },
];

const MODELS = [
  { value: 'gemini-flash-latest', label: 'Gemini Flash Latest (nhanh & mặc định)' },
  { value: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (mới)' },
  { value: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash' },
  { value: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite' },
  { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { value: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview' },
  { value: 'gemini-3.1-flash-lite-preview', label: 'Gemini 3.1 Flash Lite Preview' },
  { value: 'gemini-pro-latest', label: 'Gemini Pro Latest' },
  { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (luận giải sâu)' },
  { value: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro Preview' },
];

const SHUFFLE_THEMES = [
  { id: 'classic', label: 'Cổ điển', desc: 'Rung lắc ngang' },
  { id: 'wheel-of-fate', label: 'Bánh răng', desc: 'Steampunk' },
  { id: 'soot-sprite', label: 'Bồ hóng', desc: 'Bồ hóng mang bài' },
] as const;

const PICKING_THEMES = [
  { id: 'classic', label: 'Cổ điển', desc: 'Úp bài dạng lưới' },
  { id: 'reflecting-pool', label: 'Hồ nước', desc: 'Bài trôi gợn sóng' },
  { id: 'falling-petals', label: 'Cánh hoa', desc: 'Bài bay hoa rơi' },
] as const;

const THEME_OPTIONS: Array<{ id: ThemePreference; label: string; desc: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = [
  { id: 'system', label: 'Theo hệ thống', desc: 'Tự đổi theo thiết bị', icon: Monitor },
  { id: 'light', label: 'Giờ Vàng', desc: 'Giấy kem, mực xanh rêu', icon: Sun },
  { id: 'dark', label: 'Đêm Sao', desc: 'Xanh thông, vàng nến', icon: Moon },
];

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ApiKeyModal({ isOpen, onClose }: ApiKeyModalProps) {
  const {
    apiKey,
    setApiKey,
    firebaseAiAvailable,
    preferredModel,
    setPreferredModel,
    isKeyValid,
    setIsKeyValid,
    preferredCardBack,
    setPreferredCardBack,
    shuffleTheme,
    setShuffleTheme,
    pickingTheme,
    setPickingTheme,
    enableSound,
    setEnableSound,
    reduceMotion,
    setReduceMotion,
  } = useApiKey();
  const { theme, setTheme } = useTheme();
  const firebaseStatus = getFirebaseAiStatus();

  const [activeTab, setActiveTab] = useState<'ai' | 'experience' | 'appearance'>('ai');
  const [showKey, setShowKey] = useState(false);
  const [inputKey, setInputKey] = useState(apiKey);
  const [selectedModel, setSelectedModel] = useState(preferredModel);
  const [selectedCardBack, setSelectedCardBack] = useState(preferredCardBack);
  const [selectedShuffleTheme, setSelectedShuffleTheme] = useState(shuffleTheme);
  const [selectedPickingTheme, setSelectedPickingTheme] = useState(pickingTheme);
  const [selectedEnableSound, setSelectedEnableSound] = useState(enableSound);
  const [selectedReduceMotion, setSelectedReduceMotion] = useState(reduceMotion);
  const [testingStatus, setTestingStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputKey(apiKey);
      setSelectedModel(preferredModel);
      setSelectedCardBack(preferredCardBack);
      setSelectedShuffleTheme(shuffleTheme);
      setSelectedPickingTheme(pickingTheme);
      setSelectedEnableSound(enableSound);
      setSelectedReduceMotion(reduceMotion);
      setTestingStatus('idle');
      setErrorMessage('');
      setSuccessMessage('');
    }
  }, [isOpen, apiKey, preferredModel, preferredCardBack, shuffleTheme, pickingTheme, enableSound, reduceMotion]);

  const handleTestKey = async () => {
    const trimmedKey = inputKey.trim();
    if (!trimmedKey && !firebaseAiAvailable) {
      setTestingStatus('error');
      setErrorMessage('Vui lòng nhập API key trước khi kiểm tra.');
      return;
    }
    setTestingStatus('testing');
    setErrorMessage('');
    setSuccessMessage('');
    try {
      if (trimmedKey) {
        const genAI = new GoogleGenerativeAI(trimmedKey);
        const model = genAI.getGenerativeModel({ model: selectedModel });
        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: 'Hello' }] }],
          generationConfig: { maxOutputTokens: 5 },
        });
        const text = result.response.text();
        if (!text) throw new Error('Không nhận được phản hồi từ Gemini API.');
        setIsKeyValid(true);
        setTestingStatus('success');
        setSuccessMessage(`API key hợp lệ — sẵn sàng với model ${selectedModel}.`);
      } else {
        const result = await testFirebaseAiConnection();
        if (!result.ok) {
          setTestingStatus('error');
          setErrorMessage(result.error);
          return;
        }
        setTestingStatus('success');
        setSuccessMessage(`AI miễn phí hoạt động tốt với model ${result.modelUsed}.`);
      }
    } catch (err: any) {
      console.error(err);
      if (trimmedKey) setIsKeyValid(false);
      setTestingStatus('error');
      setErrorMessage(err.message || 'Key không hợp lệ hoặc lỗi kết nối. Hãy kiểm tra lại!');
    }
  };

  const handleSave = () => {
    setApiKey(inputKey.trim());
    setPreferredModel(selectedModel);
    setPreferredCardBack(selectedCardBack);
    setShuffleTheme(selectedShuffleTheme);
    setPickingTheme(selectedPickingTheme);
    setEnableSound(selectedEnableSound);
    setReduceMotion(selectedReduceMotion);
    onClose();
  };

  const tabs = [
    { id: 'ai' as const, label: 'Kết nối AI', icon: KeyRound },
    { id: 'experience' as const, label: 'Trải nghiệm', icon: SlidersHorizontal },
    { id: 'appearance' as const, label: 'Giao diện', icon: Palette },
  ];

  const fieldClass =
    'w-full rounded-xl border border-line bg-bg px-4 text-sm text-ink placeholder:text-ink-muted focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title="Cài đặt"
      description="Cá nhân hóa không gian tarot của bạn."
      className="max-w-2xl"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        className="flex flex-col"
      >
        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-line px-4 pt-4 sm:px-6" role="tablist" aria-label="Cài đặt">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-t-xl border-b-2 px-3.5 pb-3 pt-1 text-sm font-semibold transition-colors',
                  active
                    ? 'border-gold text-gold'
                    : 'border-transparent text-ink-secondary hover:text-ink',
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-5 p-5 sm:p-6">
          {/* AI tab */}
          {activeTab === 'ai' && (
            <div className="flex flex-col gap-5 animate-[fadeIn_0.15s_ease-out]">
              {/* Free AI via Firebase */}
              <div
                className={cn(
                  'rounded-2xl border p-4 text-sm leading-relaxed',
                  firebaseAiAvailable
                    ? 'border-success/30 bg-success/10 text-ink-secondary'
                    : 'border-line bg-bg text-ink-secondary',
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                      firebaseAiAvailable ? 'bg-surface text-success' : 'bg-gold-soft text-gold',
                    )}
                  >
                    <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
                      {firebaseAiAvailable ? 'AI miễn phí đã sẵn sàng' : 'AI miễn phí chưa được bật'}
                      <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted">
                        Firebase AI Logic
                      </span>
                    </p>
                    {firebaseAiAvailable ? (
                      <>
                        <p className="mt-1 text-[13px]">
                          Không cần API key: Mèo Vàng dùng Gemini qua Firebase AI Logic (gói miễn phí của Google). Model mặc định:{' '}
                          <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
                            {firebaseStatus.defaultModel}
                          </code>
                          . Nếu bạn nhập API key cá nhân bên dưới, key sẽ được ưu tiên và AI miễn phí là phương án dự phòng.
                        </p>
                        {!firebaseStatus.appCheckConfigured && (
                          <p className="mt-2 flex items-start gap-1.5 text-xs text-terracotta">
                            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            Chưa phát hiện App Check site key — Firebase có thể từ chối yêu cầu. Xem FIREBASE_SETUP.md để cấu hình.
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <p className="mt-1 text-[13px]">
                          Thêm cấu hình <code className="rounded bg-bg-sunken px-1 font-mono text-xs">NEXT_PUBLIC_FIREBASE_*</code>{' '}
                          để người dùng không cần API key (xem FIREBASE_SETUP.md). Hiện tại cần nhập API key cá nhân bên dưới.
                        </p>
                        {firebaseStatus.missingEnv.length > 0 && (
                          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                            Đang thiếu:{' '}
                            <span className="font-mono text-ink-secondary">{firebaseStatus.missingEnv.join(', ')}</span>. Nếu
                            bạn đã thêm biến trên Vercel, hãy nhớ tạo deployment mới (Redeploy) để biến{' '}
                            <code className="font-mono">NEXT_PUBLIC_*</code> được nhúng vào bản build.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-bg p-4 text-sm leading-relaxed text-ink-secondary">
                <p className="font-medium text-ink">
                  {firebaseAiAvailable ? 'API key cá nhân (tùy chọn)' : 'API key được lưu riêng trong trình duyệt của bạn.'}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px]">
                  <li>Lưu trong <code className="rounded bg-bg-sunken px-1 font-mono text-xs">sessionStorage</code>, tự xóa khi đóng tab.</li>
                  <li>Trình duyệt gọi trực tiếp tới Google Gemini, không qua máy chủ của trang.</li>
                  <li>Không bắt buộc khi AI miễn phí đang bật; key cá nhân dùng khi bạn muốn model riêng hoặc hết lượt miễn phí.</li>
                </ul>
                <p className="mt-2 text-[13px]">
                  Lấy khóa miễn phí tại{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-gold underline underline-offset-2 hover:text-ink"
                  >
                    Google AI Studio
                  </a>
                  .
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="gemini-key" className="flex items-center gap-2 text-sm font-medium text-ink">
                  Google Gemini API key
                  {firebaseAiAvailable && (
                    <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted">
                      tùy chọn
                    </span>
                  )}
                </label>
                <div className="relative">
                  <input
                    id="gemini-key"
                    type={showKey ? 'text' : 'password'}
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    placeholder={firebaseAiAvailable ? 'Để trống để dùng AI miễn phí · hoặc nhập AIzaSy…' : 'AIzaSy…'}
                    autoComplete="off"
                    className={cn(fieldClass, 'h-11 pr-12 font-mono')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? 'Ẩn API key' : 'Hiện API key'}
                    className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-gold-soft hover:text-gold"
                  >
                    {showKey ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="gemini-model" className="text-sm font-medium text-ink">
                  {firebaseAiAvailable ? 'Model ưu tiên cho API key cá nhân' : 'Mô hình luận giải'}
                </label>
                <select
                  id="gemini-model"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className={cn(fieldClass, 'h-11 cursor-pointer')}
                >
                  {MODELS.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </select>
                {firebaseAiAvailable && (
                  <p className="text-xs leading-relaxed text-ink-muted">
                    Khi dùng AI miễn phí, hệ thống tự thử các model Firebase phù hợp (ưu tiên{' '}
                    <span className="font-medium text-ink-secondary">{firebaseStatus.defaultModel}</span>).
                  </p>
                )}
              </div>

              {testingStatus !== 'idle' && (
                <div
                  role={testingStatus === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                  className={cn(
                    'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm',
                    testingStatus === 'testing' && 'border-line bg-bg text-ink-secondary',
                    testingStatus === 'success' && 'border-success/30 bg-success/10 text-success',
                    testingStatus === 'error' && 'border-danger/30 bg-danger-soft text-danger',
                  )}
                >
                  {testingStatus === 'testing' && (
                    <LoaderCircle className="mt-0.5 h-4 w-4 shrink-0 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {testingStatus === 'success' && (
                    <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  )}
                  {testingStatus === 'error' && (
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    {testingStatus === 'testing' && (
                      <span>
                        {inputKey.trim()
                          ? 'Đang kiểm tra API key với Google Gemini…'
                          : 'Đang kiểm tra AI miễn phí qua Firebase…'}
                      </span>
                    )}
                    {testingStatus === 'success' && (
                      <span>{successMessage || 'Kết nối thành công! Mèo Vàng đã sẵn sàng luận giải.'}</span>
                    )}
                    {testingStatus === 'error' && (
                      <>
                        <span className="font-semibold">Chưa kết nối được.</span>
                        <p className="mt-0.5 break-words text-ink-secondary">{errorMessage}</p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Experience tab */}
          {activeTab === 'experience' && (
            <div className="flex flex-col gap-6 animate-[fadeIn_0.15s_ease-out]">
              <fieldset className="flex flex-col gap-2.5">
                <legend className="text-sm font-medium text-ink">Mặt sau lá bài</legend>
                <div className="grid max-h-[200px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                  {CARD_BACKS.map((item) => {
                    const selected = selectedCardBack === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedCardBack(item.id)}
                        aria-pressed={selected}
                        className={cn(
                          'group relative flex flex-col items-center gap-1.5 rounded-xl border p-1.5 transition-all',
                          selected ? 'border-gold bg-gold-soft/60' : 'border-line bg-bg hover:border-gold/60',
                        )}
                      >
                        <div className="relative flex aspect-[9/16] w-full items-center justify-center overflow-hidden rounded-lg border border-line bg-bg-sunken">
                          {item.isSvg ? (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1d3236] via-[#17292c] to-[#0f1b1e] text-gold">
                              <Moon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                            </div>
                          ) : (
                            <Image
                              src={`/cards/Backofthecard/${resolveCardBackFile(item.filename)}`}
                              alt={item.name}
                              fill
                              sizes="100px"
                              quality={75}
                              className="object-cover"
                            />
                          )}
                          {selected && (
                            <span className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold text-bg">
                              <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                            </span>
                          )}
                        </div>
                        <span className="line-clamp-2 w-full text-center text-xs font-medium leading-tight text-ink-secondary group-hover:text-ink">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-medium text-ink">Hiệu ứng xáo bài</legend>
                  <div className="flex flex-col gap-2">
                    {SHUFFLE_THEMES.map((item) => {
                      const selected = selectedShuffleTheme === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedShuffleTheme(item.id)}
                          aria-pressed={selected}
                          className={cn(
                            'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all',
                            selected ? 'border-gold bg-gold-soft/60 text-ink' : 'border-line bg-bg text-ink-secondary hover:border-gold/60',
                          )}
                        >
                          <span className="font-medium">{item.label}</span>
                          <span className="text-xs text-ink-muted">{item.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-sm font-medium text-ink">Hiệu ứng nhặt bài</legend>
                  <div className="flex flex-col gap-2">
                    {PICKING_THEMES.map((item) => {
                      const selected = selectedPickingTheme === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPickingTheme(item.id)}
                          aria-pressed={selected}
                          className={cn(
                            'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all',
                            selected ? 'border-gold bg-gold-soft/60 text-ink' : 'border-line bg-bg text-ink-secondary hover:border-gold/60',
                          )}
                        >
                          <span className="font-medium">{item.label}</span>
                          <span className="text-xs text-ink-muted">{item.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedEnableSound(!selectedEnableSound)}
                  aria-pressed={selectedEnableSound}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all',
                    selectedEnableSound ? 'border-gold bg-gold-soft/60' : 'border-line bg-bg hover:border-gold/60',
                  )}
                >
                  {selectedEnableSound ? (
                    <Volume2 className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>
                    <span className="block font-medium text-ink">Âm thanh Ghibli</span>
                    <span className="text-xs text-ink-muted">{selectedEnableSound ? 'Đang bật' : 'Đang tắt'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReduceMotion(!selectedReduceMotion)}
                  aria-pressed={selectedReduceMotion}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all',
                    selectedReduceMotion ? 'border-gold bg-gold-soft/60' : 'border-line bg-bg hover:border-gold/60',
                  )}
                >
                  <SlidersHorizontal className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    <span className="block font-medium text-ink">Giảm chuyển động</span>
                    <span className="text-xs text-ink-muted">{selectedReduceMotion ? 'Đang bật' : 'Bình thường'}</span>
                  </span>
                </button>
              </div>

              <p className="text-xs italic leading-relaxed text-ink-muted">
                Âm thanh Ghibli được tổng hợp trực tiếp bằng Web Audio API để không cần tải tệp âm thanh.
              </p>
            </div>
          )}

          {/* Appearance tab */}
          {activeTab === 'appearance' && (
            <div className="flex flex-col gap-4 animate-[fadeIn_0.15s_ease-out]">
              <p className="text-sm leading-relaxed text-ink-secondary">
                Chọn không khí bạn muốn khi ngồi với bộ bài. Thay đổi được áp dụng ngay và ghi nhớ trên thiết bị này.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {THEME_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setTheme(option.id)}
                      aria-pressed={active}
                      className={cn(
                        'flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all',
                        active ? 'border-gold bg-gold-soft/60' : 'border-line bg-bg hover:border-gold/60',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex h-9 w-9 items-center justify-center rounded-full',
                          active ? 'bg-gold text-bg' : 'bg-gold-soft text-gold',
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-ink">{option.label}</span>
                        <span className="mt-0.5 block text-xs text-ink-muted">{option.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="rounded-2xl border border-line bg-bg p-4 text-[13px] leading-relaxed text-ink-secondary">
                <span className="font-medium text-ink">Giờ Vàng</span> dùng nền giấy kem cho ban ngày.{' '}
                <span className="font-medium text-ink">Đêm Sao</span> dùng xanh thông sâu với vàng nến cho buổi tối.
                Workspace trải bài (Reader Studio, Bàn tự do) luôn giữ tông ánh nến ấm.
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface px-5 py-4 sm:px-6">
          {activeTab === 'ai' && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleTestKey}
              loading={testingStatus === 'testing'}
              className="mr-auto"
            >
              {testingStatus === 'testing' ? 'Đang kiểm tra…' : inputKey.trim() ? 'Kiểm tra API key' : 'Kiểm tra AI miễn phí'}
            </Button>
          )}
          <Button type="button" variant="ghost" size="md" onClick={onClose}>
            Đóng
          </Button>
          <Button type="submit" size="md">
            Lưu cài đặt
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
