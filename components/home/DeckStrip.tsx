import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllDecks } from '@/lib/deck-registry';

export default function DeckStrip() {
  const decks = getAllDecks();

  return (
    <section className="relative mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Bộ sưu tập</span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Chín bộ bài, một chỗ để chiêm nghiệm
          </h2>
          <p className="mt-2 max-w-xl text-[15px] text-ink-secondary">
            Từ Rider-Waite-Smith cổ điển đến những bộ bài đương đại — chọn bộ hợp với bạn, mọi lá bài đều có thể
            rút và luận giải.
          </p>
        </div>
        <Link
          href="/cards"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-gold transition-colors hover:text-ink"
        >
          Mở thư viện
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <div className="-mx-4 -mb-2 flex w-[calc(100%+2rem)] snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:w-full sm:px-0 no-scrollbar">
        {decks.map((deck) => (
          <Link
            key={deck.id}
            href={deck.id === 'rws' ? '/cards' : `/cards?deck=${deck.id}`}
            className="group flex w-[210px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-warm)] transition-all duration-300 hover:-translate-y-1 hover:border-gold"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-bg-sunken">
              <Image
                src={deck.previewImagePath}
                alt={`Bộ bài ${deck.name}`}
                fill
                sizes="210px"
                quality={82}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            </div>
            <div className="flex flex-1 flex-col gap-1 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-ink group-hover:text-gold">{deck.nameVi}</h3>
                <span className="shrink-0 text-xs text-ink-muted">{deck.totalCards} lá</span>
              </div>
              <p className="line-clamp-2 text-[13px] leading-snug text-ink-secondary">{deck.descriptionVi}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
