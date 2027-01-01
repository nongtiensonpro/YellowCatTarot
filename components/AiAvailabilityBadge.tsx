'use client';

import React from 'react';
import { KeyRound, Sparkles } from 'lucide-react';
import { useApiKey } from './ApiKeyProvider';

interface AiAvailabilityBadgeProps {
  variant?: 'pill' | 'text';
}

export default function AiAvailabilityBadge({ variant = 'pill' }: AiAvailabilityBadgeProps) {
  const { apiKey, firebaseAiAvailable } = useApiKey();
  const hasPersonalKey = Boolean(apiKey);

  if (variant === 'text') {
    return (
      <>
        <Sparkles className="h-3.5 w-3.5 text-gold" strokeWidth={1.75} aria-hidden="true" />
        {hasPersonalKey
          ? 'AI cá nhân đã kết nối'
          : firebaseAiAvailable
            ? 'luận giải AI miễn phí'
            : 'luận giải bằng Gemini AI'}
      </>
    );
  }

  if (hasPersonalKey) {
    return (
      <div className="flex shrink-0 items-center gap-2 rounded-full border border-success/30 bg-success/10 px-4 py-2 text-xs font-medium text-success">
        <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        AI cá nhân đã kết nối
      </div>
    );
  }

  if (firebaseAiAvailable) {
    return (
      <div className="flex shrink-0 items-center gap-2 rounded-full border border-gold/30 bg-gold-soft px-4 py-2 text-xs font-medium text-gold">
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        AI miễn phí đã sẵn sàng
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs text-ink-secondary">
      <KeyRound className="h-3.5 w-3.5 text-gold" strokeWidth={1.75} aria-hidden="true" />
      Luận giải AI dùng API key trong Cài đặt
    </div>
  );
}
