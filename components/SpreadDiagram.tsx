import React from 'react';
import { cn } from '@/lib/cn';

export type SpreadDiagramVariant = 'single' | 'three' | 'celtic' | 'chat' | 'free' | 'studio';

interface SpreadDiagramProps {
  variant: SpreadDiagramVariant;
  className?: string;
}

function Card({
  x,
  y,
  rotate = 0,
  w = 18,
  h = 26,
}: {
  x: number;
  y: number;
  rotate?: number;
  w?: number;
  h?: number;
}) {
  return (
    <g transform={`rotate(${rotate} ${x + w / 2} ${y + h / 2})`}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={2.5}
        fill="var(--surface)"
        stroke="currentColor"
        strokeWidth={1.1}
      />
      <rect
        x={x + 3}
        y={y + 3}
        width={w - 6}
        height={h - 6}
        rx={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.7}
        opacity={0.45}
      />
    </g>
  );
}

/** Sơ đồ trải bài tối giản, dùng currentColor để đổi màu theo theme */
export default function SpreadDiagram({ variant, className }: SpreadDiagramProps) {
  const common = {
    viewBox: '0 0 160 110',
    fill: 'none',
    'aria-hidden': true as const,
    className: cn('h-24 w-full text-gold', className),
  };

  if (variant === 'single') {
    return (
      <svg {...common}>
        <circle cx="80" cy="55" r="42" stroke="currentColor" strokeWidth="0.8" opacity="0.25" strokeDasharray="2 4" />
        <Card x={71} y={42} w={20} h={29} />
        <path d="M80 20v6M80 84v6M45 55h6M109 55h6" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      </svg>
    );
  }

  if (variant === 'three') {
    return (
      <svg {...common}>
        <path d="M18 55h124" stroke="currentColor" strokeWidth="0.8" opacity="0.25" />
        <Card x={25} y={40} w={19} h={28} />
        <Card x={71} y={34} w={19} h={28} />
        <Card x={116} y={40} w={19} h={28} />
        <circle cx="34.5" cy="95" r="1.2" fill="currentColor" opacity="0.6" />
        <circle cx="80.5" cy="95" r="1.2" fill="currentColor" opacity="0.6" />
        <circle cx="125.5" cy="95" r="1.2" fill="currentColor" opacity="0.6" />
      </svg>
    );
  }

  if (variant === 'celtic') {
    return (
      <svg {...common}>
        <Card x={42} y={36} w={18} h={26} />
        <Card x={42} y={36} w={18} h={26} rotate={90} />
        <Card x={42} y={74} w={18} h={26} />
        <Card x={20} y={48} w={18} h={26} />
        <Card x={66} y={48} w={18} h={26} />
        <Card x={120} y={12} w={17} h={24} rotate={4} />
        <Card x={120} y={42} w={17} h={24} rotate={4} />
        <Card x={120} y={72} w={17} h={24} rotate={4} />
        <path d="M98 22v70" stroke="currentColor" strokeWidth="0.8" opacity="0.25" strokeDasharray="2 4" />
      </svg>
    );
  }

  if (variant === 'chat') {
    return (
      <svg {...common}>
        <path
          d="M18 26c0-6 5-10 11-10h34c6 0 11 4 11 10v14c0 6-5 10-11 10H42l-9 8 2-8c-9-1-17-5-17-10V26Z"
          stroke="currentColor"
          strokeWidth="1.1"
          fill="var(--surface)"
        />
        <path d="M34 31h30M34 39h20" stroke="currentColor" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
        <Card x={104} y={34} w={19} h={28} rotate={8} />
        <Card x={124} y={42} w={19} h={28} rotate={-6} />
        <circle cx="112" cy="82" r="2" fill="currentColor" opacity="0.45" />
        <circle cx="124" cy="86" r="2" fill="currentColor" opacity="0.3" />
        <circle cx="136" cy="82" r="2" fill="currentColor" opacity="0.2" />
      </svg>
    );
  }

  if (variant === 'free') {
    return (
      <svg {...common}>
        <rect x="10" y="8" width="140" height="94" rx="8" stroke="currentColor" strokeWidth="0.8" opacity="0.3" strokeDasharray="3 4" />
        <Card x={26} y={26} w={18} h={26} rotate={-12} />
        <Card x={58} y={46} w={18} h={26} rotate={5} />
        <Card x={92} y={20} w={18} h={26} rotate={14} />
        <Card x={114} y={54} w={18} h={26} rotate={-8} />
        <path d="M47 84h66" stroke="currentColor" strokeWidth="1" opacity="0.35" strokeLinecap="round" />
      </svg>
    );
  }

  // studio — quạt bài
  return (
    <svg {...common}>
      <path d="M80 98 26 46M80 98 48 30M80 98 80 22M80 98 112 30M80 98 134 46" stroke="currentColor" strokeWidth="0.9" opacity="0.25" />
      <Card x={16} y={30} w={18} h={27} rotate={-26} />
      <Card x={40} y={16} w={18} h={27} rotate={-13} />
      <Card x={71} y={10} w={18} h={27} />
      <Card x={102} y={16} w={18} h={27} rotate={13} />
      <Card x={126} y={30} w={18} h={27} rotate={26} />
      <path d="M82 76c8-3 12-1 16 3" stroke="currentColor" strokeWidth="1.2" opacity="0.5" strokeLinecap="round" />
    </svg>
  );
}
