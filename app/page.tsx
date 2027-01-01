import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import HomeHero from '@/components/home/HomeHero';
import StartPaths from '@/components/home/StartPaths';
import DailyCard from '@/components/home/DailyCard';
import DeckStrip from '@/components/home/DeckStrip';
import AppFooter from '@/components/layout/AppFooter';
import { buttonClasses } from '@/components/ui/Button';

export default function Home() {
  return (
    <div className="relative flex w-full flex-1 flex-col overflow-hidden">
      <HomeHero />
      <StartPaths />
      <DailyCard />
      <DeckStrip />

      {/* Meet the cat */}
      <section className="relative mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-6 rounded-[32px] border border-line bg-surface p-8 shadow-[var(--shadow-warm)] sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div className="flex items-start gap-5">
            <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/40 bg-surface-raised shadow-sm">
              <Image src="/meo-vang-logo.webp" alt="" width={56} height={56} className="h-full w-full object-cover" />
            </span>
            <div>
              <span className="eyebrow">Người giữ bàn bài</span>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Gặp Mèo Vàng
              </h2>
              <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-secondary">
                Một chú mèo vàng thích trà hoa cúc, nghiện đọc bài và tin rằng mọi câu trả lời đều bắt đầu từ một
                câu hỏi tử tế. Ghé hồ sơ để xem tính cách, cẩm nang đối thoại và góc gác Ghibli của Mèo Vàng.
              </p>
            </div>
          </div>
          <Link href="/meo-vang" className={buttonClasses('secondary', 'md', 'shrink-0')}>
            Xem hồ sơ Mèo Vàng
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <AppFooter />
    </div>
  );
}
