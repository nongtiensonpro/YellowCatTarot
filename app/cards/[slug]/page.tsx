import type { Metadata } from 'next';
import React from 'react';
import { getDeck, getAllDecks } from '@/lib/deck-registry';
import CardDetailClient from './CardDetailClient';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ deck?: string }>;
}

const VALID_DECK_IDS = new Set(getAllDecks().map((d) => d.id));

function normalizeDeckId(raw?: string): string {
  if (raw && VALID_DECK_IDS.has(raw)) return raw;
  return 'rws';
}

function findCard(slug: string, deckId: string) {
  const deck = getDeck(deckId);
  return deck.getBySlug(slug) || deck.getById(Number(slug));
}

export async function generateStaticParams() {
  return getDeck('rws').cards.map((card) => ({ slug: card.slug }));
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { deck: rawDeck } = await searchParams;
  const deckId = normalizeDeckId(rawDeck);
  const deck = getDeck(deckId);
  const card = findCard(slug, deckId);

  if (!card) {
    return {
      title: 'Không tìm thấy lá bài',
      description: 'Lá bài bạn tìm không có trong thư viện.',
    };
  }

  const description = `${card.nameVi} (${card.nameEn}) trong bộ ${deck.info.nameVi}: ${card.meaningUpright}`.slice(0, 158);

  return {
    title: `${card.nameVi} — Ý nghĩa lá bài`,
    description,
    openGraph: {
      title: `${card.nameVi} (${card.nameEn}) · ${deck.info.nameVi}`,
      description,
      type: 'article',
    },
  };
}

export default async function CardDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { deck: rawDeck } = await searchParams;
  const deckId = normalizeDeckId(rawDeck);

  return <CardDetailClient slug={slug} deckId={deckId} />;
}
