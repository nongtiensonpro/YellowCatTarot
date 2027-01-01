import React from 'react';
import { cn } from '@/lib/cn';

interface ReadingStepperProps {
  current: 1 | 2 | 3;
  labels?: [string, string, string];
  className?: string;
}

export default function ReadingStepper({
  current,
  labels = ['Câu hỏi', 'Chọn bài', 'Luận giải'],
  className,
}: ReadingStepperProps) {
  return (
    <ol className={cn('flex items-center gap-2 text-sm', className)} aria-label="Các bước trải bài">
      {labels.map((label, i) => {
        const step = (i + 1) as 1 | 2 | 3;
        const active = step === current;
        const done = step < current;
        return (
          <li key={label} className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                active && 'border-gold bg-gold text-bg',
                done && 'border-gold/50 bg-gold-soft text-gold',
                !active && !done && 'border-line bg-surface text-ink-muted',
              )}
              aria-current={active ? 'step' : undefined}
            >
              {done ? '✓' : step}
            </span>
            <span className={cn('hidden truncate text-sm sm:inline', active ? 'font-semibold text-ink' : 'text-ink-muted')}>
              {label}
            </span>
            {i < 2 && <span className="mx-1 h-px w-6 bg-line sm:w-10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
